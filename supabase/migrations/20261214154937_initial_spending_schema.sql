create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) > 0),
  created_at timestamptz not null default now(),
  constraint categories_id_user_id_key unique (id, user_id)
);

create unique index categories_user_name_key
  on public.categories (user_id, lower(name));

create table public.import_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source text not null check (source in ('csv', 'monzo')),
  source_file text,
  status text not null default 'categorising'
    check (status in ('categorising', 'completed')),
  column_mapping jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint import_batches_source_file_check
    check (source <> 'csv' or (source_file is not null and char_length(btrim(source_file)) > 0)),
  constraint import_batches_completion_check
    check ((status = 'categorising' and completed_at is null)
      or (status = 'completed' and completed_at is not null)),
  constraint import_batches_id_user_id_source_key unique (id, user_id, source)
);

create index import_batches_user_status_created_at_idx
  on public.import_batches (user_id, status, created_at desc);

create unique index import_batches_one_categorising_per_user_key
  on public.import_batches (user_id)
  where status = 'categorising';

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  transaction_date date not null,
  description text not null check (char_length(btrim(description)) > 0),
  merchant_name text,
  amount_pence bigint not null,
  category_id uuid,
  source text not null check (source in ('csv', 'manual', 'monzo')),
  external_transaction_id text,
  import_batch_id uuid,
  source_row_number integer check (source_row_number > 0),
  account_identifier text,
  notes text,
  created_at timestamptz not null default now(),
  constraint transactions_category_user_fkey
    foreign key (category_id, user_id)
    references public.categories (id, user_id),
  constraint transactions_import_batch_user_source_fkey
    foreign key (import_batch_id, user_id, source)
    references public.import_batches (id, user_id, source)
    on delete cascade,
  constraint transactions_source_row_batch_check
    check (source_row_number is null or import_batch_id is not null),
  constraint transactions_import_batch_row_key
    unique (import_batch_id, source_row_number)
);

create index transactions_user_date_idx
  on public.transactions (user_id, transaction_date desc);

create index transactions_user_category_date_idx
  on public.transactions (user_id, category_id, transaction_date desc);

create table public.household_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  spending_period_start_day smallint not null default 25
    check (spending_period_start_day between 1 and 31),
  spending_period_end_day smallint not null default 24
    check (spending_period_end_day between 1 and 31),
  updated_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.import_batches enable row level security;
alter table public.transactions enable row level security;
alter table public.household_settings enable row level security;

create policy "Users can access their own categories"
  on public.categories
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can access their own import batches"
  on public.import_batches
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can access their own transactions"
  on public.transactions
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can access their own household settings"
  on public.household_settings
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;

revoke all privileges on table
  public.categories,
  public.import_batches,
  public.transactions,
  public.household_settings
from public, anon;

grant select, insert, update on table
  public.categories,
  public.import_batches,
  public.household_settings
to authenticated;

grant select, insert, update, delete on table public.transactions to authenticated;
