import { apiClient } from '../utils/api';
import { API_CONFIG } from '../utils/constants';
import type { ApiResponse, BackendType } from './types';

export interface ChatMessageRequest {
  message: string;
  conversationId?: string;
  backend?: BackendType;
}

export interface ChatResponse {
  message_id: string;
  response: string;
  conversation_id: string;
  backend_used?: BackendType;
  processing_time?: number;
  // For RAG backend responses
  source_documents?: Array<{
    content: string;
    metadata?: Record<string, any>;
  }>;
  explanation?: {
    confidence_score?: number;
    reasoning_steps?: string[];
    sources_used?: string[];
  };
}

/**
 * Send a chat message to the AI assistant
 * Supports both Gemini and RAG backends
 */
export async function sendChatMessage(
  message: string, 
  conversationId?: string,
  backend: BackendType = 'gemini'
): Promise<ApiResponse<{ response: ChatResponse }>> {
  
  const requestBody: ChatMessageRequest = {
    message,
    conversationId,
    backend
  };

  return apiClient.post<{ response: ChatResponse }>(
    API_CONFIG.endpoints.ask, 
    requestBody
  );
}