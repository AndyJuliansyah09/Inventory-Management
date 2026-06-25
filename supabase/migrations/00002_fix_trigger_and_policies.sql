-- =============================================
-- FIX: Run this in Supabase SQL Editor
-- =============================================

-- 1. Fix the handle_new_user trigger function (handles NULL metadata)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_full_name TEXT;
  v_role user_role;
BEGIN
  -- Safely extract full_name from metadata
  IF NEW.raw_user_meta_data IS NOT NULL AND NEW.raw_user_meta_data->>'full_name' IS NOT NULL AND NEW.raw_user_meta_data->>'full_name' != '' THEN
    v_full_name := NEW.raw_user_meta_data->>'full_name';
  ELSE
    v_full_name := COALESCE(split_part(NEW.email, '@', 1), 'Unknown');
  END IF;

  -- Safely extract role from metadata
  IF NEW.raw_user_meta_data IS NOT NULL AND NEW.raw_user_meta_data->>'role' IS NOT NULL AND NEW.raw_user_meta_data->>'role' != '' THEN
    BEGIN
      v_role := (NEW.raw_user_meta_data->>'role')::user_role;
    EXCEPTION WHEN OTHERS THEN
      v_role := 'owner';
    END;
  ELSE
    -- First user becomes owner automatically
    IF NOT EXISTS (SELECT 1 FROM profiles LIMIT 1) THEN
      v_role := 'owner';
    ELSE
      v_role := 'staff';
    END IF;
  END IF;

  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (NEW.id, v_full_name, NEW.email, v_role);

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE LOG 'handle_new_user error: %', SQLERRM;
  RAISE;
END;
$$;

-- 2. Add INSERT policy so trigger can create profiles
DROP POLICY IF EXISTS "Service can insert profiles" ON profiles;
CREATE POLICY "Service can insert profiles"
  ON profiles FOR INSERT
  WITH CHECK (true);

-- 3. Clean up any orphaned/broken profiles (if any)
DELETE FROM profiles WHERE id NOT IN (SELECT id FROM auth.users);
