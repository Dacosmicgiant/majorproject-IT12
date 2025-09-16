// TypeScript interfaces that match the backend Pydantic models

// Backend selection type
export type BackendType = 'gemini' | 'rag';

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
  // Add optional metadata field for backend info and additional data
  metadata?: {
    backend?: BackendType;
    processing_time?: number;
    explanation?: {
      confidence_score?: number;
      reasoning_steps?: string[];
      sources_used?: string[];
    };
    sources?: Array<{
      content: string;
      metadata?: Record<string, any>;
    }>;
  };
}

export interface ChatRequest {
  message: string;
  conversation_id?: string;
  backend?: BackendType; // Add backend selection
}

export interface ChatResponse {
  response: string;
  conversation_id: string;
  message_id: string;
  backend_used?: BackendType; // Add info about which backend was used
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
  selectedBackend: BackendType; // Add backend selection
}

export interface Notification {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
  duration?: number;
}

// Health check response that includes backend status
export interface HealthCheckResponse {
  overall_status: 'healthy' | 'degraded' | 'error';
  backends?: {
    gemini: {
      status: 'available' | 'unavailable' | 'error';
      response_time?: number;
    };
    rag: {
      status: 'available' | 'unavailable' | 'error';
      response_time?: number;
      pipeline_status?: string;
    };
  };
  timestamp: string;
}