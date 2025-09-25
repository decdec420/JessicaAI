-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nd_brain_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cognitive_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_universes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adaptive_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.llm_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_actions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- ND Brain Profiles policies
CREATE POLICY "Users can manage own brain profile"
    ON public.nd_brain_profiles FOR ALL
    USING (auth.uid() = user_id);

-- Cognitive Memories policies
CREATE POLICY "Users can manage own memories"
    ON public.cognitive_memories FOR ALL
    USING (auth.uid() = user_id);

-- Project Universes policies
CREATE POLICY "Users can manage own projects"
    ON public.project_universes FOR ALL
    USING (auth.uid() = user_id);

-- Adaptive Tasks policies
CREATE POLICY "Users can manage own tasks"
    ON public.adaptive_tasks FOR ALL
    USING (auth.uid() = user_id);

-- Analytics Tracking policies
CREATE POLICY "Users can manage own analytics"
    ON public.analytics_tracking FOR ALL
    USING (auth.uid() = user_id);

-- Sessions policies
CREATE POLICY "Users can manage own sessions"
    ON public.sessions FOR ALL
    USING (auth.uid() = user_id);

-- Messages policies (access through session ownership)
CREATE POLICY "Users can view own messages"
    ON public.messages FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.sessions
        WHERE sessions.id = messages.session_id
        AND sessions.user_id = auth.uid()
    ));

CREATE POLICY "Users can insert own messages"
    ON public.messages FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.sessions
        WHERE sessions.id = messages.session_id
        AND sessions.user_id = auth.uid()
    ));

CREATE POLICY "Users can update own messages"
    ON public.messages FOR UPDATE
    USING (EXISTS (
        SELECT 1 FROM public.sessions
        WHERE sessions.id = messages.session_id
        AND sessions.user_id = auth.uid()
    ));

CREATE POLICY "Users can delete own messages"
    ON public.messages FOR DELETE
    USING (EXISTS (
        SELECT 1 FROM public.sessions
        WHERE sessions.id = messages.session_id
        AND sessions.user_id = auth.uid()
    ));

-- LLM Usage policies
CREATE POLICY "Users can manage own LLM usage"
    ON public.llm_usage FOR ALL
    USING (auth.uid() = user_id);

-- Agent Actions policies
CREATE POLICY "Users can manage own agent actions"
    ON public.agent_actions FOR ALL
    USING (auth.uid() = user_id);

-- Service role can access all data (for admin/system operations)
CREATE POLICY "Service role can access all profiles"
    ON public.profiles FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all brain profiles"
    ON public.nd_brain_profiles FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all memories"
    ON public.cognitive_memories FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all projects"
    ON public.project_universes FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all tasks"
    ON public.adaptive_tasks FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all analytics"
    ON public.analytics_tracking FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all sessions"
    ON public.sessions FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all messages"
    ON public.messages FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all LLM usage"
    ON public.llm_usage FOR ALL
    USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role can access all agent actions"
    ON public.agent_actions FOR ALL
    USING (current_setting('role') = 'service_role');
