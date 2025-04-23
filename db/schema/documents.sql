create table public.documents (
  content text null,
  id uuid not null default extensions.uuid_generate_v4 (),
  question jsonb null,
  pdf_id bigint null,
  page bigint null,
  metadata jsonb null,
  embedding public.vector null,
  constraint documents_pkey primary key (id)
) TABLESPACE pg_default;