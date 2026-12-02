create table if not exists public.ai_demo_budget (
  scope text primary key default 'project' check (scope = 'project'),
  budget_cents integer not null default 3000 check (budget_cents between 0 and 3000),
  reserved_cents integer not null default 0 check (reserved_cents >= 0),
  updated_at timestamptz not null default now(),
  check (reserved_cents <= budget_cents)
);

insert into public.ai_demo_budget (scope, budget_cents, reserved_cents)
values ('project', 3000, 0)
on conflict (scope) do nothing;

alter table public.ai_demo_budget enable row level security;
revoke all on public.ai_demo_budget from public, anon, authenticated;
grant select, update on public.ai_demo_budget to service_role;

create or replace function public.ai_demo_budget_status()
returns jsonb
language sql
security definer
set search_path = pg_catalog, public
as $$
  select jsonb_build_object(
    'budget_cents', budget_cents,
    'remaining_cents', budget_cents - reserved_cents
  )
  from public.ai_demo_budget
  where scope = 'project';
$$;

create or replace function public.reserve_ai_demo_generation(requested_cost_cents integer)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  budget_row public.ai_demo_budget%rowtype;
begin
  if requested_cost_cents is null or requested_cost_cents <= 0 or requested_cost_cents > 3000 then
    raise exception 'requested cost must be between 1 and 3000 cents';
  end if;

  update public.ai_demo_budget
  set reserved_cents = reserved_cents + requested_cost_cents,
      updated_at = now()
  where scope = 'project'
    and reserved_cents + requested_cost_cents <= budget_cents
  returning * into budget_row;

  if not found then
    select * into budget_row
    from public.ai_demo_budget
    where scope = 'project';

    return jsonb_build_object(
      'allowed', false,
      'budget_cents', budget_row.budget_cents,
      'remaining_cents', budget_row.budget_cents - budget_row.reserved_cents
    );
  end if;

  return jsonb_build_object(
    'allowed', true,
    'budget_cents', budget_row.budget_cents,
    'remaining_cents', budget_row.budget_cents - budget_row.reserved_cents
  );
end;
$$;

revoke all on function public.ai_demo_budget_status() from public, anon, authenticated;
revoke all on function public.reserve_ai_demo_generation(integer) from public, anon, authenticated;
grant execute on function public.ai_demo_budget_status() to service_role;
grant execute on function public.reserve_ai_demo_generation(integer) to service_role;
