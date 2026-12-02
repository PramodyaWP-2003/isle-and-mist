
# Isle & Mist Database

## Database Platform

Supabase PostgreSQL

## Database Tables

- profiles
- destinations
- destination_images
- destination_attractions
- destination_activities
- destination_tips
- favorites
- saved_trips

## Database Setup

For a new Supabase project:

1. Execute migrations/001_initial_schema.sql.
2. Execute seed.sql.
3. Verify all eight database tables.
4. Verify Row Level Security policies.

## Security

- Supabase Authentication
- Row Level Security
- Administrator role checking
- User-specific data access
- Public access to published destinations only
- Restricted profile role modification

## Environment Variables

VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY

Never commit database passwords, secret keys
or service_role keys.

## Current Status

Step 20 - Database Design and Configuration.

Frontend integration, administrator authentication
and image storage will be implemented in later steps.
