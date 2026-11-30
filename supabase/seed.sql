-- PrepSquad seed data for development
-- Run AFTER the initial migration, in a dev Supabase project only.
-- Creates 5 test users with sample data.

-- =========================================
-- Step 1: Create auth users (via service role)
-- =========================================
-- Note: Run this in the Supabase SQL editor with service role access,
-- OR use the Supabase CLI: supabase db seed

-- We'll insert directly into auth.users (requires service role or CLI)

DO $$
DECLARE
  alice_id  uuid := '11111111-1111-1111-1111-111111111111';
  bob_id    uuid := '22222222-2222-2222-2222-222222222222';
  carol_id  uuid := '33333333-3333-3333-3333-333333333333';
  dave_id   uuid := '44444444-4444-4444-4444-444444444444';
  eve_id    uuid := '55555555-5555-5555-5555-555555555555';
BEGIN

-- =========================================
-- Profiles (auto-created by trigger, but we update them here)
-- =========================================

-- For seeding, insert profiles directly (bypassing trigger)
INSERT INTO profiles (id, display_name, role, avatar_color) VALUES
  (alice_id, 'Alice Chen',    'admin',  '#FF385C'),
  (bob_id,   'Bob Zhang',     'member', '#00A699'),
  (carol_id, 'Carol Kim',     'member', '#FC642D'),
  (dave_id,  'Dave Patel',    'member', '#7B61FF'),
  (eve_id,   'Eve Nguyen',    'member', '#0070F3')
ON CONFLICT (id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  role         = EXCLUDED.role,
  avatar_color = EXCLUDED.avatar_color;

-- =========================================
-- LeetCode entries
-- =========================================

INSERT INTO leetcode_entries (user_id, problem_name, difficulty, topics, solved_date, outcome, time_minutes) VALUES
  -- Alice: heavy LC grinder
  (alice_id, 'Two Sum',                        'easy',   ARRAY['array','hash-table'],           NOW() - INTERVAL '1 day',    'solved_clean',      12),
  (alice_id, 'Longest Substring Without Repeating', 'medium', ARRAY['sliding-window','string'], NOW() - INTERVAL '2 days',   'solved_clean',      25),
  (alice_id, 'Median of Two Sorted Arrays',    'hard',   ARRAY['binary-search','array'],        NOW() - INTERVAL '3 days',   'solved_with_hints', 45),
  (alice_id, 'Valid Parentheses',              'easy',   ARRAY['stack','string'],               NOW() - INTERVAL '4 days',   'solved_clean',      8),
  (alice_id, 'Merge Two Sorted Lists',         'easy',   ARRAY['linked-list'],                  NOW() - INTERVAL '5 days',   'solved_clean',      10),
  (alice_id, 'Maximum Subarray',               'medium', ARRAY['dynamic-programming','array'],  NOW() - INTERVAL '6 days',   'solved_clean',      18),
  (alice_id, 'Jump Game',                      'medium', ARRAY['dynamic-programming','greedy'], NOW() - INTERVAL '7 days',   'solved_clean',      20),
  (alice_id, 'Coin Change',                    'medium', ARRAY['dynamic-programming'],          NOW() - INTERVAL '8 days',   'solved_with_hints', 30),
  (alice_id, 'Word Break',                     'medium', ARRAY['dynamic-programming','string'], NOW() - INTERVAL '9 days',   'solved_clean',      28),
  (alice_id, 'LRU Cache',                      'medium', ARRAY['hash-table','linked-list'],     NOW() - INTERVAL '10 days',  'solved_with_hints', 40),
  -- Bob
  (bob_id,   'Binary Search',                  'easy',   ARRAY['binary-search','array'],        NOW() - INTERVAL '1 day',    'solved_clean',      7),
  (bob_id,   'Best Time to Buy and Sell Stock','easy',   ARRAY['array','dynamic-programming'],  NOW() - INTERVAL '3 days',   'solved_clean',      10),
  (bob_id,   'Number of Islands',              'medium', ARRAY['bfs','dfs','graph'],            NOW() - INTERVAL '5 days',   'solved_with_hints', 35),
  (bob_id,   'Course Schedule',                'medium', ARRAY['graph','topological-sort'],     NOW() - INTERVAL '7 days',   'solved_clean',      30),
  -- Carol
  (carol_id, 'Climbing Stairs',                'easy',   ARRAY['dynamic-programming'],          NOW() - INTERVAL '2 days',   'solved_clean',      8),
  (carol_id, 'House Robber',                   'medium', ARRAY['dynamic-programming'],          NOW() - INTERVAL '4 days',   'solved_clean',      15),
  (carol_id, 'Decode Ways',                    'medium', ARRAY['dynamic-programming','string'], NOW() - INTERVAL '6 days',   'failed',            45),
  (carol_id, 'Unique Paths',                   'medium', ARRAY['dynamic-programming','math'],   NOW() - INTERVAL '8 days',   'solved_with_hints', 20),
  -- Dave
  (dave_id,  'Reverse Linked List',            'easy',   ARRAY['linked-list'],                  NOW() - INTERVAL '1 day',    'solved_clean',      6),
  (dave_id,  'Palindrome Linked List',         'easy',   ARRAY['linked-list','two-pointers'],   NOW() - INTERVAL '2 days',   'solved_clean',      12),
  (dave_id,  'Reorder List',                   'medium', ARRAY['linked-list','two-pointers'],   NOW() - INTERVAL '3 days',   'solved_with_hints', 30),
  -- Eve
  (eve_id,   'Flood Fill',                     'easy',   ARRAY['bfs','dfs','matrix'],           NOW() - INTERVAL '1 day',    'solved_clean',      10),
  (eve_id,   '01 Matrix',                      'medium', ARRAY['bfs','dynamic-programming'],    NOW() - INTERVAL '3 days',   'solved_clean',      22);

-- =========================================
-- Applications
-- =========================================

INSERT INTO applications (user_id, company, role, status, applied_date, location, referral, notes) VALUES
  (alice_id, 'Google',    'SWE Intern',          'onsite',   NOW() - INTERVAL '20 days', 'Mountain View, CA', true,  'Referred by mentor. Phone passed.'),
  (alice_id, 'Meta',      'SWE Intern',          'phone',    NOW() - INTERVAL '15 days', 'Menlo Park, CA',    false, 'OA done, waiting on phone call.'),
  (alice_id, 'Stripe',    'SWE Intern',          'applied',  NOW() - INTERVAL '10 days', 'Remote',            false, NULL),
  (alice_id, 'Airbnb',    'SWE Intern',          'offer',    NOW() - INTERVAL '30 days', 'San Francisco, CA', true,  'Offer received! Deciding.'),
  (bob_id,   'Amazon',    'SDE Intern',          'applied',  NOW() - INTERVAL '5 days',  'Seattle, WA',       false, NULL),
  (bob_id,   'Microsoft', 'SWE Intern',          'oa',       NOW() - INTERVAL '12 days', 'Redmond, WA',       false, 'OA in progress.'),
  (bob_id,   'Apple',     'Software Eng Intern', 'phone',    NOW() - INTERVAL '18 days', 'Cupertino, CA',     true,  'Recruiter call went well.'),
  (carol_id, 'Netflix',   'SWE Intern',          'wishlist', NULL,                       'Los Gatos, CA',     false, 'Dream company, researching timeline.'),
  (carol_id, 'Uber',      'SWE Intern',          'applied',  NOW() - INTERVAL '8 days',  'San Francisco, CA', false, NULL),
  (carol_id, 'Lyft',      'SWE Intern',          'rejected', NOW() - INTERVAL '25 days', 'San Francisco, CA', false, 'No feedback given.'),
  (dave_id,  'Palantir',  'SWE Intern',          'applied',  NOW() - INTERVAL '3 days',  'New York, NY',      false, NULL),
  (dave_id,  'Roblox',    'SWE Intern',          'oa',       NOW() - INTERVAL '7 days',  'San Mateo, CA',     false, 'OA deadline tomorrow.'),
  (eve_id,   'Figma',     'SWE Intern',          'phone',    NOW() - INTERVAL '10 days', 'San Francisco, CA', true,  'First round done.'),
  (eve_id,   'Notion',    'SWE Intern',          'applied',  NOW() - INTERVAL '4 days',  'San Francisco, CA', false, NULL);

-- =========================================
-- Prep sessions
-- =========================================

INSERT INTO prep_sessions (user_id, type, title, session_date, duration_minutes, notes) VALUES
  (alice_id, 'mock_interview', 'Mock interview with Bob — arrays',       NOW() - INTERVAL '2 days',  60,  'Struggled with edge cases on sliding window.'),
  (alice_id, 'system_design',  'Design Twitter',                         NOW() - INTERVAL '5 days',  90,  'Covered feed generation and storage.'),
  (alice_id, 'behavioral',     'STAR stories for leadership questions',  NOW() - INTERVAL '8 days',  45,  NULL),
  (bob_id,   'mock_interview', 'Mock interview with Alice — graphs',     NOW() - INTERVAL '2 days',  60,  'Got BFS vs DFS usage wrong once.'),
  (bob_id,   'resume',         'Resume review with career center',       NOW() - INTERVAL '14 days', 30,  'Added quantified impact to bullet points.'),
  (carol_id, 'behavioral',     'Practice behavioral questions',          NOW() - INTERVAL '1 day',   40,  NULL),
  (carol_id, 'networking',     'Coffee chat with Google engineer',       NOW() - INTERVAL '7 days',  30,  'Got tips on the interview process.'),
  (dave_id,  'system_design',  'Design URL shortener',                   NOW() - INTERVAL '3 days',  75,  'Need to revisit consistent hashing.'),
  (dave_id,  'mock_interview', 'Mock with peer — DP problems',          NOW() - INTERVAL '6 days',  60,  NULL),
  (eve_id,   'behavioral',     'Practice Amazon leadership principles',  NOW() - INTERVAL '1 day',   30,  NULL),
  (eve_id,   'resume',         'Updated resume with new project',        NOW() - INTERVAL '5 days',  20,  NULL);

-- =========================================
-- Weekly goals
-- =========================================

INSERT INTO weekly_goals (user_id, week_start, target_problems, target_applications, target_prep_sessions) VALUES
  (alice_id, DATE_TRUNC('week', NOW())::date, 10, 3, 2),
  (bob_id,   DATE_TRUNC('week', NOW())::date, 7,  2, 2),
  (carol_id, DATE_TRUNC('week', NOW())::date, 5,  3, 2),
  (dave_id,  DATE_TRUNC('week', NOW())::date, 6,  2, 1),
  (eve_id,   DATE_TRUNC('week', NOW())::date, 5,  2, 2)
ON CONFLICT (user_id, week_start) DO NOTHING;

END $$;
