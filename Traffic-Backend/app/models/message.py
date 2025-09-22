from pydantic import BaseModel, Field
from typing import Literal, Optional, Dict, Any
from datetime import datetime, timezone
from bson import ObjectId

from app.models.conversation import PyObjectId


class MessageBase(BaseModel):
    """Base message model with common fields"""
    role: Literal["user", "assistant"] = Field(..., description="Who sent the message")
    content: str = Field(..., min_length=1, description="Message content")
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class MessageCreate(MessageBase):
    """Model for creating a new message"""
    conversation_id: str = Field(..., description="ID of the conversation this message belongs to")
    ai_service: Optional[str] = Field(default=None, description="AI service used (for assistant messages)")
    explainable_ai_data: Optional[Dict[str, Any]] = Field(default=None, description="Complete explainable AI data from custom LLM")


class MessageInDB(MessageBase):
    """Model representing message as stored in database"""
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    conversation_id: str = Field(..., description="Reference to conversation")
    ai_service: Optional[str] = Field(default=None, description="AI service used (for assistant messages)")
    explainable_ai_data: Optional[Dict[str, Any]] = Field(default=None, description="Complete explainable AI data from custom LLM")
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class MessageResponse(BaseModel):
    """Model for API responses containing message data"""
    id: str
    role: str
    content: str
    timestamp: datetime
    conversation_id: str
    ai_service: Optional[str] = None
    explainable_ai_data: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    """Model for incoming chat requests"""
    message: str = Field(..., min_length=1, max_length=1000)
    conversation_id: Optional[str] = Field(default=None)
    ai_service: Literal["gemini", "custom"] = Field(
        default="gemini", 
        description="AI service to use: 'gemini' for Gemini API, 'custom' for custom LLM"
    )


class ChatResponse(BaseModel):
    """Model for chat API responses"""
    response: str
    conversation_id: str
    message_id: str
    ai_service_used: str
    # Quick access metadata from custom LLM (summary)
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Summary metadata from AI service")
    # Complete explainable AI data (all details from custom LLM)
    explainable_ai_data: Optional[Dict[str, Any]] = Field(default=None, description="Complete explainable AI data")