-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create sequence_status enum
create type sequence_status as enum ('active', 'paused', 'completed', 'flagged');

-- patients table
create table patients (
  id uuid primary key default uuid_generate_v4(),
  first_name text not null,
  last_name text not null,
  email text unique not null,
  phone text,
  consent_email boolean not null default false,
  consent_sms boolean not null default false,
  first_session_date timestamptz not null,
  last_session_date timestamptz not null,
  total_sessions integer not null default 1,
  sequence_status sequence_status not null default 'active',
  sentiment_score text check (sentiment_score in ('positive', 'neutral', 'negative')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- email_templates table
create table email_templates (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  step integer not null check (step between 1 and 5),
  days_after_session integer not null,
  subject_prompt text not null,
  body_prompt text not null,
  created_at timestamptz not null default now()
);

-- emails_sent table
create table emails_sent (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id) on delete cascade,
  template_id uuid not null references email_templates(id) on delete restrict,
  subject text not null,
  body text not null,
  sent_at timestamptz not null default now(),
  opened boolean not null default false,
  clicked boolean not null default false,
  replied boolean not null default false,
  reply_content text
);

-- events table
create table events (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id) on delete cascade,
  type text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- Auto-update updated_at on patients
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger patients_updated_at
  before update on patients
  for each row execute function update_updated_at();

-- Row Level Security
alter table patients enable row level security;
alter table email_templates enable row level security;
alter table emails_sent enable row level security;
alter table events enable row level security;

-- Authenticated users (clinic admins) get full access to all tables
create policy "Admin full access" on patients
  for all to authenticated using (true) with check (true);

create policy "Admin full access" on email_templates
  for all to authenticated using (true) with check (true);

create policy "Admin full access" on emails_sent
  for all to authenticated using (true) with check (true);

create policy "Admin full access" on events
  for all to authenticated using (true) with check (true);
