# System Architecture: PropSpace

## 1. High-Level System Architecture

PropSpace is engineered as a modern, domain-driven web application utilizing a Jamstack architecture backed by a comprehensive Backend-as-a-Service (BaaS) and relational database infrastructure.

```mermaid
flowchart TB
    subgraph Client["Client Tier (Web Browser)"]
        UI["React 18 + Vite SPA"]
        TS["TypeScript Engine"]
        State["State Layer: Zustand (Client) + TanStack Query (Server Cache)"]
        RealtimeClient["Supabase Realtime Client (WebSockets)"]
    end

    subgraph CDN["Edge & Delivery Tier"]
        StaticCDN["Static Asset CDN (HTML/JS/CSS)"]
        MediaCDN["Supabase Storage CDN (Property Images & Docs)"]
    end

    subgraph Backend["Platform & Services Tier (Supabase)"]
        AuthSvc["Supabase Auth (JWT, RBAC)"]
        PostgREST["PostgREST API Engine"]
        WSServer["Realtime Server (WebSocket Engine)"]
        StorageSvc["Supabase Storage Service (S3-Compatible)"]
    end

    subgraph Database["Data Tier (PostgreSQL)"]
        PG[(PostgreSQL Relational DB)]
        RLS["Row Level Security (RLS) Engine"]
        Triggers["Database Triggers & Functions (PL/pgSQL)"]
        StorageTables["Storage Buckets: property-media & verification-docs"]
    end

    UI --> StaticCDN
    UI --> AuthSvc
    UI --> PostgREST
    RealtimeClient --> WSServer
    UI --> StorageSvc
    StorageSvc --> MediaCDN

    AuthSvc --> PG
    PostgREST --> RLS --> PG
    WSServer --> Triggers --> PG
    StorageSvc --> StorageTables
```

---

## 2. Technology Stack & Rationale

| Layer | Selected Technology | Technical Justification |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 18+ (TypeScript)** | Industry standard component-based architecture; rich ecosystem; robust support for complex interactive UI trees (Dynamic Property Builder). |
| **Build Tool & Bundler** | **Vite** | Sub-second Hot Module Replacement (HMR), optimized Rollup production bundling, native ESM support. |
| **Styling & Design System** | **Tailwind CSS + Lucide Icons** | Utility-first styling eliminating CSS bloat; highly responsive flex/grid controls for complex layout matrices. |
| **Server State & Caching** | **TanStack Query (React Query v5)** | Declarative data fetching, automatic caching, deduplication, background invalidation, and optimistic updates for unit status toggling. |
| **Client UI State** | **Zustand** | Minimalist, unopinionated client store for wizard progress, active chat selection, and temporary filter states without boilerplate. |
| **Client Routing** | **React Router (v6/v7)** | Standard nested routing, layout routes, protected route guards (`OwnerRoute`, `AdminRoute`, `AuthRoute`). |
| **Backend & BaaS** | **Supabase** | Integrated open-source platform providing managed PostgreSQL, JWT Auth, Row Level Security, S3-compatible Storage, and Realtime WebSockets. |
| **Primary Database** | **PostgreSQL 15+** | Rock-solid relational integrity, JSONB support for dynamic node configurations, recursive CTEs for tree queries, and declarative RLS. |
| **Validation Layer** | **Zod** | TypeScript-first schema validation shared between form inputs and API payloads. |

---

## 3. Domain-Based Frontend Architecture

The frontend application follows a **Domain-Driven Modular Structure**. Code is grouped by business domain rather than generic technical roles, ensuring high cohesion, maintainability, and clear separation of concerns.

```
src/
├── app/                              # Application bootstrap & global providers
│   ├── App.tsx                       # Root component with providers
│   ├── main.tsx                      # Entry point
│   ├── routes.tsx                    # Route definitions and guards
│   └── styles/                       # Global Tailwind and font styles
│
├── domains/                          # Business Bounded Contexts
│   ├── auth/                         # Authentication & Profiles domain
│   │   ├── api/                      # Supabase auth queries & mutators
│   │   ├── components/               # LoginForm, RegisterForm, RoleSelector
│   │   ├── hooks/                    # useAuth, useSession, useRole
│   │   ├── types/                    # User, Profile, AuthCredentials
│   │   └── pages/                    # LoginPage, RegisterPage, OnboardingPage
│   │
│   ├── property-builder/             # Dynamic Property Builder (Core Engine)
│   │   ├── api/                      # Builder save, draft, tree mutations
│   │   ├── components/               # TreeBuilder, NodeItem, QuickGenerator, HierarchyVisualizer
│   │   ├── hooks/                    # usePropertyTree, useNodeMutation
│   │   ├── types/                    # PropertyNode, StructureTree, BuilderDraft
│   │   └── pages/                    # CreatePropertyPage, EditStructurePage
│   │
│   ├── property-management/          # Landlord & PG Manager Dashboard
│   │   ├── api/                      # Inventory queries, occupancy toggles
│   │   ├── components/               # OccupancyMatrix, UnitStatusToggle, TenantAssignDrawer
│   │   ├── hooks/                    # useInventoryStatus, useOccupancySummary
│   │   └── pages/                    # OwnerDashboardPage, PropertyInventoryPage
│   │
│   ├── discovery/                    # Listings, Search & Exploration
│   │   ├── api/                      # Filtered search queries, property details
│   │   ├── components/               # SearchBar, FilterSidebar, PropertyCard, StructuralUnitExplorer
│   │   ├── hooks/                    # usePropertySearch, usePropertyDetails
│   │   └── pages/                    # ExplorePage, PropertyDetailPage
│   │
│   ├── verification/                 # Document Verification & Trust Badges
│   │   ├── api/                      # Document upload, admin review RPCs
│   │   ├── components/               # DocumentUploader, VerificationBadge, AdminReviewModal
│   │   ├── hooks/                    # useVerificationStatus, useAdminQueue
│   │   └── pages/                    # VerificationCenterPage, AdminVerificationPage
│   │
│   ├── messaging/                    # In-App Direct Chat
│   │   ├── api/                      # Threads, messages, Supabase Realtime channel
│   │   ├── components/               # ChatThreadList, MessageStream, ContextListingHeader
│   │   ├── hooks/                    # useChatThreads, useChatMessages, useRealtimeChat
│   │   └── pages/                    # MessagesPage
│   │
│   ├── roommates/                    # Roommate Search & Matchmaking
│   │   ├── api/                      # Roommate requests queries and posts
│   │   ├── components/               # RoommateCard, LifestyleFilter, RoommateRequestForm
│   │   ├── hooks/                    # useRoommateFeed, useRoommatePost
│   │   └── pages/                    # RoommateHubPage, CreateRoommateRequestPage
│   │
│   └── notifications/                # Alert & Notification popover
│       ├── api/                      # Unread queries, mark-as-read mutator
│       ├── components/               # NotificationBell, NotificationList
│       └── hooks/                    # useNotifications, useRealtimeNotifications
│
├── shared/                           # Cross-cutting primitives & UI system
│   ├── components/                   # Button, Input, Modal, Badge, Dropdown, Table, Card
│   ├── hooks/                        # useDebounce, useMediaQuery, useToast
│   ├── layouts/                      # AppLayout, AuthLayout, DashboardLayout, AdminLayout
│   ├── lib/                          # supabaseClient.ts, queryClient.ts, formatters.ts
│   └── types/                        # common.ts, api.ts, pagination.ts
```

---

## 4. Backend & Database Architecture (Supabase & PostgreSQL)

### 4.1 PostgREST & Direct Data Access
PropSpace leverages Supabase's auto-generated PostgREST layer for high-performance CRUD queries directly from the client, backed by PostgreSQL **Row Level Security (RLS)**. This eliminates boilerplate Node.js/Express proxy controllers for basic queries while maintaining enterprise-grade authorization at the database kernel.

### 4.2 Database Triggers & Stored Procedures (RPCs)
Complex operations that require atomic transactions or elevated permissions are implemented as PostgreSQL stored procedures:
- `create_property_with_hierarchy(payload jsonb)`: Atomically inserts the root property, builds recursive unit nodes, attaches default amenities, and enqueues a verification log.
- `toggle_unit_occupancy(node_id uuid, target_status text, tenant_meta jsonb)`: Atomically updates unit availability and logs tenant historical assignment.
- `create_inquiry_thread(property_id uuid, node_id uuid, initial_message text)`: Guarantees idempotency when initiating communication between a seeker and owner.

### 4.3 Supabase Realtime WebSocket Channels
Direct messaging and instant alert notifications utilize PostgreSQL Change Data Capture (CDC) broadcast via Supabase Realtime:
- Channel `thread:<thread_id>`: Broadcasts new `messages` inserts to participants.
- Channel `user-notifications:<user_id>`: Broadcasts notifications when inquiries or status changes occur.

### 4.4 Supabase Storage Buckets
1. `property-media` (Public Bucket):
   - Stores photos, exterior shots, room photos, and floorplans.
   - Publicly readable over CDN; writes restricted to property owner via RLS.
2. `verification-documents` (Private Encrypted Bucket):
   - Stores sensitive ownership proofs (electricity bills, title deeds, tax receipts) and identity documents.
   - Strictly private: Read access granted exclusively to the uploading owner and verified Admins via signed URLs.

---

## 5. Security & Boundary Constraints

1. **Web-Only Sandbox:**
   The entire application is tailored for modern web browsers (Chrome, Firefox, Safari, Edge) with full responsive support across desktop, tablet, and mobile viewport breakpoints.
2. **No AI Assistant Subsystem:**
   Search is deterministic (SQL full-text and indexed filters); no LLM vector stores or conversational bots are connected.
3. **No In-App Payment Gateway:**
   Transactional financial operations (rent collection, deposits) are conducted offline or through external bank transfers between tenants and owners. The platform tracks booking status (`reserved`, `occupied`) without handling money.
4. **No Third-Party KYC / DigiLocker:**
   Verification is handled internally via manual review of uploaded documents by platform administrators.

