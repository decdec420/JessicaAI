-- Sample data for development/testing

-- Insert test profiles (these would normally be created via auth.users)
INSERT INTO public.profiles (id, email, display_name, onboarding_completed)
VALUES 
    ('550e8400-e29b-41d4-a716-446655440001', 'test@example.com', 'Test User', true),
    ('550e8400-e29b-41d4-a716-446655440002', 'demo@example.com', 'Demo User', true)
ON CONFLICT (id) DO NOTHING;

-- Sample ND Brain Profiles
INSERT INTO public.nd_brain_profiles (user_id, cognitive_type, energy_patterns, focus_preferences, communication_style)
VALUES 
    (
        '550e8400-e29b-41d4-a716-446655440001', 
        'ADHD-Combined',
        '[
            {"time": "morning", "level": "high", "duration": 120},
            {"time": "afternoon", "level": "medium", "duration": 90},
            {"time": "evening", "level": "low", "duration": 180}
        ]'::jsonb,
        '{
            "deep_work_duration": 45,
            "break_frequency": 15,
            "preferred_environment": "quiet",
            "background_noise": "white_noise"
        }'::jsonb,
        '{
            "directness": 8,
            "detail_level": 6,
            "emotional_context": true,
            "visual_aids": true
        }'::jsonb
    )
ON CONFLICT (user_id) DO NOTHING;

-- Sample Projects
INSERT INTO public.project_universes (user_id, name, description, status, progress, health_score, stage)
VALUES 
    (
        '550e8400-e29b-41d4-a716-446655440001',
        'Personal Website Redesign',
        'Redesign my portfolio website with better UX and accessibility',
        'active',
        35.5,
        78.0,
        'development'
    ),
    (
        '550e8400-e29b-41d4-a716-446655440001',
        'Learn TypeScript',
        'Master TypeScript for better development practices',
        'active',
        62.0,
        85.5,
        'implementation'
    )
ON CONFLICT DO NOTHING;

-- Sample Tasks
INSERT INTO public.adaptive_tasks (user_id, project_id, title, description, status, priority, energy_required, cognitive_load, estimated_duration)
SELECT 
    '550e8400-e29b-41d4-a716-446655440001',
    p.id,
    'Set up TypeScript project',
    'Initialize a new TypeScript project with proper tooling',
    'completed',
    4,
    'medium',
    3,
    60
FROM public.project_universes p 
WHERE p.name = 'Learn TypeScript' AND p.user_id = '550e8400-e29b-41d4-a716-446655440001';

-- Sample Cognitive Memories
INSERT INTO public.cognitive_memories (user_id, type, content, summary, importance, tags)
VALUES 
    (
        '550e8400-e29b-41d4-a716-446655440001',
        'preference',
        'User mentioned they work best in the morning when their energy is highest and distractions are minimal.',
        'Prefers morning work sessions for deep focus',
        0.8,
        ARRAY['energy', 'focus', 'timing', 'productivity']
    ),
    (
        '550e8400-e29b-41d4-a716-446655440001',
        'struggle',
        'User expressed frustration with task switching and mentioned it takes 20+ minutes to get back into flow state.',
        'Difficulty with task switching, needs longer focus blocks',
        0.9,
        ARRAY['focus', 'task-switching', 'flow-state', 'productivity']
    )
ON CONFLICT DO NOTHING;