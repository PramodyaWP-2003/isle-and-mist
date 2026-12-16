
BEGIN;

-- Index for email-based submission checks.

CREATE INDEX IF NOT EXISTS
contact_inquiries_email_created_idx

ON public.contact_inquiries (
    lower(email),
    created_at DESC
);


-- Server-side submission protection.

CREATE OR REPLACE FUNCTION
public.enforce_contact_rate_limit()

RETURNS TRIGGER

LANGUAGE plpgsql

SECURITY DEFINER

SET search_path = ''

AS $function$

DECLARE

    recent_email_count INTEGER;

    daily_email_count INTEGER;

    recent_user_count INTEGER;

    daily_user_count INTEGER;

BEGIN

    NEW.email := lower(trim(NEW.email));

    NEW.name := trim(NEW.name);

    NEW.subject := trim(NEW.subject);

    NEW.message := trim(NEW.message);


    -- Serialize submissions for the same email.

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'contact-email:' || NEW.email,
            0
        )
    );


    -- Serialize submissions for the same account.

    IF NEW.user_id IS NOT NULL THEN

        PERFORM pg_catalog.pg_advisory_xact_lock(
            pg_catalog.hashtextextended(
                'contact-user:' ||
                NEW.user_id::text,
                0
            )
        );

    END IF;


    -- Reject repeated identical messages.

    IF EXISTS (

        SELECT 1

        FROM public.contact_inquiries

        WHERE lower(email) = NEW.email

        AND lower(trim(subject)) =
            lower(NEW.subject)

        AND lower(trim(message)) =
            lower(NEW.message)

        AND created_at >=
            now() - interval '15 minutes'

    ) THEN

        RAISE EXCEPTION
            'CONTACT_DUPLICATE'

            USING ERRCODE = 'P0001';

    END IF;


    -- Email-based rate limits.

    SELECT COUNT(*)

    INTO recent_email_count

    FROM public.contact_inquiries

    WHERE lower(email) = NEW.email

    AND created_at >=
        now() - interval '15 minutes';


    SELECT COUNT(*)

    INTO daily_email_count

    FROM public.contact_inquiries

    WHERE lower(email) = NEW.email

    AND created_at >=
        now() - interval '24 hours';


    IF recent_email_count >= 3

        OR daily_email_count >= 10

    THEN

        RAISE EXCEPTION
            'CONTACT_RATE_LIMIT'

            USING ERRCODE = 'P0001';

    END IF;


    -- Account-based rate limits.

    IF NEW.user_id IS NOT NULL THEN

        SELECT COUNT(*)

        INTO recent_user_count

        FROM public.contact_inquiries

        WHERE user_id = NEW.user_id

        AND created_at >=
            now() - interval '15 minutes';


        SELECT COUNT(*)

        INTO daily_user_count

        FROM public.contact_inquiries

        WHERE user_id = NEW.user_id

        AND created_at >=
            now() - interval '24 hours';


        IF recent_user_count >= 3

            OR daily_user_count >= 10

        THEN

            RAISE EXCEPTION
                'CONTACT_RATE_LIMIT'

                USING ERRCODE = 'P0001';

        END IF;

    END IF;


    RETURN NEW;

END;

$function$;


-- Prevent direct execution by public users.

REVOKE ALL

ON FUNCTION
public.enforce_contact_rate_limit()

FROM PUBLIC, anon, authenticated;


-- Install database trigger.

DROP TRIGGER IF EXISTS
contact_inquiry_rate_limit

ON public.contact_inquiries;


CREATE TRIGGER contact_inquiry_rate_limit

BEFORE INSERT

ON public.contact_inquiries

FOR EACH ROW

EXECUTE FUNCTION
public.enforce_contact_rate_limit();


COMMIT;
