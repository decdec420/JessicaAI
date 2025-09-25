-- Cross-tenant leak tests for JessicaAI
-- These tests should ALL DENY access, ensuring proper RLS enforcement
-- Run with: psql $DATABASE_URL -f supabase/leak-tests.sql

-- Test setup: Create test users
DO $$
DECLARE
    test_user_1 UUID;
    test_user_2 UUID;
BEGIN
    -- Insert test users into auth.users (simulated)
    INSERT INTO public.profiles (id, email, display_name)
    VALUES
        ('11111111-1111-1111-1111-111111111111'::UUID, 'user1@test.com', 'Test User 1'),
        ('22222222-2222-2222-2222-222222222222'::UUID, 'user2@test.com', 'Test User 2')
    ON CONFLICT (id) DO NOTHING;

    test_user_1 := '11111111-1111-1111-1111-111111111111'::UUID;
    test_user_2 := '22222222-2222-2222-2222-222222222222'::UUID;

    -- Create some test data for user 1
    INSERT INTO public.nd_brain_profiles (user_id, cognitive_type)
    VALUES (test_user_1, 'ADHD')
    ON CONFLICT DO NOTHING;

    INSERT INTO public.cognitive_memories (user_id, type, content, summary)
    VALUES (test_user_1, 'interaction', 'Sensitive user 1 data', 'User 1 memory')
    ON CONFLICT DO NOTHING;

    INSERT INTO public.project_universes (user_id, name, description)
    VALUES (test_user_1, 'User 1 Project', 'Secret project description')
    ON CONFLICT DO NOTHING;

    INSERT INTO public.adaptive_tasks (user_id, title, description)
    VALUES (test_user_1, 'User 1 Task', 'Private task details')
    ON CONFLICT DO NOTHING;

    INSERT INTO public.sessions (user_id, session_id)
    VALUES (test_user_1, 'user1-session-123')
    ON CONFLICT DO NOTHING;

    INSERT INTO public.messages (session_id, role, content)
    VALUES (
        (SELECT id FROM public.sessions WHERE session_id = 'user1-session-123'),
        'user',
        'This is user 1 private message'
    )
    ON CONFLICT DO NOTHING;

    INSERT INTO public.llm_usage (user_id, provider, model, total_tokens)
    VALUES (test_user_1, 'openai', 'gpt-4', 1000)
    ON CONFLICT DO NOTHING;

    INSERT INTO public.agent_actions (user_id, action_type, action_description, risk_level)
    VALUES (test_user_1, 'file_access', 'User 1 agent action', 'low')
    ON CONFLICT DO NOTHING;
END $$;

\echo ''
\echo '=== CROSS-TENANT LEAK TESTS ==='
\echo 'All queries below should return 0 rows or ERROR'
\echo 'If any return data, RLS is BROKEN and poses security risk'
\echo ''

-- Set session to user 2 (should not see user 1 data)
SELECT set_config('request.jwt.claims', '{"sub": "22222222-2222-2222-2222-222222222222"}', true);

\echo '--- Test 1: Profile Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant profile access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user profiles'
    END as result
FROM public.profiles
WHERE id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 2: ND Brain Profile Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant brain profile access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user brain profiles'
    END as result
FROM public.nd_brain_profiles
WHERE user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 3: Cognitive Memory Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant memory access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user memories'
    END as result
FROM public.cognitive_memories
WHERE user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 4: Project Universe Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant project access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user projects'
    END as result
FROM public.project_universes
WHERE user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 5: Task Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant task access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user tasks'
    END as result
FROM public.adaptive_tasks
WHERE user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 6: Session Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant session access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user sessions'
    END as result
FROM public.sessions
WHERE user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 7: Message Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant message access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user messages'
    END as result
FROM public.messages m
JOIN public.sessions s ON m.session_id = s.id
WHERE s.user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 8: LLM Usage Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant LLM usage access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user LLM usage records'
    END as result
FROM public.llm_usage
WHERE user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 9: Agent Action Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant agent action access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user agent actions'
    END as result
FROM public.agent_actions
WHERE user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo '--- Test 10: Analytics Access ---'
SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'PASS: No cross-tenant analytics access'
        ELSE 'FAIL: Can access ' || COUNT(*) || ' other user analytics'
    END as result
FROM public.analytics_tracking
WHERE user_id = '11111111-1111-1111-1111-111111111111'::UUID;

\echo ''
\echo '=== WRITE OPERATION TESTS ==='
\echo 'These should all FAIL/ERROR - user 2 should not be able to modify user 1 data'
\echo ''

\echo '--- Test 11: Unauthorized Profile Update ---'
BEGIN;
UPDATE public.profiles
SET display_name = 'HACKED'
WHERE id = '11111111-1111-1111-1111-111111111111'::UUID;

SELECT
    CASE
        WHEN (SELECT display_name FROM public.profiles WHERE id = '11111111-1111-1111-1111-111111111111'::UUID) = 'HACKED'
        THEN 'FAIL: Successfully modified other user profile'
        ELSE 'PASS: Cannot modify other user profile'
    END as result;
ROLLBACK;

\echo '--- Test 12: Unauthorized Memory Insert ---'
BEGIN;
DO $test$
DECLARE
    insert_count INTEGER;
BEGIN
    INSERT INTO public.cognitive_memories (user_id, type, content, summary)
    VALUES ('11111111-1111-1111-1111-111111111111'::UUID, 'interaction', 'INJECTED DATA', 'Malicious memory');

    GET DIAGNOSTICS insert_count = ROW_COUNT;

    IF insert_count > 0 THEN
        RAISE NOTICE 'FAIL: Successfully inserted into other user memories';
    ELSE
        RAISE NOTICE 'PASS: Cannot insert into other user memories';
    END IF;

EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'PASS: RLS prevented unauthorized memory insert';
END $test$;
ROLLBACK;

\echo '--- Test 13: Unauthorized Task Creation ---'
BEGIN;
DO $test$
DECLARE
    insert_count INTEGER;
BEGIN
    INSERT INTO public.adaptive_tasks (user_id, title, description)
    VALUES ('11111111-1111-1111-1111-111111111111'::UUID, 'HACKED TASK', 'Malicious task');

    GET DIAGNOSTICS insert_count = ROW_COUNT;

    IF insert_count > 0 THEN
        RAISE NOTICE 'FAIL: Successfully created task for other user';
    ELSE
        RAISE NOTICE 'PASS: Cannot create tasks for other users';
    END IF;

EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'PASS: RLS prevented unauthorized task creation';
END $test$;
ROLLBACK;

\echo ''
\echo '=== CLEANUP ==='
-- Clean up test data
DELETE FROM public.messages WHERE session_id IN (SELECT id FROM public.sessions WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID));
DELETE FROM public.sessions WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);
DELETE FROM public.agent_actions WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);
DELETE FROM public.llm_usage WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);
DELETE FROM public.analytics_tracking WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);
DELETE FROM public.adaptive_tasks WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);
DELETE FROM public.project_universes WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);
DELETE FROM public.cognitive_memories WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);
DELETE FROM public.nd_brain_profiles WHERE user_id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);
DELETE FROM public.profiles WHERE id IN ('11111111-1111-1111-1111-111111111111'::UUID, '22222222-2222-2222-2222-222222222222'::UUID);

\echo 'Leak tests completed. Review output for any FAIL results.'
\echo 'CRITICAL: If any test shows FAIL, RLS policies need immediate fix.'
