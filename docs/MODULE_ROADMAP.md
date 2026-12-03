# Module Roadmap & Phased Implementation Plan: PropSpace

This roadmap outlines the sequential, dependency-controlled development lifecycle for PropSpace.

---

## 1. Phased Delivery Roadmap

```mermaid
flowchart TD
    S1[Stage 1: Seeker / Owner Mode Switching & Shell<br>COMPLETED] --> S2[Stage 2: Dynamic Property Builder<br>COMPLETED]
    S2 --> S3[Stage 3: Trust & Verification Workflows<br>CURRENT / UPCOMING]
    S3 --> S4[Stage 4: In-App Messaging & Notifications<br>PLANNED]
    S4 --> S5[Stage 5: Roommate Matchmaking Hub<br>PLANNED]
    S5 --> S6[Stage 6: Persistence & Staged Production Release<br>PLANNED]
```

---

## 2. Stage Breakdown & Execution Status

### Stage 1: Mode Switching & Owner Interface Foundation
- **Status:** **COMPLETED**
- **Objectives:** Dual-mode architecture (Seeker Mode vs. Owner Mode) within a unified account.
- **Completed Deliverables:**
  - `AppMode = 'seeker' | 'owner'` typing and hash-based navigation synchronization.
  - Mode-aware header with Seeker navigation (`Home`, `Explore`, `Roommates`, `Messages`, `Profile`) and Owner navigation (`Dashboard`, `My Properties`, `Add Property`, `Inquiries`).
  - Owner onboarding activation modal ("List your property").
  - Owner Dashboard metrics ribbon and My Properties expandable inventory matrix with live status toggles.
  - Seamless route persistence in `localStorage` across page reloads and browser back/forward buttons.

### Stage 2: Dynamic Property Builder
- **Status:** **COMPLETED**
- **Objectives:** Replace the Add Property preview shell with a functional, 5-step structural configuration wizard.
- **Completed Deliverables:**
  - Pure structure generator library (`generatePropertyUnits`, validation rules, pricing calculations).
  - 5-Step guided wizard (`DynamicPropertyBuilder.tsx`):
    1. *Basic Details:* Property title, archetype selector, address, city, description.
    2. *Structure Configuration:* PGs (Floors $\rightarrow$ Rooms $\rightarrow$ Beds), Residential (Flats), Commercial (Shops/Offices) with live unit counts and customizable names.
    3. *Pricing:* Base monthly rent and deposit with individual unit-level pricing matrix.
    4. *Amenities & Policies:* Furnishing status, gender preferences, and curated infrastructure checkboxes.
    5. *Review & Save:* Pre-publish review card and instant persistence to local inventory.
  - Automated test runner (`scripts/test-generator.mjs`) passing all 5 acceptance test suites.
  - Full synchronization with My Properties, Owner Dashboard, and Seeker Explore catalog.

### Stage 3: Trust, Verification & Fraud Prevention (Next Stage)
- **Status:** **UPCOMING / READY FOR APPROVAL**
- **Objectives:** Establish marketplace trust through administrative review of ownership proofs and identity credentials.
- **Planned Deliverables:**
  - Secure document upload interface for landlords (property tax receipts, electricity bills, title deeds).
  - Review status lifecycle: `unverified` $\rightarrow$ `pending` $\rightarrow$ `verified` $\rightarrow$ `rejected`.
  - Administrative moderation queue (`#/admin/verifications`) with side-by-side document comparison and rejection categorization.
  - Community listing reporting system for suspicious token advance demands or photo fraud.
  - DigiLocker formal integration feasibility and compliance evaluation.

### Stage 4: In-App Messaging & Contextual Inquiry Threads
- **Status:** **PLANNED**
- **Objectives:** Enable direct, secure communication between seekers and property owners.
- **Planned Deliverables:**
  - Listing-anchored conversation threads (`conversation_threads`) referencing exact unit/bed IDs.
  - Direct message streams with sender/receiver alignment and timestamps.
  - Notification engine with unread counter badges.

### Stage 5: Roommate Matchmaking Hub
- **Status:** **PLANNED**
- **Objectives:** Support flatmate discovery and lifestyle compatibility filtering.
- **Planned Deliverables:**
  - Roommate discovery feed (`#/roommates`) with dual views ("Has Room" vs. "Needs Room").
  - Lifestyle compatibility criteria: diet, smoking/drinking tolerance, work schedule, pet friendliness.

### Stage 6: Persistence, Backend Integration & Production Release
- **Status:** **PLANNED**
- **Objectives:** Connect PostgreSQL via Supabase, enforce Row Level Security, and deploy to Vercel upon explicit stakeholder approval.
- **Planned Deliverables:**
  - Supabase database schema migrations matching `docs/DATABASE_DESIGN.md`.
  - Row Level Security (RLS) policies for user data isolation.
  - Verified GitHub milestone push to `https://github.com/DExTER035/Propspace`.
  - Staged Vercel production deployment.

---

## 3. Known Limitations of Current Implementation

1. **Local State Persistence:** Stage 2 properties persist in the browser's `localStorage` (`propspace_custom_properties`). Remote cloud persistence (Supabase PostgreSQL) is scheduled for Stage 6.
2. **Document Uploading:** In Stage 2, property photos and proof documents use preset stock URLs; private S3 document storage buckets will be wired during Stage 3.
3. **In-App Messaging:** Inquiry submissions on properties record immediate feedback and simulate lead generation on the dashboard, but do not yet dispatch WebSockets or store chat history.
