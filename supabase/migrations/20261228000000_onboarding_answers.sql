-- One row of onboarding answers per person.
create table public.onboarding_answers (
  -- Deleting an account also deletes its answers.
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  answers jsonb not null check (
    jsonb_typeof(answers) = 'object' and length(answers::text) < 20000
  ),
  updated_at timestamptz not null default now()
);

-- Signed-in people can only see and change their own row. Guests have no access.
alter table public.onboarding_answers enable row level security;

create policy "People manage their own answers"
  on public.onboarding_answers
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.onboarding_answers from anon, authenticated;
grant select, insert, update, delete on public.onboarding_answers to authenticated;
