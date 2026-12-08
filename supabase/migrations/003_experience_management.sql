BEGIN;

-- =============================================
-- 01. EXPERIENCES TABLE
-- =============================================

CREATE TABLE public.experiences (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    slug TEXT NOT NULL UNIQUE
        CHECK (
            slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
            AND char_length(slug) <= 120
        ),

    title TEXT NOT NULL
        CHECK (
            char_length(trim(title))
            BETWEEN 2 AND 120
        ),

    subtitle TEXT NOT NULL DEFAULT ''
        CHECK (char_length(subtitle) <= 200),

    description TEXT NOT NULL
        CHECK (
            char_length(trim(description))
            BETWEEN 20 AND 500
        ),

    overview TEXT NOT NULL DEFAULT ''
        CHECK (char_length(overview) <= 5000),

    cover_image_url TEXT,

    cover_image_storage_path TEXT,

    duration TEXT NOT NULL DEFAULT ''
        CHECK (char_length(duration) <= 200),

    best_time TEXT NOT NULL DEFAULT ''
        CHECK (char_length(best_time) <= 200),

    difficulty TEXT NOT NULL DEFAULT ''
        CHECK (char_length(difficulty) <= 200),

    featured BOOLEAN NOT NULL DEFAULT false,

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published')),

    created_by UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()

);


-- =============================================
-- 02. EXPERIENCE ACTIVITIES TABLE
-- =============================================

CREATE TABLE public.experience_activities (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    experience_id UUID NOT NULL
        REFERENCES public.experiences(id)
        ON DELETE CASCADE,

    name TEXT NOT NULL
        CHECK (
            char_length(trim(name))
            BETWEEN 1 AND 200
        ),

    sort_order INTEGER NOT NULL DEFAULT 0
        CHECK (sort_order >= 0),

    UNIQUE (experience_id, name)

);


-- =============================================
-- 03. EXPERIENCE TIPS TABLE
-- =============================================

CREATE TABLE public.experience_tips (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    experience_id UUID NOT NULL
        REFERENCES public.experiences(id)
        ON DELETE CASCADE,

    tip TEXT NOT NULL
        CHECK (
            char_length(trim(tip))
            BETWEEN 1 AND 500
        ),

    sort_order INTEGER NOT NULL DEFAULT 0
        CHECK (sort_order >= 0),

    UNIQUE (experience_id, tip)

);


-- =============================================
-- 04. EXPERIENCE DESTINATION RELATIONSHIPS
-- =============================================

CREATE TABLE public.experience_destinations (

    experience_id UUID NOT NULL
        REFERENCES public.experiences(id)
        ON DELETE CASCADE,

    destination_id UUID NOT NULL
        REFERENCES public.destinations(id)
        ON DELETE CASCADE,

    sort_order INTEGER NOT NULL DEFAULT 0
        CHECK (sort_order >= 0),

    PRIMARY KEY (experience_id, destination_id)

);


-- =============================================
-- 05. DATABASE INDEXES
-- =============================================

CREATE INDEX experiences_status_idx
ON public.experiences(status);

CREATE INDEX experiences_featured_idx
ON public.experiences(featured)
WHERE status = 'published';

CREATE INDEX experience_destinations_destination_idx
ON public.experience_destinations(destination_id);


-- =============================================
-- 06. AUTOMATIC TIMESTAMP UPDATE
-- =============================================

CREATE TRIGGER experiences_set_updated_at
BEFORE UPDATE ON public.experiences
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- =============================================
-- 07. ENABLE ROW LEVEL SECURITY
-- =============================================

ALTER TABLE public.experiences
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.experience_activities
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.experience_tips
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.experience_destinations
ENABLE ROW LEVEL SECURITY;


-- =============================================
-- 08. DATABASE PERMISSIONS
-- =============================================

REVOKE ALL ON TABLE
    public.experiences,
    public.experience_activities,
    public.experience_tips,
    public.experience_destinations
FROM PUBLIC, anon, authenticated;


GRANT SELECT ON TABLE
    public.experiences,
    public.experience_activities,
    public.experience_tips,
    public.experience_destinations
TO anon, authenticated;


GRANT INSERT, UPDATE, DELETE ON TABLE
    public.experiences,
    public.experience_activities,
    public.experience_tips,
    public.experience_destinations
TO authenticated;


-- =============================================
-- 09. EXPERIENCE SECURITY POLICIES
-- =============================================

CREATE POLICY "Public read published experiences"
ON public.experiences
FOR SELECT
TO anon, authenticated
USING (
    status = 'published'
);


CREATE POLICY "Administrators manage experiences"
ON public.experiences
FOR ALL
TO authenticated
USING (
    (SELECT public.is_admin())
)
WITH CHECK (
    (SELECT public.is_admin())
);


-- =============================================
-- 10. ACTIVITY SECURITY POLICIES
-- =============================================

CREATE POLICY "Public read published experience activities"
ON public.experience_activities
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.experiences AS e
        WHERE e.id = experience_activities.experience_id
        AND e.status = 'published'
    )
);


CREATE POLICY "Administrators manage experience activities"
ON public.experience_activities
FOR ALL
TO authenticated
USING (
    (SELECT public.is_admin())
)
WITH CHECK (
    (SELECT public.is_admin())
);


-- =============================================
-- 11. TRAVEL TIP SECURITY POLICIES
-- =============================================

CREATE POLICY "Public read published experience tips"
ON public.experience_tips
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.experiences AS e
        WHERE e.id = experience_tips.experience_id
        AND e.status = 'published'
    )
);


CREATE POLICY "Administrators manage experience tips"
ON public.experience_tips
FOR ALL
TO authenticated
USING (
    (SELECT public.is_admin())
)
WITH CHECK (
    (SELECT public.is_admin())
);


-- =============================================
-- 12. DESTINATION RELATIONSHIP SECURITY
-- =============================================

CREATE POLICY "Public read published experience destinations"
ON public.experience_destinations
FOR SELECT
TO anon, authenticated
USING (

    EXISTS (
        SELECT 1
        FROM public.experiences AS e
        WHERE e.id = experience_destinations.experience_id
        AND e.status = 'published'
    )

    AND

    EXISTS (
        SELECT 1
        FROM public.destinations AS d
        WHERE d.id = experience_destinations.destination_id
        AND d.status = 'published'
    )

);


CREATE POLICY "Administrators manage experience destinations"
ON public.experience_destinations
FOR ALL
TO authenticated
USING (
    (SELECT public.is_admin())
)
WITH CHECK (
    (SELECT public.is_admin())
);


COMMIT;