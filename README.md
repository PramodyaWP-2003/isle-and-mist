## Tour Package Management – Phase 02

Isle & Mist includes a dynamic tour package management system powered by React, Supabase PostgreSQL and Supabase Storage.

### Administrator Features

- Create, edit and delete tour packages.
- Manage published and draft packages.
- Manage featured tour packages.
- Configure pricing and travel duration.
- Manage day-by-day itineraries.
- Manage highlights, inclusions and exclusions.
- Associate packages with destinations.
- Upload, replace and remove cover images.
- Search, filter and sort tour packages.

### Public Features

- Dynamic featured tour packages.
- Dynamic tour package listing and details pages.
- Search and category filtering.
- Price sorting and estimation.
- Related destinations and recommended packages.
- Interactive Trip Planner integration.

### Database Architecture

The tour package management system uses six relational database tables:

- `tour_packages`
- `tour_package_highlights`
- `tour_package_itinerary`
- `tour_package_inclusions`
- `tour_package_exclusions`
- `tour_package_destinations`

### Security

- Supabase Row Level Security (RLS).
- Administrator role-based authorization.
- Protected administrator routes.
- Atomic package saving using PostgreSQL RPC.
- Client-side and backend data validation.
- Public access to published packages only.

### Image Storage

Tour package cover images are stored in the `tour-package-images` Supabase Storage bucket.

- Supported formats: JPEG, PNG and WebP.
- Maximum image size: 5 MB.
- Administrator-only image management.
- Public cover image URLs.
- Automatic best-effort cleanup of replaced and removed images.

### Database Migrations

- `006_tour_package_management.sql`
- `007_tour_package_storage_and_save.sql`

### Integrated Technologies

React, Vite, Tailwind CSS, Framer Motion, React Router, Supabase Authentication, PostgreSQL and Supabase Storage.


## User Dashboard and Personal Travel Management

### Saved Trips

- Generate personalized travel itineraries.
- Save, view, edit and delete travel plans.
- Store authenticated user trips in Supabase.
- Access saved trips across different devices.
- Support guest trips using browser LocalStorage.

### Favorite Destinations

- Add and remove favorite destinations.
- Store authenticated user favorites in Supabase.
- Display favorite destinations in the user dashboard.
- Support guest favorites using LocalStorage.

### User Dashboard

- Personal travel statistics.
- Saved trip management.
- Favorite destination management.
- User profile management.
- Recent travel activity.

### Data Security

- Supabase Authentication.
- PostgreSQL Row Level Security (RLS).
- User-specific database access.
- Protected dashboard routes.
- Account-specific data separation.


## Contact and Inquiry Management

### Public Contact Form

- Responsive contact form.
- Guest and authenticated user submissions.
- Client-side and database-level validation.
- Unique inquiry reference numbers.
- Submission loading and error handling.
- Contact information consent.
- Persistent inquiry storage using Supabase.

### Administrator Inquiry Management

- View submitted customer inquiries.
- Search by name, email, subject and reference.
- Filter inquiries by status and category.
- View customer messages and contact information.
- Update inquiry statuses.
- Add private administrator notes.
- Delete inquiries with confirmation.
- View inquiry management statistics.

### Inquiry Status Workflow

- New
- In Progress
- Resolved
- Closed

### Security

- PostgreSQL Row Level Security (RLS).
- Administrator-only inquiry retrieval.
- Restricted database permissions.
- Protected administrator routes.
- Database-level input constraints.

### Current Limitations

- Automatic email notifications are not implemented.
- Automatic email replies are not implemented.
- Production spam protection and rate limiting
  require additional implementation.
