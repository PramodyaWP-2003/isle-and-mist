BEGIN;

-- =====================================================
-- 1. TOUR PACKAGES
-- =====================================================

CREATE TABLE public.tour_packages (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    slug TEXT NOT NULL UNIQUE,

    title TEXT NOT NULL,

    category TEXT NOT NULL,

    description TEXT NOT NULL,

    overview TEXT NOT NULL DEFAULT '',

    price NUMERIC(10, 2) NOT NULL,

    days INTEGER NOT NULL,

    nights INTEGER NOT NULL,

    group_size TEXT NOT NULL DEFAULT '',

    difficulty TEXT NOT NULL DEFAULT '',

    best_time TEXT NOT NULL DEFAULT '',

    locations TEXT[] NOT NULL DEFAULT '{}',

    cover_image_url TEXT,

    cover_image_storage_path TEXT,

    featured BOOLEAN NOT NULL DEFAULT FALSE,

    status TEXT NOT NULL DEFAULT 'draft',

    created_by UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT tour_packages_slug_check
        CHECK (
            slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
            AND CHAR_LENGTH(slug) <= 120
            AND slug <> 'all'
        ),

    CONSTRAINT tour_packages_title_check
        CHECK (
            CHAR_LENGTH(TRIM(title))
            BETWEEN 2 AND 120
        ),

    CONSTRAINT tour_packages_category_check
        CHECK (
            CHAR_LENGTH(TRIM(category))
            BETWEEN 2 AND 100
        ),

    CONSTRAINT tour_packages_description_check
        CHECK (
            CHAR_LENGTH(TRIM(description))
            BETWEEN 20 AND 500
        ),

    CONSTRAINT tour_packages_overview_check
        CHECK (
            CHAR_LENGTH(overview) <= 5000
        ),

    CONSTRAINT tour_packages_price_check
        CHECK (
            price >= 0
            AND price <= 100000
        ),

    CONSTRAINT tour_packages_days_check
        CHECK (
            days BETWEEN 1 AND 14
        ),

    CONSTRAINT tour_packages_nights_check
        CHECK (
            nights = days - 1
        ),

    CONSTRAINT tour_packages_group_size_check
        CHECK (
            CHAR_LENGTH(group_size) <= 100
        ),

    CONSTRAINT tour_packages_difficulty_check
        CHECK (
            CHAR_LENGTH(difficulty) <= 100
        ),

    CONSTRAINT tour_packages_best_time_check
        CHECK (
            CHAR_LENGTH(best_time) <= 200
        ),

    CONSTRAINT tour_packages_locations_check
        CHECK (
            CARDINALITY(locations) <= 30
            AND ARRAY_POSITION(
                locations,
                NULL::TEXT
            ) IS NULL
        ),

    CONSTRAINT tour_packages_status_check
        CHECK (
            status IN ('draft', 'published')
        )

);


-- =====================================================
-- 2. TOUR PACKAGE HIGHLIGHTS
-- =====================================================

CREATE TABLE public.tour_package_highlights (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    package_id UUID NOT NULL
        REFERENCES public.tour_packages(id)
        ON DELETE CASCADE,

    highlight TEXT NOT NULL,

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT tour_package_highlights_text_check
        CHECK (
            CHAR_LENGTH(TRIM(highlight))
            BETWEEN 1 AND 200
        ),

    CONSTRAINT tour_package_highlights_order_check
        CHECK (
            sort_order >= 0
        ),

    CONSTRAINT tour_package_highlights_unique
        UNIQUE (package_id, highlight)

);


-- =====================================================
-- 3. TOUR PACKAGE ITINERARY
-- =====================================================

CREATE TABLE public.tour_package_itinerary (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    package_id UUID NOT NULL
        REFERENCES public.tour_packages(id)
        ON DELETE CASCADE,

    day_number INTEGER NOT NULL,

    title TEXT NOT NULL,

    description TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT tour_package_itinerary_day_check
        CHECK (
            day_number BETWEEN 1 AND 14
        ),

    CONSTRAINT tour_package_itinerary_title_check
        CHECK (
            CHAR_LENGTH(TRIM(title))
            BETWEEN 2 AND 150
        ),

    CONSTRAINT tour_package_itinerary_description_check
        CHECK (
            CHAR_LENGTH(TRIM(description))
            BETWEEN 10 AND 2000
        ),

    CONSTRAINT tour_package_itinerary_unique_day
        UNIQUE (package_id, day_number)

);


-- =====================================================
-- 4. TOUR PACKAGE INCLUSIONS
-- =====================================================

CREATE TABLE public.tour_package_inclusions (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    package_id UUID NOT NULL
        REFERENCES public.tour_packages(id)
        ON DELETE CASCADE,

    service TEXT NOT NULL,

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT tour_package_inclusions_text_check
        CHECK (
            CHAR_LENGTH(TRIM(service))
            BETWEEN 1 AND 300
        ),

    CONSTRAINT tour_package_inclusions_order_check
        CHECK (
            sort_order >= 0
        ),

    CONSTRAINT tour_package_inclusions_unique
        UNIQUE (package_id, service)

);


-- =====================================================
-- 5. TOUR PACKAGE EXCLUSIONS
-- =====================================================

CREATE TABLE public.tour_package_exclusions (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    package_id UUID NOT NULL
        REFERENCES public.tour_packages(id)
        ON DELETE CASCADE,

    service TEXT NOT NULL,

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT tour_package_exclusions_text_check
        CHECK (
            CHAR_LENGTH(TRIM(service))
            BETWEEN 1 AND 300
        ),

    CONSTRAINT tour_package_exclusions_order_check
        CHECK (
            sort_order >= 0
        ),

    CONSTRAINT tour_package_exclusions_unique
        UNIQUE (package_id, service)

);


-- =====================================================
-- 6. TOUR PACKAGE DESTINATIONS
-- =====================================================

CREATE TABLE public.tour_package_destinations (

    package_id UUID NOT NULL
        REFERENCES public.tour_packages(id)
        ON DELETE CASCADE,

    destination_id UUID NOT NULL
        REFERENCES public.destinations(id)
        ON DELETE CASCADE,

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (
        package_id,
        destination_id
    ),

    CONSTRAINT tour_package_destinations_order_check
        CHECK (
            sort_order >= 0
        )

);


-- =====================================================
-- 7. DATABASE INDEXES
-- =====================================================

CREATE INDEX idx_tour_packages_status
    ON public.tour_packages(status);

CREATE INDEX idx_tour_packages_category
    ON public.tour_packages(category);

CREATE INDEX idx_tour_packages_price
    ON public.tour_packages(price);

CREATE INDEX idx_tour_packages_featured
    ON public.tour_packages(featured)
    WHERE status = 'published';

CREATE INDEX idx_tour_package_highlights_order
    ON public.tour_package_highlights(
        package_id,
        sort_order
    );

CREATE INDEX idx_tour_package_inclusions_order
    ON public.tour_package_inclusions(
        package_id,
        sort_order
    );

CREATE INDEX idx_tour_package_exclusions_order
    ON public.tour_package_exclusions(
        package_id,
        sort_order
    );

CREATE INDEX idx_tour_package_destinations_destination
    ON public.tour_package_destinations(
        destination_id
    );

CREATE INDEX idx_tour_package_destinations_order
    ON public.tour_package_destinations(
        package_id,
        sort_order
    );


-- =====================================================
-- 8. AUTOMATIC UPDATED_AT TRIGGER
-- =====================================================

CREATE TRIGGER set_tour_packages_updated_at

BEFORE UPDATE ON public.tour_packages

FOR EACH ROW

EXECUTE FUNCTION public.set_updated_at();


-- =====================================================
-- 9. ENABLE ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.tour_packages
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.tour_package_highlights
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.tour_package_itinerary
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.tour_package_inclusions
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.tour_package_exclusions
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.tour_package_destinations
    ENABLE ROW LEVEL SECURITY;


-- =====================================================
-- 10. DATABASE PERMISSIONS
-- =====================================================

REVOKE ALL ON TABLE

    public.tour_packages,
    public.tour_package_highlights,
    public.tour_package_itinerary,
    public.tour_package_inclusions,
    public.tour_package_exclusions,
    public.tour_package_destinations

FROM PUBLIC, anon, authenticated;


GRANT SELECT ON TABLE

    public.tour_packages,
    public.tour_package_highlights,
    public.tour_package_itinerary,
    public.tour_package_inclusions,
    public.tour_package_exclusions,
    public.tour_package_destinations

TO anon, authenticated;


GRANT INSERT, UPDATE, DELETE ON TABLE

    public.tour_packages,
    public.tour_package_highlights,
    public.tour_package_itinerary,
    public.tour_package_inclusions,
    public.tour_package_exclusions,
    public.tour_package_destinations

TO authenticated;


-- =====================================================
-- 11. TOUR PACKAGE SECURITY POLICIES
-- =====================================================

CREATE POLICY "Public can view published tour packages"

ON public.tour_packages

FOR SELECT

TO anon, authenticated

USING (
    status = 'published'
);


CREATE POLICY "Admins can manage tour packages"

ON public.tour_packages

FOR ALL

TO authenticated

USING (
    (SELECT public.is_admin())
)

WITH CHECK (
    (SELECT public.is_admin())
);


-- =====================================================
-- 12. HIGHLIGHTS SECURITY POLICIES
-- =====================================================

CREATE POLICY "Public can view published package highlights"

ON public.tour_package_highlights

FOR SELECT

TO anon, authenticated

USING (

    EXISTS (

        SELECT 1

        FROM public.tour_packages AS package

        WHERE package.id =
            tour_package_highlights.package_id

        AND package.status = 'published'

    )

);


CREATE POLICY "Admins can manage package highlights"

ON public.tour_package_highlights

FOR ALL

TO authenticated

USING (
    (SELECT public.is_admin())
)

WITH CHECK (
    (SELECT public.is_admin())
);


-- =====================================================
-- 13. ITINERARY SECURITY POLICIES
-- =====================================================

CREATE POLICY "Public can view published package itinerary"

ON public.tour_package_itinerary

FOR SELECT

TO anon, authenticated

USING (

    EXISTS (

        SELECT 1

        FROM public.tour_packages AS package

        WHERE package.id =
            tour_package_itinerary.package_id

        AND package.status = 'published'

    )

);


CREATE POLICY "Admins can manage package itinerary"

ON public.tour_package_itinerary

FOR ALL

TO authenticated

USING (
    (SELECT public.is_admin())
)

WITH CHECK (
    (SELECT public.is_admin())
);


-- =====================================================
-- 14. INCLUSIONS SECURITY POLICIES
-- =====================================================

CREATE POLICY "Public can view published package inclusions"

ON public.tour_package_inclusions

FOR SELECT

TO anon, authenticated

USING (

    EXISTS (

        SELECT 1

        FROM public.tour_packages AS package

        WHERE package.id =
            tour_package_inclusions.package_id

        AND package.status = 'published'

    )

);


CREATE POLICY "Admins can manage package inclusions"

ON public.tour_package_inclusions

FOR ALL

TO authenticated

USING (
    (SELECT public.is_admin())
)

WITH CHECK (
    (SELECT public.is_admin())
);


-- =====================================================
-- 15. EXCLUSIONS SECURITY POLICIES
-- =====================================================

CREATE POLICY "Public can view published package exclusions"

ON public.tour_package_exclusions

FOR SELECT

TO anon, authenticated

USING (

    EXISTS (

        SELECT 1

        FROM public.tour_packages AS package

        WHERE package.id =
            tour_package_exclusions.package_id

        AND package.status = 'published'

    )

);


CREATE POLICY "Admins can manage package exclusions"

ON public.tour_package_exclusions

FOR ALL

TO authenticated

USING (
    (SELECT public.is_admin())
)

WITH CHECK (
    (SELECT public.is_admin())
);


-- =====================================================
-- 16. DESTINATION RELATIONSHIP SECURITY POLICIES
-- =====================================================

CREATE POLICY "Public can view published package destinations"

ON public.tour_package_destinations

FOR SELECT

TO anon, authenticated

USING (

    EXISTS (

        SELECT 1

        FROM public.tour_packages AS package

        WHERE package.id =
            tour_package_destinations.package_id

        AND package.status = 'published'

    )

    AND

    EXISTS (

        SELECT 1

        FROM public.destinations AS destination

        WHERE destination.id =
            tour_package_destinations.destination_id

        AND destination.status = 'published'

    )

);


CREATE POLICY "Admins can manage package destinations"

ON public.tour_package_destinations

FOR ALL

TO authenticated

USING (
    (SELECT public.is_admin())
)

WITH CHECK (
    (SELECT public.is_admin())
);


COMMIT;