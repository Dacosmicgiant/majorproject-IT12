# Indian Traffic Law AI Assistant - API Documentation

## Base URL
```
http://localhost:8000/api/v1
```

## Authentication
All endpoints (except authentication endpoints) require a Bearer token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/auth/register`

Create a new user account and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "full_name": "John Doe",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "60f8d4e5c8b4f2a3d1234567",
    "email": "user@example.com",
    "full_name": "John Doe",
    "is_active": true,
    "created_at": "2025-01-15T10:00:00Z"
  }
}
```

**Errors:**
- `400`: Email already registered
- `422`: Validation error (invalid email, password too short, etc.)

---

### Login User
**POST** `/auth/login`

Login with email and password to receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "60f8d4e5c8b4f2a3d1234567",
    "email": "user@example.com",
    "full_name": "John Doe",
    "is_active": true,
    "created_at": "2025-01-15T10:00:00Z"
  }
}
```

**Errors:**
- `401`: Incorrect email or password

---

### Get Current User
**GET** `/auth/me`

Get current authenticated user information.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200):**
```json
{
  "id": "60f8d4e5c8b4f2a3d1234567",
  "email": "user@example.com",
  "full_name": "John Doe",
  "is_active": true,
  "created_at": "2025-01-15T10:00:00Z"
}
```

---

### Logout User
**POST** `/auth/logout`

Logout current user (stateless - just confirms authentication).

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200):**
```json
{
  "message": "Successfully logged out"
}
```

---

## 💬 Chat Endpoints

### Ask Question
**POST** `/chat/ask`

Ask a question about Indian traffic laws with choice of AI service.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**
```json
{
  "message": "What are the penalties for drunk driving?",
  "conversation_id": "60f8d4e5c8b4f2a3d1234567",  // Optional - omit to create new conversation
  "ai_service": "custom"  // Optional - "gemini" (default) or "custom"
}
```

**Response (200) - Gemini AI:**
```json
{
  "response": "According to the Motor Vehicles Act, 1988, drunk driving penalties include...",
  "conversation_id": "60f8d4e5c8b4f2a3d1234567",
  "message_id": "60f8d4e5c8b4f2a3d1234568",
  "ai_service_used": "gemini",
  "metadata": null,
  "explainable_ai_data": null
}
```

**Response (200) - Custom LLM with Explainable AI:**
```json
{
  "response": "According to Section 185 of the Motor Vehicles Act...",
  "conversation_id": "60f8d4e5c8b4f2a3d1234567",
  "message_id": "60f8d4e5c8b4f2a3d1234568",
  "ai_service_used": "custom",
  "metadata": {
    "confidence_level": "high",
    "confidence_percentage": 92.5,
    "legal_sections": ["Section 185", "Section 206"],
    "sources_used": 3,
    "processing_time_ms": 2341.23,
    "processing_method": "Full RAG"
  },
  "explainable_ai_data": {
    "explanation": {
      "cache_explanation": {
        "cache_hierarchy_checked": ["FAQ Cache", "Exact Query Cache", "Semantic Cache"],
        "cache_hit": false,
        "cache_level_used": "full_rag",
        "cache_lookup_time_ms": 0.0,
        "why_this_cache_level": "No cache hits - generated fresh response using full RAG pipeline"
      },
      "confidence_explanation": {
        "overall_confidence": 0.925,
        "confidence_category": "high",
        "factors_boosting_confidence": ["High-quality source attribution", "Clear legal precedent"],
        "factors_reducing_confidence": [],
        "legal_section_confidence": 0.95,
        "source_quality_confidence": 1.0,
        "query_clarity_confidence": 0.89
      },
      "legal_analysis": {
        "applicable_laws": ["Motor Vehicles Act 1988"],
        "legal_sections_referenced": ["Section 185", "Section 206"],
        "jurisdiction_scope": "India (Central Act + State Rules)",
        "legal_certainty": "certain",
        "penalty_amounts_mentioned": ["₹10,000", "6 months imprisonment"]
      },
      "query_analysis": {
        "ambiguity_level": "clear",
        "query_intent": "penalty_inquiry",
        "query_complexity": "simple",
        "implicit_assumptions": ["User wants to know official penalties"],
        "legal_domain": "traffic_violations"
      },
      "retrieval_explanation": {
        "chunks_retrieved": 3,
        "total_chunks_searched": 2921,
        "search_strategy": "semantic_similarity",
        "top_similarity_scores": [0.95, 0.87, 0.82],
        "retrieval_time_ms": 145.2
      },
      "source_attribution": [
        {
          "chunk_id": 1,
          "confidence_contribution": 0.6,
          "legal_sections": ["Section 185"],
          "similarity_score": 0.95,
          "relevance_explanation": "Direct match for drunk driving penalties",
          "text": "Section 185 penalties overview..."
        },
        {
          "chunk_id": 2,
          "confidence_contribution": 0.3,
          "legal_sections": ["Section 206"],
          "similarity_score": 0.87,
          "relevance_explanation": "Related enforcement procedures",
          "text": "Section 206 enforcement details..."
        }
      ],
      "knowledge_gaps": {
        "external_resources_suggested": ["parivahan.gov.in", "Local RTO office"],
        "missing_information": [],
        "uncertain_areas": [],
        "recommendations_for_clarification": []
      },
      "processing_time_ms": 2341.23,
      "system_version": "Phase 4",
      "explanation_id": "exp_1234567890_123"
    },
    "explanation_summary": {
      "confidence_level": "high",
      "confidence_percentage": 92.5,
      "key_confidence_factors": ["High-quality source attribution", "Clear legal precedent"],
      "legal_sections": ["Section 185", "Section 206"],
      "penalty_amounts": ["₹10,000", "6 months imprisonment"],
      "processing_method": "Full RAG",
      "processing_time_ms": 2341.23,
      "sources_used": 3,
      "recommendations": []
    },
    "processing_time_ms": 2341.23,
    "query": "What are the penalties for drunk driving?",
    "response": "According to Section 185 of the Motor Vehicles Act...",
    "timestamp": "2025-01-15T10:30:45.123456"
  }
}
```

**Errors:**
- `401`: Authentication required
- `403`: Conversation doesn't belong to user
- `404`: Conversation not found
- `422`: Validation error (message too long, invalid ai_service)
- `500`: AI service error

---

### Get Available AI Services
**GET** `/chat/ai-services`

Get information about available AI services.

**Response (200):**
```json
{
  "available_services": [
    {
      "id": "gemini",
      "name": "Gemini AI",
      "description": "Google's Gemini AI model for traffic law queries",
      "features": [
        "Fast responses",
        "General traffic law knowledge",
        "Conversation context"
      ],
      "explainable_ai": false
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
      "explainable_ai": true
    }
  ],
  "default_service": "gemini"
}
```

---

## 📝 Conversation Endpoints

### Create Conversation
**POST** `/conversations/`

Create a new conversation for the authenticated user.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**
```json
{
  "title": "Questions about Drunk Driving Laws"
}
```

**Response (201):**
```json
{
  "id": "60f8d4e5c8b4f2a3d1234567",
  "title": "Questions about Drunk Driving Laws",
  "user_id": "60f8d4e5c8b4f2a3d1234566",
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:00:00Z",
  "message_count": 0
}
```

**Errors:**
- `401`: Authentication required
- `422`: Validation error (title required)

---

### Get All Conversations
**GET** `/conversations/`

Get all conversations for the authenticated user (sorted by most recent).

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200):**
```json
[
  {
    "id": "60f8d4e5c8b4f2a3d1234567",
    "title": "Questions about Drunk Driving Laws",
    "user_id": "60f8d4e5c8b4f2a3d1234566",
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:30:00Z",
    "message_count": 4
  },
  {
    "id": "60f8d4e5c8b4f2a3d1234568",
    "title": "Speed Limit Questions",
    "user_id": "60f8d4e5c8b4f2a3d1234566",
    "created_at": "2025-01-15T09:00:00Z",
    "updated_at": "2025-01-15T09:15:00Z",
    "message_count": 2
  }
]
```

**Errors:**
- `401`: Authentication required

---

### Get Conversation
**GET** `/conversations/{conversation_id}`

Get a specific conversation by ID.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200):**
```json
{
  "id": "60f8d4e5c8b4f2a3d1234567",
  "title": "Questions about Drunk Driving Laws",
  "user_id": "60f8d4e5c8b4f2a3d1234566",
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:30:00Z",
  "message_count": 4
}
```

**Errors:**
- `401`: Authentication required
- `403`: Conversation doesn't belong to user
- `404`: Conversation not found

---

### Get Conversation Messages
**GET** `/conversations/{conversation_id}/messages`

Get all messages for a conversation (includes explainable AI data when available).

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200):**
```json
[
  {
    "id": "60f8d4e5c8b4f2a3d1234568",
    "role": "user",
    "content": "What are the penalties for drunk driving?",
    "timestamp": "2025-01-15T10:15:00Z",
    "conversation_id": "60f8d4e5c8b4f2a3d1234567",
    "ai_service": null,
    "explainable_ai_data": null
  },
  {
    "id": "60f8d4e5c8b4f2a3d1234569",
    "role": "assistant",
    "content": "According to Section 185 of the Motor Vehicles Act...",
    "timestamp": "2025-01-15T10:15:30Z",
    "conversation_id": "60f8d4e5c8b4f2a3d1234567",
    "ai_service": "custom",
    "explainable_ai_data": {
      "explanation": { /* Complete explanation object */ },
      "explanation_summary": { /* Summary object */ },
      "processing_time_ms": 2341.23,
      "query": "What are the penalties for drunk driving?",
      "response": "According to Section 185...",
      "timestamp": "2025-01-15T10:15:30.123456"
    }
  }
]
```

**Errors:**
- `401`: Authentication required
- `403`: Conversation doesn't belong to user
- `404`: Conversation not found

---

### Delete Conversation
**DELETE** `/conversations/{conversation_id}`

Delete a conversation and all its messages (including explainable AI data).

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (204):** No content

**Errors:**
- `401`: Authentication required
- `403`: Conversation doesn't belong to user
- `404`: Conversation not found

---

## 🏥 Health Check Endpoints

### Root Endpoint
**GET** `/`

API health check.

**Response (200):**
```json
{
  "message": "Indian Traffic Law AI Assistant API",
  "status": "running",
  "version": "1.0.0"
}
```

---

### Health Check
**GET** `/health`

Detailed health check including database connectivity.

**Response (200):**
```json
{
  "status": "healthy",
  "database": "connected",
  "service": "Indian Traffic AI"
}
```

**Errors:**
- `503`: Service unavailable (database connection issues)

---

## 📊 Data Models

### User Model
```typescript
interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string; // ISO datetime
}
```

### Conversation Model
```typescript
interface Conversation {
  id: string;
  title: string;
  user_id: string;
  created_at: string; // ISO datetime
  updated_at: string; // ISO datetime
  message_count: number;
}
```

### Message Model
```typescript
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string; // ISO datetime
  conversation_id: string;
  ai_service?: "gemini" | "custom";
  explainable_ai_data?: ExplainableAIData;
}
```

### Explainable AI Data Model
```typescript
interface ExplainableAIData {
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
  timestamp: string; // ISO datetime
}
```

---

## 🔒 Error Responses

### Standard Error Format
```json
{
  "detail": "Error description"
}
```

### Common HTTP Status Codes
- **200**: Success
- **201**: Created
- **204**: No Content (successful deletion)
- **400**: Bad Request (validation error)
- **401**: Unauthorized (authentication required)
- **403**: Forbidden (access denied)
- **404**: Not Found
- **422**: Unprocessable Entity (validation error)
- **500**: Internal Server Error
- **503**: Service Unavailable

---

## 🚀 Usage Examples

### Frontend JavaScript Examples

#### Login and Ask Question
```javascript
// Login
const loginResponse = await fetch('/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});
const { access_token } = await loginResponse.json();

// Ask question with explainable AI
const chatResponse = await fetch('/api/v1/chat/ask', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${access_token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: 'What are drunk driving penalties?',
    ai_service: 'custom'
  })
});
const result = await chatResponse.json();

// Access explainable AI data
if (result.explainable_ai_data) {
  console.log('Confidence:', result.explainable_ai_data.explanation_summary.confidence_percentage);
  console.log('Legal Sections:', result.explainable_ai_data.explanation_summary.legal_sections);
}
```

#### Get Conversation with Messages
```javascript
const conversationsResponse = await fetch('/api/v1/conversations/', {
  headers: { 'Authorization': `Bearer ${access_token}` }
});
const conversations = await conversationsResponse.json();

const messagesResponse = await fetch(`/api/v1/conversations/${conversations[0].id}/messages`, {
  headers: { 'Authorization': `Bearer ${access_token}` }
});
const messages = await messagesResponse.json();

// Filter messages with explainable AI data
const explainableMessages = messages.filter(msg => msg.explainable_ai_data);
```

---

## 📝 Notes

- **Authentication**: All endpoints except `/auth/*` and health checks require JWT authentication
- **Rate Limiting**: Not implemented (consider adding for production)
- **CORS**: Currently allows all origins (configure for production)
- **Custom LLM Service**: Must be running on `http://localhost:5001/query`
- **Explainable AI**: Only available when using `ai_service: "custom"`
- **Database**: MongoDB with collections: `users`, `conversations`, `messages`

---

**API Version**: 1.0.0  
**Last Updated**: January 15, 2025