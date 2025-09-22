from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.services.database import get_database
from app.services.ai_service import AIServiceInterface, get_ai_service
from app.services.conversation_service import ConversationService
from app.services.message_service import MessageService
from app.services.dependencies import get_current_active_user
from app.models.message import ChatRequest, ChatResponse, MessageCreate
from app.models.conversation import ConversationCreate
from app.models.user import UserResponse
import logging

logger = logging.getLogger(__name__)

# Create router instance
router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/ask", response_model=ChatResponse)
async def ask_question(
    request: ChatRequest,
    current_user: UserResponse = Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Ask a question about Indian traffic laws.
    
    This is the main endpoint for AI interactions with support for multiple AI services.
    
    - **message**: Your question about Indian traffic laws
    - **conversation_id**: (Optional) Continue an existing conversation
    - **ai_service**: (Optional) Choose AI service: 'gemini' (default) or 'custom'
    
    When using 'custom' AI service, the response will include complete explainable AI data
    with confidence scores, legal analysis, source attribution, and processing metadata.
    
    If no conversation_id is provided, a new conversation will be created.
    Requires authentication: Include JWT token in Authorization header.
    """
    try:
        conversation_service = ConversationService(db)
        message_service = MessageService(db)
        
        # Get the appropriate AI service based on user's choice
        ai_service: AIServiceInterface = get_ai_service(request.ai_service)
        
        # Step 1: Handle conversation creation or validation
        if request.conversation_id:
            # Validate existing conversation and check ownership
            conversation = await conversation_service.get_conversation(request.conversation_id)
            if not conversation:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Conversation {request.conversation_id} not found"
                )
            
            # Check if conversation belongs to current user
            if conversation.user_id != current_user.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied: This conversation doesn't belong to you"
                )
            
            conversation_id = request.conversation_id
        else:
            # Create new conversation with auto-generated title for the authenticated user
            title = _generate_conversation_title(request.message)
            new_conversation = await conversation_service.create_conversation(
                ConversationCreate(
                    title=title,
                    user_id=current_user.id
                )
            )
            conversation_id = new_conversation.id
        
        # Step 2: Save user message to database
        user_message = await message_service.create_message(
            MessageCreate(
                role="user",
                content=request.message,
                conversation_id=conversation_id
            )
        )
        
        # Step 3: Get conversation history for AI context
        conversation_history = await message_service.get_conversation_history_for_ai(conversation_id)
        
        # Step 4: Generate AI response using selected service
        ai_response, metadata, raw_response_data = await ai_service.generate_response(
            message=request.message,
            conversation_history=conversation_history[:-1]  # Exclude the message we just added
        )
        
        # Step 5: Save AI response to database with explainable AI data
        assistant_message = await message_service.create_message(
            MessageCreate(
                role="assistant",
                content=ai_response,
                conversation_id=conversation_id,
                ai_service=request.ai_service,
                explainable_ai_data=raw_response_data  # Store all explainable AI data directly in message
            )
        )
        
        # Step 6: Update conversation timestamp
        await conversation_service.update_conversation_timestamp(conversation_id)
        
        # Step 7: Return response with all data
        logger.info(f"Processed question in conversation {conversation_id} for user {current_user.email} using {request.ai_service} AI service")
        
        return ChatResponse(
            response=ai_response,
            conversation_id=conversation_id,
            message_id=assistant_message.id,
            ai_service_used=request.ai_service,
            metadata=metadata,  # Quick summary metadata
            explainable_ai_data=raw_response_data  # Complete explainable AI data
        )
        
    except HTTPException:
        raise  # Re-raise HTTP exceptions as-is
    except Exception as e:
        logger.error(f"Error processing chat request: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process your question. Please try again."
        )


@router.get("/ai-services")
async def get_available_ai_services():
    """
    Get list of available AI services.
    
    Returns information about available AI service options.
    """
    return {
        "available_services": [
            {
                "id": "gemini",
                "name": "Gemini AI",
                "description": "Google's Gemini AI model for traffic law queries",
                "features": ["Fast responses", "General traffic law knowledge", "Conversation context"],
                "explainable_ai": False
            },
            {
                "id": "custom",
                "name": "Custom Traffic Law LLM",
                "description": "Specialized LLM trained specifically on Indian traffic laws",
                "features": [
                    "Detailed legal analysis", 
                    "Confidence scoring", 
                    "Source attribution", 
                    "Legal section references",
                    "Processing metadata",
                    "Complete explainable AI data"
                ],
                "explainable_ai": True
            }
        ],
        "default_service": "gemini"
    }


def _generate_conversation_title(message: str) -> str:
    """
    Generate a conversation title based on the first message.
    Keeps it simple and readable.
    
    Args:
        message: The user's first message
        
    Returns:
        Generated title (max 50 characters)
    """
    # Take first 50 characters and clean up
    title = message.strip()[:50]
    
    # If we cut off mid-word, remove the incomplete word
    if len(message) > 50:
        words = title.split()
        if len(words) > 1:
            title = " ".join(words[:-1]) + "..."
    
    return title if title else "New Traffic Law Question"