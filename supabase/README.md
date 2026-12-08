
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
## Experience Management System – Step 27

### Database migrations

- `003_experience_management.sql` – Creates experience tables, relationships, indexes and Row Level Security policies.
- `004_experience_storage_and_save.sql` – Configures experience image storage and the atomic experience save function.
- `005_experience_slug_constraint.sql` – Prevents the reserved `all` experience slug.

### Database tables

- `experiences`
- `experience_activities`
- `experience_tips`
- `experience_destinations`

### Storage

Bucket: `experience-images`

Supported image formats: JPEG, PNG and WebP.

Maximum file size: 5 MB.

Storage path structure: `<experience-uuid>/cover/<generated-uuid>.<extension>`

The bucket is public for image delivery. Storage management operations are restricted to administrators.

### Administrator functionality

- Create, read, update and delete experiences.
- Manage publication and featured status.
- Upload, replace and remove cover images.
- Manage activities, travel tips and recommended destinations.
- Search, filter and sort experiences.

### Public website integration

Published experiences are retrieved dynamically from Supabase and displayed on the Home Page, Experiences Page, Experience Details Modal and Trip Planner.

The Home Page displays a maximum of six published featured experiences.

### Security

- Row Level Security protects experience records and related tables.
- Guests and travelers can read published experiences.
- Only administrators can manage experience records.
- The `save_experience` RPC validates administrator authorization.
- Experience content and relationships are saved atomically.
- Storage uploads and database saves are separate operations.

### Legacy data migration

The original six Isle & Mist experiences were migrated from static JavaScript data into Supabase.

The temporary migration utility was removed after migration and verification.