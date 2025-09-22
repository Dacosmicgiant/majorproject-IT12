// TypeScript interfaces that match the backend Pydantic models

// User-related types
export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
}

export interface UserCreate {
  email: string;
  full_name: string;
  password: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
  user: User;
}

// AI Service types
export type AIService = "gemini" | "custom";

export interface AIServiceInfo {
  id: AIService;
  name: string;
  description: string;
  features: string[];
  explainable_ai: boolean;
}

export interface AIServicesResponse {
  available_services: AIServiceInfo[];
  default_service: AIService;
}

// Explainable AI types
export interface ExplainableAIData {
  explanation: {
    cache_explanation: {
      cache_hierarchy_checked: string[];
      cache_hit: boolean;
      cache_level_used: string;
      cache_lookup_time_ms: number;
      why_this_cache_level: string;
    };
    confidence_explanation: {
      overall_confidence: number; // 0-1
      confidence_category: "low" | "medium" | "high";
      factors_boosting_confidence: string[];
      factors_reducing_confidence: string[];
      legal_section_confidence: number;
      source_quality_confidence: number;
      query_clarity_confidence: number;
    };
    legal_analysis: {
      applicable_laws: string[];
      legal_sections_referenced: string[];
      jurisdiction_scope: string;
      legal_certainty: string;
      penalty_amounts_mentioned: string[];
    };
    query_analysis: {
      ambiguity_level: string;
      query_intent: string;
      query_complexity: string;
      implicit_assumptions: string[];
      legal_domain: string;
    };
    retrieval_explanation: {
      chunks_retrieved: number;
      total_chunks_searched: number;
      search_strategy: string;
      top_similarity_scores: number[];
      retrieval_time_ms: number;
    };
    source_attribution: Array<{
      chunk_id: number;
      confidence_contribution: number;
      legal_sections: string[];
      similarity_score: number;
      relevance_explanation: string;
      text: string;
    }>;
    knowledge_gaps: {
      external_resources_suggested: string[];
      missing_information: string[];
      uncertain_areas: string[];
      recommendations_for_clarification: string[];
    };
    processing_time_ms: number;
    system_version: string;
    explanation_id: string;
  };
  explanation_summary: {
    confidence_level: "low" | "medium" | "high";
    confidence_percentage: number;
    key_confidence_factors: string[];
    legal_sections: string[];
    penalty_amounts: string[];
    processing_method: string;
    processing_time_ms: number;
    sources_used: number;
    recommendations: string[];
  };
  processing_time_ms: number;
  query: string;
  response: string;
  timestamp: string;
}

// Conversation-related types
export interface Conversation {
  id: string;
  title: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface ConversationCreate {
  title: string;
}

// Message-related types
export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  conversation_id: string;
  ai_service?: AIService;
  explainable_ai_data?: ExplainableAIData;
}

export interface ChatRequest {
  message: string;
  conversation_id?: string;
  ai_service?: AIService;
}

export interface ChatResponseMetadata {
  confidence_level: string;
  confidence_percentage: number;
  legal_sections: string[];
  sources_used: number;
  processing_time_ms: number;
  processing_method: string;
}

export interface ChatResponse {
  response: string;
  conversation_id: string;
  message_id: string;
  ai_service_used: AIService;
  metadata?: ChatResponseMetadata | null;
  explainable_ai_data?: ExplainableAIData | null;
}

// API Response types
export interface ApiError {
  detail: string;
  status_code: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  success: boolean;
}

// Frontend-specific types
export interface ConversationWithMessages extends Conversation {
  messages: Message[];
}

export interface ChatState {
  conversations: Conversation[];
  currentConversation: ConversationWithMessages | null;
  isLoading: boolean;
  isTyping: boolean;
  error: string | null;
  selectedAIService: AIService;
  availableServices: AIServiceInfo[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface UIState {
  theme: "light" | "dark";
  sidebarOpen: boolean;
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
  duration?: number;
}