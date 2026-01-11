# VetCare Project Structure

## Folder Structure Overview

This project follows a standard React Feature-based architecture.

```
/
├── metadata.json       # App details
├── index.html          # Entry HTML (Tailwind CDN)
├── index.tsx           # Entry JS
├── App.tsx             # Main Layout & Routing Logic
├── types.ts            # Global TypeScript Interfaces (User, Doctor, etc.)
├── constants.ts        # Mock Data & Global Constants
├── schema.sql          # PostgreSQL Database Schema (Phase 1)
├── components/         # Reusable UI Components
│   ├── Navbar.tsx      # Top Navigation
│   ├── DoctorCard.tsx  # Doctor display card (Shared in Landing/Search)
│   └── Hero.tsx        # (Integrated into LandingPage for this phase)
└── pages/              # Main Page Views
    ├── LandingPage.tsx # Home page with Search & Hero
    └── SearchPage.tsx  # Search results with side filters
```

## Current Progress (Phase 1 & 2 Start)

1.  **Database Schema**: Defined in `schema.sql`. Includes Users, Doctors, Pets, Appointments.
2.  **Frontend Shell**: `App.tsx` handles simple navigation state.
3.  **Landing Page**: Implemented with Hero, Search Bar, and Featured Doctors.
4.  **Search Page**: Implemented with Specialty Filters and Doctor Cards.

## Next Steps

1.  **Doctor Profile**: Detailed view + Time Slot Picker.
2.  **Dashboards**: Client and Doctor views.
3.  **Booking Logic**: State management for the booking flow.
