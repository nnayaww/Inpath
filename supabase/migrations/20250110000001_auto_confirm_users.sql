-- Create function to auto-confirm users created by admins
-- This function will be called after user creation to skip email confirmation

create or replace function public.auto_confirm_user(user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Update the auth.users table to confirm the email
  update auth.users 
  set email_confirmed_at = now()
  where id = user_id and email_confirmed_at is null;
end;
$$;

-- Grant execute permission to authenticated users (admins will use this)
grant execute on function public.auto_confirm_user(uuid) to authenticated;
