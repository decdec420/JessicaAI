# JessicaAI Architecture Documentation

## System Overview

JessicaAI is a production-ready neurodivergent cognitive companion platform built with Next.js 15, Supabase, and a multi-provider LLM architecture. The system provides personalized cognitive support through an AI assistant designed specifically for neurodivergent builders and creators.

## High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js App   │◄──►│   Supabase DB   │◄──►│  Jessica Agent  │
│   (Frontend)    │    │   (PostgreSQL)  │    │   (LLM Router)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Upstash Redis  │    │  Row Level Sec  │    │ Multi-Provider  │
│  (Cache/Rate)   │    │   (Data Isol)   │    │  LLM Support   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Core Components

### 1. Frontend Layer (Next.js 15)

**Location**: `src/app/`, `src/components/`

- **App Router**: Modern file-based routing with server components
- **Authentication**: Supabase Auth integration with session management
- **UI Components**: Radix UI + Tailwind CSS for accessible design
- **State Management**: Zustand + React Query for client state
- **Real-time Updates**: Supabase Realtime subscriptions

**Key Features**:
- Server-side rendering for performance
- Progressive Web App capabilities
- Accessibility-first design (WCAG AA compliant)
- Responsive design optimized for neurodivergent users

### 2. Backend Services

#### Supabase (Database & Auth)
**Location**: `supabase/migrations/`

- **PostgreSQL**: Primary data store with JSONB support
- **Row Level Security**: Enforced data isolation between users
- **Real-time**: WebSocket connections for live updates
- **Storage**: File upload/download capabilities

#### LLM Router System
**Location**: `src/lib/llm/`, `src/features/jessica/orchestrator/`

- **Multi-Provider Support**: OpenAI, Anthropic, Groq, Google, Mistral, Cohere
- **Circuit Breakers**: Automatic failover and provider health monitoring
- **Budget Management**: Token and cost limits with session tracking
- **Request Routing**: Intelligent provider selection and fallback

#### Redis Layer (Upstash)
**Location**: `src/lib/redis/`

- **Caching**: Memory search results, embeddings, feature flags
- **Rate Limiting**: Sliding window rate limits per user/endpoint
- **Session Management**: Temporary data storage and cleanup

### 3. Jessica AI System

#### Cognitive Memory Manager
**Location**: `src/features/jessica/memory/`

- **Memory Types**: Interaction, preference, pattern, achievement, goal, insight
- **Relevance Search**: Keyword-based and embedding-based retrieval
- **Pattern Detection**: Automated insight generation from user interactions
- **Privacy-Safe**: PII detection and redaction

#### Agent Safety Framework
**Location**: `src/features/jessica/eval/`, `src/lib/ai/safety/`

- **Prompt Injection Protection**: Multi-pattern detection and blocking
- **Agent Autonomy Limits**: Action approval gates and risk assessment
- **Output Validation**: Content filtering and safety checks
- **Evaluation Harness**: Automated safety testing with 10+ test cases

#### Orchestrator
**Location**: `src/features/jessica/orchestrator/`

- **Message Processing**: Input validation, memory retrieval, response generation
- **Context Management**: Maintains conversation context and user preferences
- **Action Processing**: Handles autonomous actions with approval workflows
- **Safety Integration**: Comprehensive input/output safety validation

### 4. Security & Observability

#### Security Headers & CSP
**Location**: `next.config.js`

- **Content Security Policy**: Strict CSP with whitelisted sources
- **Security Headers**: XSS protection, frame options, content sniffing prevention
- **HTTPS Enforcement**: Upgrade insecure requests

#### Structured Logging
**Location**: `src/lib/observability/logger.ts`

- **PII-Safe Logging**: Automatic redaction of sensitive information
- **Structured Data**: JSON logging with consistent schema
- **Performance Metrics**: LLM latency, cost, and token tracking
- **Security Events**: Authentication, authorization, and safety events

#### Rate Limiting
**Location**: `src/lib/redis/index.ts`

- **Multi-Tier Limits**: API, LLM, agent actions, chat messages
- **Sliding Window**: Fair usage with burst capacity
- **Per-User Isolation**: Individual rate limit buckets

## Data Architecture

### Database Schema

#### Core Tables
- **profiles**: User profiles extending Supabase auth
- **nd_brain_profiles**: Neurodivergent cognitive modeling data
- **cognitive_memories**: Jessica's memory system storage
- **project_universes**: Living project entities
- **adaptive_tasks**: ND-optimized task management

#### Supporting Tables
- **sessions**: Chat session management
- **messages**: Conversation history
- **llm_usage**: Token and cost tracking
- **agent_actions**: Autonomous action logging
- **analytics_tracking**: Behavioral analytics

### Row Level Security (RLS)

All tables implement strict RLS policies:

```sql
-- Example policy
CREATE POLICY "Users can manage own memories"
    ON public.cognitive_memories FOR ALL
    USING (auth.uid() = user_id);
```

**Security Guarantees**:
- ✅ Cross-tenant data access prevention
- ✅ Service role administrative access
- ✅ Automated leak testing in CI/CD

## API Architecture

### Route Structure

```
/api/
├── auth/           # Authentication endpoints
├── chat/           # Jessica conversation API
├── memories/       # Cognitive memory management
├── projects/       # Project universe CRUD
├── tasks/          # Adaptive task management
├── analytics/      # Usage and behavior tracking
└── admin/          # Administrative endpoints
```

### Request/Response Flow

1. **Request Validation**: Zod schema validation + rate limiting
2. **Authentication**: Supabase JWT verification
3. **Authorization**: RLS policy enforcement
4. **Business Logic**: Core application processing
5. **Response**: Structured JSON with error handling

## Deployment Architecture

### Production Stack

- **Hosting**: Vercel (Next.js optimized)
- **Database**: Supabase (managed PostgreSQL)
- **Cache**: Upstash Redis (serverless Redis)
- **CDN**: Vercel Edge Network
- **Monitoring**: Vercel Analytics + Sentry

### CI/CD Pipeline

**Location**: `.github/workflows/ci.yml`

1. **Security Audit**: Dependency vulnerability scanning
2. **Code Quality**: ESLint, TypeScript, Prettier checks
3. **Database Tests**: Migration testing + RLS leak tests
4. **Unit Tests**: Component and utility function tests
5. **Agent Safety**: Automated safety evaluation suite
6. **Build Validation**: Production build verification
7. **E2E Tests**: Playwright browser automation
8. **Deployment**: Automatic on main branch merge

### Environment Management

- **Development**: Local Supabase + Redis Cloud free tier
- **Staging**: Supabase staging + Upstash dev instance
- **Production**: Supabase production + Upstash production

## Performance Considerations

### Caching Strategy

- **Memory Searches**: 10-minute cache for repeated queries
- **Embeddings**: 24-hour cache for text embeddings
- **Feature Flags**: 1-hour cache for configuration
- **Sessions**: User session data with TTL

### Database Optimization

- **Indexes**: Strategic indexes on query patterns
- **JSONB**: Efficient storage for flexible schemas
- **Connection Pooling**: Supabase Pgbouncer integration
- **Query Optimization**: N+1 query prevention

### Bundle Optimization

- **Code Splitting**: Automatic route-based splitting
- **Tree Shaking**: Dead code elimination
- **Bundle Analysis**: Size monitoring with CI checks
- **Dynamic Imports**: Lazy loading for heavy components

## Monitoring & Observability

### Metrics Tracking

- **Business Metrics**: User engagement, feature adoption
- **Performance Metrics**: Response times, error rates
- **Cost Metrics**: LLM usage, infrastructure costs
- **Security Metrics**: Failed auth attempts, rate limit hits

### Alerting

- **Error Rates**: Automatic alerts on error spikes
- **Performance**: Response time degradation alerts
- **Security**: Suspicious activity notifications
- **Budget**: LLM cost threshold warnings

## Scalability Considerations

### Horizontal Scaling

- **Stateless Design**: No server-side session storage
- **Edge Computing**: Vercel Edge Functions where appropriate
- **Database Scaling**: Supabase read replicas for read-heavy workloads
- **Cache Distribution**: Redis clustering for high throughput

### Vertical Scaling

- **Database**: Automatic Supabase resource scaling
- **Serverless Functions**: Automatic Vercel function scaling
- **CDN**: Global edge distribution

## Security Model

### Defense in Depth

1. **Network**: HTTPS enforcement, CSP, security headers
2. **Application**: Input validation, output sanitization
3. **Authentication**: Supabase Auth + JWT verification
4. **Authorization**: Row Level Security policies
5. **Data**: Encryption at rest and in transit
6. **Monitoring**: Comprehensive security event logging

### Threat Modeling

**Identified Threats**:
- Prompt injection attacks → Input sanitization + detection
- Cross-tenant data access → RLS + automated testing
- Agent over-autonomy → Approval gates + action limits
- Data exfiltration → Output validation + monitoring
- API abuse → Rate limiting + authentication

**Mitigation Strategies**:
- Multiple validation layers
- Comprehensive testing (including adversarial)
- Real-time monitoring and alerting
- Incident response procedures
- Regular security audits

## Future Enhancements

### Planned Features

- **Embedding Search**: Vector similarity for memory retrieval
- **Advanced Analytics**: ML-powered insights and recommendations
- **Multi-modal Input**: Voice and image processing capabilities
- **Collaborative Features**: Shared projects and team support
- **Mobile Apps**: Native iOS/Android applications

### Technical Debt

- **TypeScript Coverage**: Some `any` types in legacy code
- **Test Coverage**: Target 90%+ coverage for critical paths
- **Performance**: Database query optimization opportunities
- **Documentation**: API documentation with OpenAPI spec
