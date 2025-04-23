create table public.chat_sessions (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id integer null,
  pdf_id text null,
  messages jsonb null,
  model jsonb null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint chat_sessions_pkey primary key (id),
  constraint unique_user_pdf unique (user_id, pdf_id)
) TABLESPACE pg_default;