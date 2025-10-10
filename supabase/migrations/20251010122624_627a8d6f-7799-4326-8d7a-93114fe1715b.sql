-- Create app_role enum
create type public.app_role as enum ('admin', 'manager', 'employee');

-- Create profiles table
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  first_name text,
  last_name text,
  phone text,
  avatar_url text,
  created_at timestamp with time zone default now() not null
);

alter table public.profiles enable row level security;

create policy "Users can view all profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = user_id);

-- Create user_roles table with security definer function
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create policy "Users can view own roles"
  on public.user_roles for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins can manage all roles"
  on public.user_roles for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Create teams table
create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  manager_id uuid references auth.users(id),
  created_at timestamp with time zone default now() not null
);

alter table public.teams enable row level security;

create policy "All authenticated users can view teams"
  on public.teams for select
  to authenticated
  using (true);

create policy "Admins and managers can manage teams"
  on public.teams for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin') or 
    public.has_role(auth.uid(), 'manager')
  );

-- Create team_members table
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  joined_at timestamp with time zone default now() not null,
  unique (team_id, user_id)
);

alter table public.team_members enable row level security;

create policy "All authenticated users can view team members"
  on public.team_members for select
  to authenticated
  using (true);

create policy "Admins and managers can manage team members"
  on public.team_members for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin') or 
    public.has_role(auth.uid(), 'manager')
  );

-- Create clock_records table
create table public.clock_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  clock_in timestamp with time zone not null default now(),
  clock_out timestamp with time zone,
  location text,
  notes text,
  created_at timestamp with time zone default now() not null
);

alter table public.clock_records enable row level security;

create policy "Users can view own clock records"
  on public.clock_records for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create own clock records"
  on public.clock_records for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own clock records"
  on public.clock_records for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins and managers can view all clock records"
  on public.clock_records for select
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin') or 
    public.has_role(auth.uid(), 'manager')
  );

-- Create schedules table
create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  shift_date date not null,
  shift_start time not null,
  shift_end time not null,
  shift_type text,
  notes text,
  created_at timestamp with time zone default now() not null
);

alter table public.schedules enable row level security;

create policy "Users can view own schedules"
  on public.schedules for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins and managers can manage all schedules"
  on public.schedules for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin') or 
    public.has_role(auth.uid(), 'manager')
  );

-- Create performance_reviews table
create table public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  reviewer_id uuid references auth.users(id) not null,
  rating int check (rating >= 1 and rating <= 5),
  feedback text,
  review_date timestamp with time zone default now() not null,
  created_at timestamp with time zone default now() not null
);

alter table public.performance_reviews enable row level security;

create policy "Users can view own reviews"
  on public.performance_reviews for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins and managers can manage reviews"
  on public.performance_reviews for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin') or 
    public.has_role(auth.uid(), 'manager')
  );

-- Create leave_requests table
create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  start_date date not null,
  end_date date not null,
  leave_type text not null,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reason text,
  created_at timestamp with time zone default now() not null
);

alter table public.leave_requests enable row level security;

create policy "Users can view own leave requests"
  on public.leave_requests for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create own leave requests"
  on public.leave_requests for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Admins and managers can view and manage all leave requests"
  on public.leave_requests for all
  to authenticated
  using (
    public.has_role(auth.uid(), 'admin') or 
    public.has_role(auth.uid(), 'manager')
  );

-- Create trigger function for new user profiles
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, first_name, last_name)
  values (
    new.id,
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'last_name'
  );
  
  -- Assign default employee role
  insert into public.user_roles (user_id, role)
  values (new.id, 'employee');
  
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();