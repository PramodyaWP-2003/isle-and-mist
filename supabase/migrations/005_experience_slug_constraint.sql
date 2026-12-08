BEGIN;

ALTER TABLE public.experiences
ADD CONSTRAINT experiences_reserved_slug_check
CHECK (slug <> 'all');

COMMIT;