-- ============ SEED CREDENTIAL ============
-- Run this block in the Supabase SQL Editor to bypass API rate limits and create a credential directly.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  new_user_id UUID := '00000000-0000-0000-0000-000000000000';
  client_user_id UUID := '11111111-1111-1111-1111-111111111111';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@skillswap.app') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', new_user_id, 'authenticated', 'authenticated', 'admin@skillswap.app', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"name":"Admin Tester"}', now(), now(), '', '', '', ''
    );
    
    INSERT INTO auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (new_user_id, new_user_id, new_user_id, format('{"sub":"%s","email":"%s"}', new_user_id::text, 'admin@skillswap.app')::jsonb, 'email', now(), now(), now());

    INSERT INTO public.users (id, name, email, tokens)
    VALUES (new_user_id, 'Admin Tester', 'admin@skillswap.app', 50);
  END IF;

  -- Create a second user to be the task creator so Admin can see them
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'client@skillswap.app') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', client_user_id, 'authenticated', 'authenticated', 'client@skillswap.app', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"name":"Client User"}', now(), now(), '', '', '', ''
    );
    
    INSERT INTO auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (client_user_id, client_user_id, client_user_id, format('{"sub":"%s","email":"%s"}', client_user_id::text, 'client@skillswap.app')::jsonb, 'email', now(), now(), now());

    INSERT INTO public.users (id, name, email, tokens)
    VALUES (client_user_id, 'Client User', 'client@skillswap.app', 1000);
  END IF;

  -- Delete existing tasks from this client to avoid duplicates if run multiple times
  DELETE FROM public.tasks WHERE creator_id = client_user_id;

  -- Insert dummy tasks
  INSERT INTO public.tasks (title, description, reward_tokens, status, creator_id, tags) VALUES 
    ('Design a Minimalist Logo', 'Need a sleek, cinematic logo for a new sci-fi project.', 150, 'open', client_user_id, '{"DESIGN", "GRAPHICS"}'),
    ('Optimize React Three Fiber Scene', 'Current scene drops frames. Needs optimization for low-end devices.', 300, 'open', client_user_id, '{"WEBGL", "REACT"}'),
    ('Write Smart Contract for Token', 'Looking for an experienced dev to write a standard ERC20 contract.', 500, 'open', client_user_id, '{"CRYPTO", "SOLIDITY"}'),
    ('Translate Documentation to Spanish', 'I have a 10-page doc that needs professional translation.', 80, 'open', client_user_id, '{"TRANSLATION"}'),
    ('Review My Portfolio', 'Just looking for honest feedback on my creative portfolio UI/UX.', 50, 'open', client_user_id, '{"UX", "REVIEW"}');

END $$;
