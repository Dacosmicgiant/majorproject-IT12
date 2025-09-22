from abc import ABC, abstractmethod
from typing import List, Dict, Any, Tuple, Optional
import google.generativeai as genai
import httpx
import json
from app.config import settings
import logging

logger = logging.getLogger(__name__)


class AIServiceInterface(ABC):
    """
    Abstract base class for AI services.
    This makes it easy to swap between different AI providers.
    """
    
    @abstractmethod
    async def generate_response(self, message: str, conversation_history: List[Dict[str, str]]) -> Tuple[str, Optional[Dict], Optional[Dict]]:
        """
        Generate AI response based on user message and conversation history.
        
        Args:
            message: The user's current message
            conversation_history: List of previous messages [{"role": "user/assistant", "content": "..."}]
            
        Returns:
            Tuple of (AI-generated response as string, optional metadata dict, optional raw response data dict)
        """
        pass


class GeminiAIService(AIServiceInterface):
    """
    Concrete implementation using Google Gemini API.
    Focuses on Indian traffic law queries.
    """
    
    def __init__(self):
        """Initialize Gemini API with configuration"""
        try:
            genai.configure(api_key=settings.gemini_api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
            logger.info("Gemini AI service initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Gemini AI service: {e}")
            raise

    def _create_system_prompt(self) -> str:
        """Create system prompt focused on Indian traffic laws"""
        return """You are an expert AI assistant specializing in Indian traffic laws and regulations. 

Your primary focus areas include:
- Motor Vehicle Act, 1988 and its amendments
- Traffic rules and regulations in India
- Traffic fines and penalties
- Driving license procedures and requirements
- Vehicle registration processes
- Road safety guidelines
- State-specific traffic regulations

Guidelines for responses:
1. Provide accurate information based on official Indian traffic laws
2. If you're unsure about specific state variations, mention that traffic rules can vary by state
3. Always prioritize safety and legal compliance
4. Use simple, clear language that's easy to understand
5. If asked about non-traffic related topics, politely redirect to traffic law questions

Be helpful, accurate, and focused on Indian traffic law context."""

    def _format_conversation_history(self, conversation_history: List[Dict[str, str]]) -> str:
        """Convert conversation history to a readable format for the AI"""
        if not conversation_history:
            return ""
        
        formatted_history = "\n\nPrevious conversation context:\n"
        for msg in conversation_history[-10:]:  # Only last 10 messages to avoid token limits
            role = "User" if msg["role"] == "user" else "Assistant"
            formatted_history += f"{role}: {msg['content']}\n"
        
        return formatted_history

    async def generate_response(self, message: str, conversation_history: List[Dict[str, str]]) -> Tuple[str, Optional[Dict], Optional[Dict]]:
        """
        Generate response using Gemini API with Indian traffic law context.
        """
        try:
            # Build the complete prompt
            system_prompt = self._create_system_prompt()
            history_context = self._format_conversation_history(conversation_history)
            
            full_prompt = f"{system_prompt}{history_context}\n\nUser Question: {message}\n\nAssistant:"
            
            # Generate response using Gemini
            response = await self._call_gemini_api(full_prompt)
            
            logger.info(f"Generated response for message: {message[:50]}...")
            return response, None, None  # Gemini doesn't provide additional metadata or raw data
            
        except Exception as e:
            logger.error(f"Error generating AI response: {e}")
            return "I apologize, but I'm currently unable to process your question. Please try again later.", None, None

    async def _call_gemini_api(self, prompt: str) -> str:
        """
        Make actual API call to Gemini.
        Separated for easier testing and error handling.
        """
        try:
            # Use generate_content method for Gemini
            response = self.model.generate_content(prompt)
            
            if response and response.text:
                return response.text.strip()
            else:
                logger.warning("Empty response from Gemini API")
                return "I couldn't generate a proper response. Could you please rephrase your question?"
                
        except Exception as e:
            logger.error(f"Gemini API call failed: {e}")
            raise


class CustomLLMService(AIServiceInterface):
    """
    Concrete implementation using custom LLM endpoint.
    Calls the local custom LLM service for Indian traffic law queries.
    """
    
    def __init__(self):
        """Initialize Custom LLM service with configuration"""
        self.custom_llm_url = "http://localhost:5001/query"
        logger.info("Custom LLM service initialized successfully (no timeout)")

    async def generate_response(self, message: str, conversation_history: List[Dict[str, str]]) -> Tuple[str, Optional[Dict], Optional[Dict]]:
        """
        Generate response using custom LLM API.
        
        Args:
            message: The user's current message
            conversation_history: List of previous messages (currently not used by custom LLM)
            
        Returns:
            Tuple of (response text, metadata dict, raw response data dict)
        """
        try:
            # Prepare the request payload
            payload = {
                "query": message
            }
            
            # Make HTTP request to custom LLM with no timeout
            async with httpx.AsyncClient(timeout=None) as client:
                logger.info(f"Calling custom LLM with query: {message[:50]}...")
                
                response = await client.post(
                    self.custom_llm_url,
                    json=payload,
                    headers={"Content-Type": "application/json"}
                )
                
                response.raise_for_status()  # Raise exception for HTTP errors
                
                # Parse the JSON response
                response_data = response.json()
                
                # Extract the main response text
                response_text = response_data.get("response", "")
                
                if not response_text:
                    logger.warning("Empty response text from custom LLM")
                    return "I couldn't generate a proper response. Could you please rephrase your question?", None, None
                
                # Extract summary metadata for quick access (backward compatibility)
                metadata = {
                    "confidence_level": response_data.get("explanation_summary", {}).get("confidence_level"),
                    "confidence_percentage": response_data.get("explanation_summary", {}).get("confidence_percentage"),
                    "legal_sections": response_data.get("explanation_summary", {}).get("legal_sections", []),
                    "sources_used": response_data.get("explanation_summary", {}).get("sources_used"),
                    "processing_time_ms": response_data.get("processing_time_ms"),
                    "processing_method": response_data.get("explanation_summary", {}).get("processing_method"),
                }
                
                logger.info(f"Custom LLM response generated successfully with confidence: {metadata.get('confidence_level', 'unknown')}")
                
                # Return response text, summary metadata, and complete raw data for explainable AI storage
                return response_text, metadata, response_data
                
        except httpx.HTTPStatusError as e:
            logger.error(f"Custom LLM API returned error status {e.response.status_code}: {e.response.text}")
            return "I'm currently experiencing technical difficulties. Please try again later.", None, None
            
        except httpx.RequestError as e:
            logger.error(f"Failed to connect to custom LLM service: {e}")
            return "I'm unable to connect to the specialized traffic law service. Please ensure the service is running and try again.", None, None
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse custom LLM response: {e}")
            return "I received an unexpected response format from the specialized service. Please try again.", None, None
            
        except Exception as e:
            logger.error(f"Unexpected error with custom LLM service: {e}")
            return "I apologize, but I'm currently unable to process your question. Please try again later.", None, None


# Dependency function for FastAPI
def get_ai_service(service_type: str = "gemini") -> AIServiceInterface:
    """
    FastAPI dependency to provide AI service instance based on service type.
    
    Args:
        service_type: Type of AI service ("gemini" or "custom")
    
    Returns:
        AIServiceInterface implementation
        
    Raises:
        ValueError: If service_type is not supported
    """
    if service_type == "gemini":
        return GeminiAIService()
    elif service_type == "custom":
        return CustomLLMService()
    else:
        logger.warning(f"Unknown AI service type: {service_type}, defaulting to Gemini")
        return GeminiAIService()