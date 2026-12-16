
BEGIN;

-- ============================================
-- 1. Add cover image storage path
-- ============================================

ALTER TABLE public.destinations
ADD COLUMN IF NOT EXISTS
cover_image_storage_path TEXT;


-- ============================================
-- 2. Create destination image storage bucket
-- ============================================

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'destination-images',
    'destination-images',
    true,
    5242880,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp'
    ]
)
ON CONFLICT (id)
DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;


-- ============================================
-- 3. Remove previous policies with these names
-- ============================================

DROP POLICY IF EXISTS
"Destination images admin select"
ON storage.objects;

DROP POLICY IF EXISTS
"Destination images admin insert"
ON storage.objects;

DROP POLICY IF EXISTS
"Destination images admin update"
ON storage.objects;

DROP POLICY IF EXISTS
"Destination images admin delete"
ON storage.objects;


-- ============================================
-- 4. Administrator SELECT policy
-- ============================================

CREATE POLICY "Destination images admin select"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'destination-images'
    AND (SELECT public.is_admin())
);


-- ============================================
-- 5. Administrator INSERT policy
-- ============================================

CREATE POLICY "Destination images admin insert"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'destination-images'
    AND (SELECT public.is_admin())
);


-- ============================================
-- 6. Administrator UPDATE policy
-- ============================================

CREATE POLICY "Destination images admin update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'destination-images'
    AND (SELECT public.is_admin())
)
WITH CHECK (
    bucket_id = 'destination-images'
    AND (SELECT public.is_admin())
);


-- ============================================
-- 7. Administrator DELETE policy
-- ============================================

CREATE POLICY "Destination images admin delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'destination-images'
    AND (SELECT public.is_admin())
);


-- ============================================
-- 8. Atomic gallery ordering function
-- ============================================

CREATE OR REPLACE FUNCTION
public.reorder_destination_gallery(
    p_destination_id UUID,
    p_image_ids UUID[]
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_total INTEGER;
    v_matched INTEGER;
BEGIN

    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Administrator access required'
        USING ERRCODE = '42501';
    END IF;

    IF p_image_ids IS NULL THEN
        RAISE EXCEPTION 'Image IDs are required';
    END IF;

    SELECT COUNT(*)
    INTO v_total
    FROM public.destination_images
    WHERE destination_id = p_destination_id;

    SELECT COUNT(*)
    INTO v_matched
    FROM public.destination_images
    WHERE destination_id = p_destination_id
    AND id = ANY(p_image_ids);

    IF cardinality(p_image_ids) <> v_total
       OR v_matched <> v_total THEN

        RAISE EXCEPTION
        'Gallery changed. Refresh and try again.';

    END IF;

    UPDATE public.destination_images AS image
    SET sort_order = (ordered.position - 1)::INTEGER
    FROM unnest(p_image_ids)
         WITH ORDINALITY AS ordered(id, position)
    WHERE image.id = ordered.id
    AND image.destination_id = p_destination_id;

END;
$$;

REVOKE ALL ON FUNCTION
public.reorder_destination_gallery(UUID, UUID[])
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.reorder_destination_gallery(UUID, UUID[])
TO authenticated;


COMMIT;
