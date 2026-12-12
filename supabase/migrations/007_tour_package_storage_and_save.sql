BEGIN;


-- =====================================================
-- 1. CREATE TOUR PACKAGE IMAGE STORAGE BUCKET
-- =====================================================

INSERT INTO storage.buckets (

    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types

)

VALUES (

    'tour-package-images',
    'tour-package-images',
    TRUE,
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



-- =====================================================
-- 2. STORAGE SELECT POLICY
-- =====================================================

CREATE POLICY "Tour package images admin select"

ON storage.objects

FOR SELECT

TO authenticated

USING (

    bucket_id = 'tour-package-images'

    AND (SELECT public.is_admin())

);



-- =====================================================
-- 3. STORAGE INSERT POLICY
-- =====================================================

CREATE POLICY "Tour package images admin insert"

ON storage.objects

FOR INSERT

TO authenticated

WITH CHECK (

    bucket_id = 'tour-package-images'

    AND (SELECT public.is_admin())

);



-- =====================================================
-- 4. STORAGE UPDATE POLICY
-- =====================================================

CREATE POLICY "Tour package images admin update"

ON storage.objects

FOR UPDATE

TO authenticated

USING (

    bucket_id = 'tour-package-images'

    AND (SELECT public.is_admin())

)

WITH CHECK (

    bucket_id = 'tour-package-images'

    AND (SELECT public.is_admin())

);



-- =====================================================
-- 5. STORAGE DELETE POLICY
-- =====================================================

CREATE POLICY "Tour package images admin delete"

ON storage.objects

FOR DELETE

TO authenticated

USING (

    bucket_id = 'tour-package-images'

    AND (SELECT public.is_admin())

);



-- =====================================================
-- 6. ATOMIC TOUR PACKAGE SAVE FUNCTION
-- =====================================================

CREATE OR REPLACE FUNCTION public.save_tour_package (

    p_id UUID,

    p_values JSONB,

    p_highlights TEXT[],

    p_itinerary JSONB,

    p_inclusions TEXT[],

    p_exclusions TEXT[],

    p_destination_ids UUID[]

)

RETURNS UUID

LANGUAGE plpgsql

SECURITY INVOKER

SET search_path = ''

AS $$

DECLARE

    v_package_id UUID;

    v_days INTEGER;

    v_nights INTEGER;

    v_status TEXT;

    v_itinerary_count INTEGER;

    v_locations TEXT[];


BEGIN


    -- =================================================
    -- 7. ADMINISTRATOR AUTHORIZATION
    -- =================================================

    IF public.is_admin() IS NOT TRUE THEN

        RAISE EXCEPTION
            'Administrator access required'

        USING ERRCODE = '42501';

    END IF;



    -- =================================================
    -- 8. VALIDATE MAIN PACKAGE OBJECT
    -- =================================================

    IF p_values IS NULL

        OR jsonb_typeof(p_values) <> 'object'

    THEN

        RAISE EXCEPTION
            'Invalid tour package information'

        USING ERRCODE = '22023';

    END IF;



    -- =================================================
    -- 9. VALIDATE PACKAGE DURATION
    -- =================================================

    v_days := (p_values ->> 'days')::INTEGER;

    v_nights := (p_values ->> 'nights')::INTEGER;


    IF v_days IS NULL

        OR v_days NOT BETWEEN 1 AND 14

    THEN

        RAISE EXCEPTION
            'Package duration must be between 1 and 14 days'

        USING ERRCODE = '22023';

    END IF;


    IF v_nights IS NULL

        OR v_nights <> v_days - 1

    THEN

        RAISE EXCEPTION
            'Nights must equal days minus one'

        USING ERRCODE = '22023';

    END IF;



    -- =================================================
    -- 10. VALIDATE PUBLICATION STATUS
    -- =================================================

    v_status := COALESCE(

        p_values ->> 'status',

        'draft'

    );


    IF v_status NOT IN ('draft', 'published') THEN

        RAISE EXCEPTION
            'Invalid package publication status'

        USING ERRCODE = '22023';

    END IF;



    -- =================================================
    -- 11. VALIDATE RELATED CONTENT LIMITS
    -- =================================================

    IF COALESCE(cardinality(p_highlights), 0) > 30 THEN

        RAISE EXCEPTION
            'A package can contain a maximum of 30 highlights'

        USING ERRCODE = '22023';

    END IF;


    IF COALESCE(cardinality(p_inclusions), 0) > 30 THEN

        RAISE EXCEPTION
            'A package can contain a maximum of 30 inclusions'

        USING ERRCODE = '22023';

    END IF;


    IF COALESCE(cardinality(p_exclusions), 0) > 30 THEN

        RAISE EXCEPTION
            'A package can contain a maximum of 30 exclusions'

        USING ERRCODE = '22023';

    END IF;


    IF COALESCE(cardinality(p_destination_ids), 0) > 30 THEN

        RAISE EXCEPTION
            'A package can contain a maximum of 30 destinations'

        USING ERRCODE = '22023';

    END IF;



    -- =================================================
    -- 12. VALIDATE DISPLAY LOCATIONS
    -- =================================================

    IF p_values ? 'locations' THEN

        IF jsonb_typeof(
            p_values -> 'locations'
        ) <> 'array'

        THEN

            RAISE EXCEPTION
                'Locations must be an array'

            USING ERRCODE = '22023';

        END IF;


        IF jsonb_array_length(
            p_values -> 'locations'
        ) > 30

        THEN

            RAISE EXCEPTION
                'A package can contain a maximum of 30 locations'

            USING ERRCODE = '22023';

        END IF;


        IF EXISTS (

            SELECT 1

            FROM jsonb_array_elements(
                p_values -> 'locations'
            ) AS location(item)

            WHERE jsonb_typeof(item) <> 'string'

                OR char_length(
                    trim(item #>> '{}')
                ) NOT BETWEEN 1 AND 150

        )

        THEN

            RAISE EXCEPTION
                'Each location must contain between 1 and 150 characters'

            USING ERRCODE = '22023';

        END IF;


        SELECT COALESCE(

            array_agg(
                trim(location.name)
                ORDER BY location.position
            ),

            ARRAY[]::TEXT[]

        )

        INTO v_locations

        FROM jsonb_array_elements_text(

            p_values -> 'locations'

        ) WITH ORDINALITY AS location(name, position);


    ELSE

        v_locations := ARRAY[]::TEXT[];

    END IF;



    -- =================================================
    -- 13. VALIDATE ITINERARY FORMAT
    -- =================================================

    IF p_itinerary IS NULL

        OR jsonb_typeof(p_itinerary) <> 'array'

    THEN

        RAISE EXCEPTION
            'Itinerary must be a JSON array'

        USING ERRCODE = '22023';

    END IF;


    v_itinerary_count := jsonb_array_length(
        p_itinerary
    );


    IF v_itinerary_count > v_days THEN

        RAISE EXCEPTION
            'Itinerary cannot exceed package duration'

        USING ERRCODE = '22023';

    END IF;



    -- =================================================
    -- 14. VALIDATE ITINERARY RECORDS
    -- =================================================

    IF EXISTS (

        SELECT 1

        FROM jsonb_array_elements(
            p_itinerary
        ) AS itinerary(item)

        WHERE jsonb_typeof(item) <> 'object'

            OR COALESCE(
                jsonb_typeof(item -> 'day'),
                ''
            ) <> 'number'

            OR COALESCE(
                item ->> 'day',
                ''
            ) !~ '^[0-9]{1,2}$'

            OR COALESCE(
                jsonb_typeof(item -> 'title'),
                ''
            ) <> 'string'

            OR COALESCE(
                jsonb_typeof(item -> 'description'),
                ''
            ) <> 'string'

            OR char_length(
                trim(COALESCE(item ->> 'title', ''))
            ) NOT BETWEEN 2 AND 150

            OR char_length(
                trim(COALESCE(item ->> 'description', ''))
            ) NOT BETWEEN 10 AND 2000

    )

    THEN

        RAISE EXCEPTION
            'Invalid itinerary day, title or description'

        USING ERRCODE = '22023';

    END IF;



    -- Validate itinerary day numbers.

    IF EXISTS (

        SELECT 1

        FROM jsonb_array_elements(
            p_itinerary
        ) AS itinerary(item)

        WHERE (item ->> 'day')::INTEGER

            NOT BETWEEN 1 AND v_days

    )

    THEN

        RAISE EXCEPTION
            'Itinerary day numbers must match package duration'

        USING ERRCODE = '22023';

    END IF;



    -- Prevent duplicate itinerary days.

    IF EXISTS (

        SELECT

            (item ->> 'day')::INTEGER

        FROM jsonb_array_elements(
            p_itinerary
        ) AS itinerary(item)

        GROUP BY (item ->> 'day')::INTEGER

        HAVING COUNT(*) > 1

    )

    THEN

        RAISE EXCEPTION
            'Duplicate itinerary day numbers are not allowed'

        USING ERRCODE = '22023';

    END IF;



    -- =================================================
    -- 15. VALIDATE PUBLISHED PACKAGES
    -- =================================================

    IF v_status = 'published' THEN


        IF v_itinerary_count <> v_days THEN

            RAISE EXCEPTION
                'Published packages require a complete daily itinerary'

            USING ERRCODE = '22023';

        END IF;


        IF COALESCE(
            cardinality(p_highlights),
            0
        ) = 0

        THEN

            RAISE EXCEPTION
                'Published packages require at least one highlight'

            USING ERRCODE = '22023';

        END IF;


        IF cardinality(v_locations) = 0 THEN

            RAISE EXCEPTION
                'Published packages require at least one display location'

            USING ERRCODE = '22023';

        END IF;


        IF NOT EXISTS (

            SELECT 1

            FROM public.destinations AS destination

            WHERE destination.id = ANY(

                COALESCE(
                    p_destination_ids,
                    ARRAY[]::UUID[]
                )

            )

            AND destination.status = 'published'

        )

        THEN

            RAISE EXCEPTION
                'Published packages require at least one published destination'

            USING ERRCODE = '22023';

        END IF;


    END IF;



    -- =================================================
    -- 16. CREATE NEW PACKAGE
    -- =================================================

    IF p_id IS NULL THEN


        INSERT INTO public.tour_packages (

            slug,

            title,

            category,

            description,

            overview,

            price,

            days,

            nights,

            group_size,

            difficulty,

            best_time,

            locations,

            featured,

            status,

            created_by

        )

        VALUES (

            trim(p_values ->> 'slug'),

            trim(p_values ->> 'title'),

            trim(p_values ->> 'category'),

            trim(p_values ->> 'description'),

            trim(COALESCE(
                p_values ->> 'overview',
                ''
            )),

            (p_values ->> 'price')::NUMERIC,

            v_days,

            v_nights,

            trim(COALESCE(
                p_values ->> 'group_size',
                ''
            )),

            trim(COALESCE(
                p_values ->> 'difficulty',
                ''
            )),

            trim(COALESCE(
                p_values ->> 'best_time',
                ''
            )),

            v_locations,

            COALESCE(
                (p_values ->> 'featured')::BOOLEAN,
                FALSE
            ),

            v_status,

            auth.uid()

        )

        RETURNING id

        INTO v_package_id;



    -- =================================================
    -- 17. UPDATE EXISTING PACKAGE
    -- =================================================

    ELSE


        UPDATE public.tour_packages

        SET

            title = trim(
                p_values ->> 'title'
            ),

            category = trim(
                p_values ->> 'category'
            ),

            description = trim(
                p_values ->> 'description'
            ),

            overview = trim(COALESCE(
                p_values ->> 'overview',
                ''
            )),

            price = (
                p_values ->> 'price'
            )::NUMERIC,

            days = v_days,

            nights = v_nights,

            group_size = trim(COALESCE(
                p_values ->> 'group_size',
                ''
            )),

            difficulty = trim(COALESCE(
                p_values ->> 'difficulty',
                ''
            )),

            best_time = trim(COALESCE(
                p_values ->> 'best_time',
                ''
            )),

            locations = v_locations,

            featured = COALESCE(
                (p_values ->> 'featured')::BOOLEAN,
                FALSE
            ),

            status = v_status


        WHERE id = p_id

        RETURNING id

        INTO v_package_id;


        IF NOT FOUND THEN

            RAISE EXCEPTION
                'Tour package not found'

            USING ERRCODE = 'P0002';

        END IF;


    END IF;



    -- =================================================
    -- 18. REPLACE PACKAGE HIGHLIGHTS
    -- =================================================

    DELETE FROM public.tour_package_highlights

    WHERE package_id = v_package_id;


    INSERT INTO public.tour_package_highlights (

        package_id,

        highlight,

        sort_order

    )

    SELECT

        v_package_id,

        trim(item.value),

        (item.position - 1)::INTEGER

    FROM unnest(

        COALESCE(
            p_highlights,
            ARRAY[]::TEXT[]
        )

    ) WITH ORDINALITY AS item(value, position);



    -- =================================================
    -- 19. REPLACE PACKAGE ITINERARY
    -- =================================================

    DELETE FROM public.tour_package_itinerary

    WHERE package_id = v_package_id;


    INSERT INTO public.tour_package_itinerary (

        package_id,

        day_number,

        title,

        description

    )

    SELECT

        v_package_id,

        (item ->> 'day')::INTEGER,

        trim(item ->> 'title'),

        trim(item ->> 'description')

    FROM jsonb_array_elements(

        p_itinerary

    ) AS itinerary(item);



    -- =================================================
    -- 20. REPLACE PACKAGE INCLUSIONS
    -- =================================================

    DELETE FROM public.tour_package_inclusions

    WHERE package_id = v_package_id;


    INSERT INTO public.tour_package_inclusions (

        package_id,

        service,

        sort_order

    )

    SELECT

        v_package_id,

        trim(item.value),

        (item.position - 1)::INTEGER

    FROM unnest(

        COALESCE(
            p_inclusions,
            ARRAY[]::TEXT[]
        )

    ) WITH ORDINALITY AS item(value, position);



    -- =================================================
    -- 21. REPLACE PACKAGE EXCLUSIONS
    -- =================================================

    DELETE FROM public.tour_package_exclusions

    WHERE package_id = v_package_id;


    INSERT INTO public.tour_package_exclusions (

        package_id,

        service,

        sort_order

    )

    SELECT

        v_package_id,

        trim(item.value),

        (item.position - 1)::INTEGER

    FROM unnest(

        COALESCE(
            p_exclusions,
            ARRAY[]::TEXT[]
        )

    ) WITH ORDINALITY AS item(value, position);



    -- =================================================
    -- 22. REPLACE DESTINATION RELATIONSHIPS
    -- =================================================

    DELETE FROM public.tour_package_destinations

    WHERE package_id = v_package_id;


    INSERT INTO public.tour_package_destinations (

        package_id,

        destination_id,

        sort_order

    )

    SELECT

        v_package_id,

        item.destination_id,

        (item.position - 1)::INTEGER

    FROM unnest(

        COALESCE(
            p_destination_ids,
            ARRAY[]::UUID[]
        )

    ) WITH ORDINALITY AS item(
        destination_id,
        position
    );



    -- =================================================
    -- 23. RETURN SAVED PACKAGE ID
    -- =================================================

    RETURN v_package_id;


END;

$$;



-- =====================================================
-- 24. SECURE FUNCTION EXECUTION PERMISSIONS
-- =====================================================

REVOKE ALL ON FUNCTION public.save_tour_package (

    UUID,

    JSONB,

    TEXT[],

    JSONB,

    TEXT[],

    TEXT[],

    UUID[]

)

FROM PUBLIC, anon, authenticated;



GRANT EXECUTE ON FUNCTION public.save_tour_package (

    UUID,

    JSONB,

    TEXT[],

    JSONB,

    TEXT[],

    TEXT[],

    UUID[]

)

TO authenticated;



COMMIT;