BEGIN;

-- =============================================
-- 01. CREATE EXPERIENCE IMAGE STORAGE BUCKET
-- =============================================

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'experience-images',
    'experience-images',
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


-- =============================================
-- 02. ADMINISTRATOR SELECT POLICY
-- =============================================

CREATE POLICY "Experience images admin select"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'experience-images'
    AND (SELECT public.is_admin())
);


-- =============================================
-- 03. ADMINISTRATOR INSERT POLICY
-- =============================================

CREATE POLICY "Experience images admin insert"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'experience-images'
    AND (SELECT public.is_admin())
);


-- =============================================
-- 04. ADMINISTRATOR UPDATE POLICY
-- =============================================

CREATE POLICY "Experience images admin update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'experience-images'
    AND (SELECT public.is_admin())
)
WITH CHECK (
    bucket_id = 'experience-images'
    AND (SELECT public.is_admin())
);


-- =============================================
-- 05. ADMINISTRATOR DELETE POLICY
-- =============================================

CREATE POLICY "Experience images admin delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'experience-images'
    AND (SELECT public.is_admin())
);


-- =============================================
-- 06. ATOMIC EXPERIENCE SAVE FUNCTION
-- =============================================

CREATE OR REPLACE FUNCTION public.save_experience(
    p_id UUID,
    p_values JSONB,
    p_activities TEXT[],
    p_tips TEXT[],
    p_destination_ids UUID[]
)
RETURNS UUID

LANGUAGE plpgsql

SECURITY INVOKER

SET search_path = ''

AS $$

DECLARE

    v_id UUID;

BEGIN

    -- Verify administrator access

    IF public.is_admin() IS NOT TRUE THEN

        RAISE EXCEPTION
            'Administrator access required'
            USING ERRCODE = '42501';

    END IF;


    -- Validate input

    IF p_values IS NULL
       OR jsonb_typeof(p_values) <> 'object' THEN

        RAISE EXCEPTION
            'Invalid experience information';

    END IF;


    IF cardinality(p_activities) > 30 THEN

        RAISE EXCEPTION
            'Maximum 30 activities allowed';

    END IF;


    IF cardinality(p_tips) > 30 THEN

        RAISE EXCEPTION
            'Maximum 30 travel tips allowed';

    END IF;


    -- =========================================
    -- CREATE NEW EXPERIENCE
    -- =========================================

    IF p_id IS NULL THEN

        INSERT INTO public.experiences (

            slug,
            title,
            subtitle,
            description,
            overview,
            duration,
            best_time,
            difficulty,
            featured,
            status,
            created_by

        )

        VALUES (

            p_values->>'slug',

            p_values->>'title',

            COALESCE(
                p_values->>'subtitle',
                ''
            ),

            p_values->>'description',

            COALESCE(
                p_values->>'overview',
                ''
            ),

            COALESCE(
                p_values->>'duration',
                ''
            ),

            COALESCE(
                p_values->>'best_time',
                ''
            ),

            COALESCE(
                p_values->>'difficulty',
                ''
            ),

            COALESCE(
                (p_values->>'featured')::BOOLEAN,
                false
            ),

            COALESCE(
                p_values->>'status',
                'draft'
            ),

            auth.uid()

        )

        RETURNING id INTO v_id;


    -- =========================================
    -- UPDATE EXISTING EXPERIENCE
    -- =========================================

    ELSE

        UPDATE public.experiences

        SET

            title = p_values->>'title',

            subtitle = COALESCE(
                p_values->>'subtitle',
                ''
            ),

            description = p_values->>'description',

            overview = COALESCE(
                p_values->>'overview',
                ''
            ),

            duration = COALESCE(
                p_values->>'duration',
                ''
            ),

            best_time = COALESCE(
                p_values->>'best_time',
                ''
            ),

            difficulty = COALESCE(
                p_values->>'difficulty',
                ''
            ),

            featured = COALESCE(
                (p_values->>'featured')::BOOLEAN,
                false
            ),

            status = COALESCE(
                p_values->>'status',
                'draft'
            )

        WHERE id = p_id

        RETURNING id INTO v_id;


        IF v_id IS NULL THEN

            RAISE EXCEPTION
                'Experience not found';

        END IF;

    END IF;


    -- =========================================
    -- SAVE EXPERIENCE ACTIVITIES
    -- =========================================

    DELETE FROM public.experience_activities

    WHERE experience_id = v_id;


    INSERT INTO public.experience_activities (

        experience_id,
        name,
        sort_order

    )

    SELECT

        v_id,
        trim(item),
        (position - 1)::INTEGER

    FROM unnest(
        COALESCE(p_activities, ARRAY[]::TEXT[])
    )

    WITH ORDINALITY AS a(item, position);


    -- =========================================
    -- SAVE EXPERIENCE TRAVEL TIPS
    -- =========================================

    DELETE FROM public.experience_tips

    WHERE experience_id = v_id;


    INSERT INTO public.experience_tips (

        experience_id,
        tip,
        sort_order

    )

    SELECT

        v_id,
        trim(item),
        (position - 1)::INTEGER

    FROM unnest(
        COALESCE(p_tips, ARRAY[]::TEXT[])
    )

    WITH ORDINALITY AS t(item, position);


    -- =========================================
    -- SAVE DESTINATION RELATIONSHIPS
    -- =========================================

    DELETE FROM public.experience_destinations

    WHERE experience_id = v_id;


    INSERT INTO public.experience_destinations (

        experience_id,
        destination_id,
        sort_order

    )

    SELECT

        v_id,
        destination_id,
        (position - 1)::INTEGER

    FROM unnest(
        COALESCE(
            p_destination_ids,
            ARRAY[]::UUID[]
        )
    )

    WITH ORDINALITY AS d(
        destination_id,
        position
    );


    -- Return saved experience ID

    RETURN v_id;

END;

$$;


-- =============================================
-- 07. FUNCTION EXECUTION PERMISSIONS
-- =============================================

REVOKE ALL ON FUNCTION public.save_experience(
    UUID,
    JSONB,
    TEXT[],
    TEXT[],
    UUID[]
)
FROM PUBLIC, anon, authenticated;


GRANT EXECUTE ON FUNCTION public.save_experience(
    UUID,
    JSONB,
    TEXT[],
    TEXT[],
    UUID[]
)
TO authenticated;


COMMIT;