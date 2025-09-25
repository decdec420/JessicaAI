-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector" WITH SCHEMA "extensions";

-- Create custom types
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'completed', 'cancelled');
CREATE TYPE project_status AS ENUM ('planning', 'active', 'paused', 'completed', 'cancelled');
CREATE TYPE energy_level AS ENUM ('low', 'medium', 'high');
CREATE TYPE memory_type AS ENUM ('interaction', 'preference', 'pattern', 'achievement', 'goal', 'insight');

-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    status user_status DEFAULT 'active',
    onboarding_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- ND Brain Profiles - Core cognitive modeling
CREATE TABLE public.nd_brain_profiles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    cognitive_type TEXT, -- ADHD, Autism, Dyslexia, etc.
    energy_patterns JSONB DEFAULT '[]'::JSONB,
    focus_preferences JSONB DEFAULT '{}'::JSONB,
    communication_style JSONB DEFAULT '{}'::JSONB,
    sensory_preferences JSONB DEFAULT '{}'::JSONB,
    executive_function_profile JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,

    CONSTRAINT unique_user_profile UNIQUE (user_id)
);

-- Cognitive Memories - Jessica's memory system
CREATE TABLE public.cognitive_memories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    type memory_type NOT NULL,
    content TEXT NOT NULL,
    summary TEXT NOT NULL,
    importance DECIMAL(3,2) DEFAULT 0.5 CHECK (importance >= 0 AND importance <= 1),
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- Project Universes - Living project entities
CREATE TABLE public.project_universes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    status project_status DEFAULT 'planning',
    progress DECIMAL(5,2) DEFAULT 0.0 CHECK (progress >= 0 AND progress <= 100),
    health_score DECIMAL(5,2) DEFAULT 50.0 CHECK (health_score >= 0 AND health_score <= 100),
    stage TEXT DEFAULT 'ideation',
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- Adaptive Tasks - ND-optimized task management
CREATE TABLE public.adaptive_tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    project_id UUID REFERENCES public.project_universes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status task_status DEFAULT 'todo',
    priority INTEGER DEFAULT 3 CHECK (priority >= 1 AND priority <= 5),
    energy_required energy_level DEFAULT 'medium',
    cognitive_load INTEGER DEFAULT 3 CHECK (cognitive_load >= 1 AND cognitive_load <= 5),
    estimated_duration INTEGER, -- minutes
    actual_duration INTEGER, -- minutes
    best_time_of_day TEXT,
    environmental_needs JSONB DEFAULT '{}'::JSONB,
    completion_triggers JSONB DEFAULT '[]'::JSONB,
    due_date TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- Analytics & Tracking Tables
CREATE TABLE public.analytics_tracking (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    event_type TEXT NOT NULL,
    event_data JSONB DEFAULT '{}'::JSONB,
    session_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- Sessions table for chat/interaction management
CREATE TABLE public.sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    session_id TEXT UNIQUE NOT NULL,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours')
);

-- Messages table for chat history
CREATE TABLE public.messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    session_id UUID REFERENCES public.sessions(id) ON DELETE CASCADE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- LLM Usage tracking for budgets and analytics
CREATE TABLE public.llm_usage (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    session_id TEXT,
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    prompt_tokens INTEGER DEFAULT 0,
    completion_tokens INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    cost DECIMAL(10,6) DEFAULT 0,
    latency INTEGER DEFAULT 0, -- milliseconds
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- Agent Actions log for safety and audit
CREATE TABLE public.agent_actions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    session_id TEXT,
    action_type TEXT NOT NULL,
    action_description TEXT NOT NULL,
    risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    approved BOOLEAN DEFAULT false,
    executed BOOLEAN DEFAULT false,
    approval_method TEXT, -- 'auto', 'manual', 'timeout'
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    executed_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for performance
CREATE INDEX idx_nd_brain_profiles_user_id ON public.nd_brain_profiles(user_id);
CREATE INDEX idx_cognitive_memories_user_id ON public.cognitive_memories(user_id);
CREATE INDEX idx_cognitive_memories_type ON public.cognitive_memories(type);
CREATE INDEX idx_cognitive_memories_importance ON public.cognitive_memories(importance DESC);
CREATE INDEX idx_cognitive_memories_created_at ON public.cognitive_memories(created_at DESC);
CREATE INDEX idx_project_universes_user_id ON public.project_universes(user_id);
CREATE INDEX idx_project_universes_status ON public.project_universes(status);
CREATE INDEX idx_adaptive_tasks_user_id ON public.adaptive_tasks(user_id);
CREATE INDEX idx_adaptive_tasks_project_id ON public.adaptive_tasks(project_id);
CREATE INDEX idx_adaptive_tasks_status ON public.adaptive_tasks(status);
CREATE INDEX idx_adaptive_tasks_priority ON public.adaptive_tasks(priority DESC);
CREATE INDEX idx_adaptive_tasks_due_date ON public.adaptive_tasks(due_date);

CREATE INDEX idx_analytics_tracking_user_id ON public.analytics_tracking(user_id);
CREATE INDEX idx_analytics_tracking_event_type ON public.analytics_tracking(event_type);
CREATE INDEX idx_analytics_tracking_created_at ON public.analytics_tracking(created_at DESC);

CREATE INDEX idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX idx_sessions_session_id ON public.sessions(session_id);
CREATE INDEX idx_sessions_expires_at ON public.sessions(expires_at);

CREATE INDEX idx_messages_session_id ON public.messages(session_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);

CREATE INDEX idx_llm_usage_user_id ON public.llm_usage(user_id);
CREATE INDEX idx_llm_usage_provider ON public.llm_usage(provider);
CREATE INDEX idx_llm_usage_created_at ON public.llm_usage(created_at DESC);

CREATE INDEX idx_agent_actions_user_id ON public.agent_actions(user_id);
CREATE INDEX idx_agent_actions_approved ON public.agent_actions(approved);
CREATE INDEX idx_agent_actions_risk_level ON public.agent_actions(risk_level);
CREATE INDEX idx_agent_actions_created_at ON public.agent_actions(created_at DESC);

-- Add updated_at triggers
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::TEXT, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER trigger_nd_brain_profiles_updated_at
    BEFORE UPDATE ON public.nd_brain_profiles
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER trigger_cognitive_memories_updated_at
    BEFORE UPDATE ON public.cognitive_memories
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER trigger_project_universes_updated_at
    BEFORE UPDATE ON public.project_universes
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER trigger_adaptive_tasks_updated_at
    BEFORE UPDATE ON public.adaptive_tasks
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER trigger_sessions_updated_at
    BEFORE UPDATE ON public.sessions
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER trigger_messages_updated_at
    BEFORE UPDATE ON public.messages
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER trigger_llm_usage_updated_at
    BEFORE UPDATE ON public.llm_usage
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER trigger_agent_actions_updated_at
    BEFORE UPDATE ON public.agent_actions
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
