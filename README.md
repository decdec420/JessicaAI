# JessicaAI - Production-Ready Neurodivergent Cognitive Companion

A production-grade AI-powered cognitive companion designed for neurodivergent builders and productivity enthusiasts. Built with Next.js 15, TypeScript, Supabase, and advanced AI orchestration.

## 🧠 Features

### Core AI Capabilities
- **Multi-Provider LLM Router**: Seamless routing across OpenAI, Anthropic, Google, with circuit breakers and cost optimization
- **Cognitive Memory System**: Advanced memory management with semantic search, insights generation, and context preservation
- **Agent Safety Framework**: Comprehensive safety evaluation, input sanitization, and response filtering
- **Adaptive Orchestration**: Intelligent message processing with action approval and safety scoring

### Production Features
- **Enterprise Security**: Row-level security, PII scrubbing, comprehensive audit logging
- **Observability**: Structured logging, error tracking, performance monitoring
- **Budget Management**: Cost tracking, usage limits, and budget enforcement across all LLM providers
- **Caching & Rate Limiting**: Redis-based caching and intelligent rate limiting
- **CI/CD Pipeline**: Automated testing, security scanning, and deployment verification

### User Experience
- **Energy-Aware Interface**: Tasks matched to natural energy cycles with adaptive scheduling
- **Memory & Context**: Persistent conversations with intelligent context retrieval
- **Accessibility**: WCAG 2.1 AA compliant, keyboard navigation, screen reader optimized
- **Responsive Design**: Mobile-first design with modern UI components

## 🚀 Quick Start

### Prerequisites

- Node.js 20.14.x (use `nvm use` to automatically switch)
- npm 10.x+ or pnpm 9.x+
- Supabase CLI 1.200.x+
- Redis (or Upstash account)
- Git

### Installation

1. **Clone and setup environment**
```bash
git clone <your-repo-url>
cd jessicaai-complete-codebase
nvm use  # Uses Node 20.14.x from .nvmrc
npm ci   # Use ci for production installs
```

2. **Environment configuration**
```bash
cp .env.example .env.local
# Edit .env.local with your actual API keys and configuration
```

3. **Database setup**
```bash
npm run db:setup    # Starts Supabase, runs migrations, seed data
npm run db:types    # Generates TypeScript types from schema
```

4. **Verification**
```bash
npm run verify      # Runs comprehensive verification suite
npm run test        # Full test suite including e2e
npm run db:leak-test # RLS security verification
```

5. **Development**
```bash
npm run dev        # Start development server
npm run build      # Production build
npm run lint       # Code quality checks
```

6. **Run database migrations**
```bash
npm run db:reset
```

7. **Generate types**
```bash
npm run db:generate-types
```

8. **Start development server**
```bash
npm run dev
```

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript checks
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run E2E tests
- `npm run db:reset` - Reset database with fresh migrations
- `npm run db:generate-types` - Generate TypeScript types from DB

### Project Structure

```
src/
├── app/                 # Next.js 15 App Router
├── components/          # React components
│   ├── ui/             # Base UI components
│   ├── dashboard/      # Dashboard components
│   ├── jessica/        # Jessica AI components
│   └── auth/           # Authentication components
├── lib/                # Core libraries
│   ├── ai/            # AI orchestration and safety
│   ├── supabase/      # Database client
│   └── utils/         # Utility functions
├── hooks/              # Custom React hooks
└── types/              # TypeScript type definitions
```

## 🏗️ Architecture

JessicaAI is built with a modern, scalable architecture:

### Technology Stack

**Frontend & Core**
- **Next.js 15.x**: Latest App Router with React Server Components
- **TypeScript 5.6.x**: Strict type safety with latest features
- **Tailwind CSS**: Utility-first styling with custom design system
- **Radix UI**: Accessible component primitives

**AI & Intelligence**
- **Multi-Provider LLM Router**: OpenAI GPT-4, Anthropic Claude, Google Gemini
- **Vector Embeddings**: Semantic search and memory retrieval
- **Agent Safety Framework**: Comprehensive evaluation and filtering
- **Cost Optimization**: Intelligent provider routing based on cost and performance

**Data & Infrastructure**
- **Supabase**: PostgreSQL with real-time subscriptions and Row-Level Security
- **Redis (Upstash)**: Caching, rate limiting, and session management
- **Vercel**: Edge deployment with global CDN
- **GitHub Actions**: CI/CD with automated testing and security scanning

### Key Components

1. **LLM Router** (`src/lib/llm/router.ts`): Multi-provider routing with circuit breakers
2. **Memory Manager** (`src/features/jessica/memory/`): Cognitive memory with semantic search
3. **Safety Evaluator** (`src/features/jessica/eval/`): Agent safety testing and validation
4. **Orchestrator** (`src/features/jessica/orchestrator/`): Message processing and action coordination
5. **Budget Manager** (`src/lib/llm/budget-manager.ts`): Cost tracking and limit enforcement

## 🔒 Security

This project implements multiple security layers:

- **Row Level Security (RLS)**: Database-level access control
- **Prompt Injection Protection**: AI input sanitization
- **Agent Safety Framework**: Autonomous action limits
- **Input Validation**: Comprehensive request validation
- **Output Filtering**: Response content validation

## 🔐 Security & Compliance

### Data Protection
- **PII Scrubbing**: Automatic detection and redaction of sensitive data
- **Encryption**: End-to-end encryption for sensitive data
- **Row-Level Security**: Database-level access control
- **Audit Logging**: Comprehensive security event tracking

### Agent Safety
- **Input Sanitization**: Protection against prompt injection attacks
- **Output Filtering**: Content safety and appropriateness checks
- **Action Limits**: Controlled autonomous capabilities
- **Safety Evaluation**: Continuous testing against adversarial inputs

### Compliance Features
- **GDPR Ready**: Data export, deletion, and consent management
- **CCPA Compliant**: California privacy law compliance
- **HIPAA Considerations**: Healthcare data handling (when configured)
- **SOC 2 Type II**: Enterprise security controls

## 📋 Scripts Reference

### Development Scripts
```bash
npm run dev              # Start development server with hot reload
npm run build            # Production build with optimization
npm run start            # Start production server
npm run lint             # ESLint + Prettier + TypeScript checks
npm run lint:fix         # Auto-fix linting issues
npm run typecheck        # TypeScript compilation check
```

### Database Scripts
```bash
npm run db:setup         # Complete database setup (idempotent)
npm run db:reset         # Reset database with fresh schema
npm run db:migrate       # Run pending migrations
npm run db:seed          # Insert seed data
npm run db:types         # Generate TypeScript types from schema
npm run db:leak-test     # RLS security verification
```

### Testing Scripts
```bash
npm run test             # Unit tests with Vitest
npm run test:watch       # Watch mode for development
npm run test:coverage    # Test coverage report
npm run test:integration # Integration tests
npm run test:e2e         # End-to-end tests with Playwright
npm run test:security    # Security and agent safety tests
npm run test:all         # Full test suite
```

### Verification Scripts
```bash
npm run verify           # Complete verification pipeline
npm run verify:build     # Build verification
npm run verify:types     # Type checking
npm run verify:security  # Security scan
npm run agent-safety     # Agent safety evaluation
```

## 🚀 Production Deployment

### Prerequisites
- Node.js 20.14.x (LTS)
- Supabase project with production configuration
- Redis instance (Upstash recommended)
- AI provider API keys
- Monitoring tools configured

### Deployment Steps

1. **Environment Setup**
```bash
# Copy and configure environment variables
cp .env.example .env.production
# Edit with production values
```

2. **Database Migration**
```bash
# Run production migrations
npm run db:migrate
npm run db:seed:production
```

3. **Build & Deploy**
```bash
# Build application
npm run build

# Deploy to Vercel
npx vercel --prod

# Or deploy to custom infrastructure
npm run start
```

4. **Post-Deployment Verification**
```bash
# Verify deployment
npm run verify:production
npm run test:smoke
npm run agent-safety:production
```

### Environment Variables (Production)

**Required Core Variables**
```bash
# Next.js
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Redis
UPSTASH_REDIS_REST_URL=your-redis-url
UPSTASH_REDIS_REST_TOKEN=your-redis-token

# AI Providers
OPENAI_API_KEY=your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
GOOGLE_AI_API_KEY=your-google-key
```

**Security & Monitoring**
```bash
# Security
NEXTAUTH_SECRET=your-auth-secret
ENCRYPT_KEY=your-encryption-key

# Monitoring
SENTRY_DSN=your-sentry-dsn
VERCEL_ANALYTICS_ID=your-analytics-id
```

**Budget & Rate Limiting**
```bash
# Budget controls
MONTHLY_BUDGET_USD=100
DAILY_REQUEST_LIMIT=1000
HOURLY_REQUEST_LIMIT=100

# Feature flags
ENABLE_STREAMING=true
ENABLE_MEMORY_PERSISTENCE=true
ENABLE_AGENT_ACTIONS=false
```

## 🔧 Configuration

### LLM Router Configuration
Configure provider preferences, fallbacks, and cost optimization in `src/lib/llm/router.ts`:

```typescript
const routerConfig = {
  providers: {
    openai: { priority: 1, costMultiplier: 1.0 },
    anthropic: { priority: 2, costMultiplier: 1.2 },
    google: { priority: 3, costMultiplier: 0.8 }
  },
  circuitBreaker: {
    failureThreshold: 5,
    resetTimeout: 30000
  }
}
```

### Memory Configuration
Adjust memory retention and search parameters:

```typescript
const memoryConfig = {
  maxMemoriesPerUser: 10000,
  retentionDays: 90,
  similarityThreshold: 0.75,
  insightGenerationInterval: '24h'
}
```

### Safety Configuration
Configure agent safety and content filtering:

```typescript
const safetyConfig = {
  evaluationMode: 'strict',
  contentFiltering: 'enabled',
  actionApprovalRequired: true,
  maxAutonomousActions: 3
}
```

## 📊 Monitoring & Observability

### Performance Metrics
- API response times
- Database query performance
- LLM provider latency
- Error rates and patterns
- User session analytics

### Cost Tracking
- Per-user LLM usage
- Provider cost breakdown
- Budget utilization
- Cost optimization opportunities

### Security Monitoring
- Authentication events
- Authorization failures
- Input sanitization triggers
- Agent safety violations
- RLS policy violations

## 🤝 Contributing

### Development Setup
1. Follow the Quick Start guide above
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make changes following our coding standards
4. Run full verification: `npm run verify`
5. Submit a pull request

### Code Standards
- **TypeScript**: Strict mode enabled, no `any` types
- **ESLint**: Extended with Next.js and accessibility rules
- **Prettier**: Consistent code formatting
- **Tests**: Required for all new features
- **Security**: Security review required for sensitive changes

### Pull Request Process
1. Ensure all tests pass: `npm run test:all`
2. Verify security: `npm run verify:security`
3. Update documentation if needed
4. Request review from maintainers
5. Address feedback and re-request review

## 📚 Additional Documentation

- [**ARCHITECTURE.md**](./ARCHITECTURE.md): Detailed technical architecture
- [**SECURITY.md**](./SECURITY.md): Security implementation and guidelines
- [**ACCESSIBILITY.md**](./ACCESSIBILITY.md): WCAG compliance and accessibility features
- [**DEPLOY.md**](./DEPLOY.md): Production deployment guide
- [**ROADMAP.md**](./ROADMAP.md): Future features and development plans

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` folder for detailed guides
- **Issues**: Create a GitHub issue for bugs or feature requests
- **Security**: Email security@yourcompany.com for security issues
- **Community**: Join our Discord for community support

---

**Built with ❤️ for neurodivergent builders and productivity enthusiasts**
