create table public.user_course (
  course_id bigint not null,
  user_id integer not null,
  role smallint not null,
  constraint user_course_pkey primary key (course_id, user_id),
  constraint user_course_course_id_fkey foreign KEY (course_id) references course (course_id),
  constraint user_course_user_id_fkey foreign KEY (user_id) references users (id) on update CASCADE on delete CASCADE
) TABLESPACE pg_default;