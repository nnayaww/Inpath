-- Add missing RLS policies for admin operations

-- Allow admins to insert profiles
create policy "Admins can insert profiles"
  on public.profiles for insert
  to authenticated
  with check (public.has_role(auth.uid(), 'admin'));

-- Allow admins to update any profile
create policy "Admins can update any profile"
  on public.profiles for update
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Allow admins to insert user roles
create policy "Admins can insert user roles"
  on public.user_roles for insert
  to authenticated
  with check (public.has_role(auth.uid(), 'admin'));

-- Allow admins to update any user role
create policy "Admins can update any user role"
  on public.user_roles for update
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Allow admins to delete user roles
create policy "Admins can delete user roles"
  on public.user_roles for delete
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));