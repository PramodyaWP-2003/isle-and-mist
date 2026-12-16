
BEGIN;

-- =========================================
-- 01. CONTACT INQUIRIES TABLE
-- =========================================

CREATE TABLE public.contact_inquiries (

    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    user_id UUID
        DEFAULT auth.uid()
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    name TEXT NOT NULL
        CHECK (
            char_length(trim(name))
            BETWEEN 2 AND 80
        ),

    email TEXT NOT NULL
        CHECK (
            char_length(email) <= 254
            AND email ~*
            '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
        ),

    phone TEXT
        CHECK (
            phone IS NULL
            OR (
                char_length(phone) <= 25
                AND phone ~ '^\+?[0-9 ()-]+$'
                AND char_length(
                    regexp_replace(
                        phone, '[^0-9]', '', 'g'
                    )
                ) BETWEEN 7 AND 15
            )
        ),

    category TEXT NOT NULL
        CHECK (
            category IN (
                'general',
                'destinations',
                'tour-packages',
                'trip-planning',
                'experiences',
                'feedback',
                'technical',
                'other'
            )
        ),

    subject TEXT NOT NULL
        CHECK (
            char_length(trim(subject))
            BETWEEN 5 AND 120
        ),

    message TEXT NOT NULL
        CHECK (
            char_length(trim(message))
            BETWEEN 20 AND 1000
        ),

    consent BOOLEAN NOT NULL
        CHECK (consent = true),

    status TEXT NOT NULL
        DEFAULT 'new'
        CHECK (
            status IN (
                'new',
                'in-progress',
                'resolved',
                'closed'
            )
        ),

    admin_notes TEXT NOT NULL
        DEFAULT ''
        CHECK (
            char_length(admin_notes) <= 3000
        ),

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT now(),

    updated_at TIMESTAMPTZ NOT NULL
        DEFAULT now()

);


-- =========================================
-- 02. DATABASE INDEXES
-- =========================================

CREATE INDEX contact_inquiries_status_idx
ON public.contact_inquiries(status);

CREATE INDEX contact_inquiries_created_at_idx
ON public.contact_inquiries(created_at DESC);

CREATE INDEX contact_inquiries_user_id_idx
ON public.contact_inquiries(user_id);


-- =========================================
-- 03. UPDATED AT TRIGGER
-- =========================================

CREATE TRIGGER set_contact_inquiries_updated_at

BEFORE UPDATE
ON public.contact_inquiries

FOR EACH ROW

EXECUTE FUNCTION public.set_updated_at();


-- =========================================
-- 04. ROW LEVEL SECURITY
-- =========================================

ALTER TABLE public.contact_inquiries
ENABLE ROW LEVEL SECURITY;


-- =========================================
-- 05. DATABASE PERMISSIONS
-- =========================================

REVOKE ALL
ON public.contact_inquiries
FROM PUBLIC, anon, authenticated;

GRANT INSERT (
    id,
    name,
    email,
    phone,
    category,
    subject,
    message,
    consent
)
ON public.contact_inquiries
TO anon, authenticated;

GRANT SELECT, DELETE
ON public.contact_inquiries
TO authenticated;

GRANT UPDATE (
    status,
    admin_notes
)
ON public.contact_inquiries
TO authenticated;


-- =========================================
-- 06. PUBLIC SUBMISSION POLICY
-- =========================================

CREATE POLICY "Visitors can submit inquiries"

ON public.contact_inquiries

FOR INSERT

TO anon, authenticated

WITH CHECK (

    user_id IS NOT DISTINCT FROM
        (SELECT auth.uid())

    AND status = 'new'

    AND admin_notes = ''

    AND consent = true

);


-- =========================================
-- 07. ADMIN READ POLICY
-- =========================================

CREATE POLICY "Admins can view inquiries"

ON public.contact_inquiries

FOR SELECT

TO authenticated

USING (
    (SELECT public.is_admin())
);


-- =========================================
-- 08. ADMIN UPDATE POLICY
-- =========================================

CREATE POLICY "Admins can update inquiries"

ON public.contact_inquiries

FOR UPDATE

TO authenticated

USING (
    (SELECT public.is_admin())
)

WITH CHECK (
    (SELECT public.is_admin())
);


-- =========================================
-- 09. ADMIN DELETE POLICY
-- =========================================

CREATE POLICY "Admins can delete inquiries"

ON public.contact_inquiries

FOR DELETE

TO authenticated

USING (
    (SELECT public.is_admin())
);

COMMIT;
