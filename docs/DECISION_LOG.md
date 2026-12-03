# Decision Log & Architecture Decision Records (ADRs): PropSpace

This document logs architectural decisions, technical justifications, trade-offs, and pending decisions requiring stakeholder approval.

---

## 1. Confirmed Architecture Decision Records (ADRs)

### ADR-001: Technology Stack Selection
- **Status:** **Proposed / Recommended**
- **Context:** PropSpace requires rapid development, reactive UI for complex structural trees, real-time messaging, relational data integrity, and strict access control without heavy devops overhead.
- **Decision:** Select **React 18+, TypeScript, Vite, Supabase, and PostgreSQL**.
- **Consequences:**
  - *Positive:* Out-of-the-box JWT authentication, auto-generated PostgREST APIs, native Row Level Security (RLS), real-time WebSocket change-data-capture, and S3-compatible file storage. Eliminates the need to maintain a separate Node.js server for standard CRUD operations.
  - *Negative:* Tighter coupling to Supabase ecosystem, mitigated by standard PostgreSQL schemas and portable SQL procedures.

---

### ADR-002: Dynamic Property Modeling Strategy (Recursive Adjacency Tree vs. Table Per Archetype)
- **Status:** **Accepted**
- **Context:** PropSpace must natively model PGs (Floors $\rightarrow$ Rooms $\rightarrow$ Beds), Residential (Flats), and Commercial (Shops/Offices) without code changes when new physical layouts are introduced.
- **Alternatives Considered:**
  1. *Table-per-type:* Create separate `pg_rooms`, `pg_beds`, `residential_flats`, `commercial_shops` tables.
  2. *Single generic JSON blob:* Store all structural hierarchy in a single `properties.structure` JSONB column.
  3. *Recursive Adjacency Node Table:* Single `property_nodes` table with `parent_node_id`, `node_type`, and `is_leaf` flags.
- **Decision:** Adopt **Option 3 (Recursive Adjacency Node Table with `node_type` and JSONB `metadata`)**.
- **Consequences:**
  - *Positive:* Unified querying, single occupancy status toggle, single foreign key target for tenant assignment and messaging context, while maintaining relational integrity.
  - *Trade-off:* Requires client-side tree reconstruction or recursive CTEs in PostgreSQL, which are fast and well-understood.

---

### ADR-003: Direct In-App Messaging Architecture (Supabase Realtime vs. Third-Party Chat SaaS)
- **Status:** **Accepted**
- **Context:** Users need context-aware chat (tied to listings/roommate posts) with instant message delivery.
- **Decision:** Utilize **Supabase Realtime over Postgres change data capture (CDC)** combined with `conversation_threads` and `messages` tables.
- **Consequences:**
  - *Positive:* Zero additional service subscriptions (Stream, SendBird, Twilio); complete data ownership; direct relational foreign keys to properties and users; RLS enforcement on message reads/writes.
  - *Trade-off:* Does not provide out-of-the-box voice/video calling (which is out of scope anyway).

---

### ADR-004: Identity & Property Verification Mechanism (Manual Document Review Pipeline vs. External KYC / DigiLocker)
- **Status:** **Accepted (Strict Scope Requirement)**
- **Context:** Platform trust requires authenticating property ownership and user identities, but external KYC APIs (DigiLocker, Onfido) introduce regulatory overhead, external API costs, and friction.
- **Decision:** Implement an **internal secure document upload and admin review workflow**. Owners upload utility bills or deeds to a private S3 bucket; admins approve or reject listings via an internal review queue.
- **Consequences:**
  - *Positive:* Zero recurring third-party API costs; privacy-friendly; completely self-contained.
  - *Trade-off:* Requires platform administrators to manually review submissions.

---

### ADR-005: Strict Scope Boundary (No AI, No Mobile Apps, No Payment Gateway)
- **Status:** **Accepted (Strict Scope Requirement)**
- **Context:** Avoiding scope creep during initial MVP development.
- **Decision:** Exclude AI conversational assistants, native mobile apps, and online payment gateways from Phase 1. PropSpace is strictly a responsive web application for discovery, structural modeling, communication, and inventory tracking.
- **Consequences:**
  - Keeps development velocity high, minimizes security and compliance surface area (no PCI-DSS or financial transaction handling), and delivers core product differentiation first.

---

### ADR-006: Domain-Driven Modular Frontend Structure
- **Status:** **Accepted**
- **Context:** Large monolithic frontend apps suffer from tight coupling when all components or hooks are dumped in single top-level folders.
- **Decision:** Organize `src/` into explicit **domain modules** (`auth`, `property-builder`, `property-management`, `discovery`, `verification`, `messaging`, `roommates`, `notifications`) with a shared UI primitive layer (`shared/`).
- **Consequences:**
  - High cohesion, clear code ownership, easy onboarding, and simple refactoring.

---

## 2. Decisions Requiring Stakeholder Approval

The following architectural and product decisions are prepared for your review and require confirmation before proceeding to Phase 0 implementation:

### 1. Pricing Assignment Strategy in Dynamic Property Trees
- **Question:** Should leaf-node sub-units (beds, flats, shops) strictly declare their own price, or should parent units (floors or rooms) automatically divide prices among child nodes if not explicitly overridden?
- **Recommendation:** **Allow both.** Leaf nodes default to inheriting parent unit rent divided by capacity, but permit manual override per leaf node (e.g., Bed A by the window can have a ₹1,000 premium).

### 2. Multi-Role User Account Model
- **Question:** Should a user register as either an "Owner" OR "Seeker" exclusively, or should every account be a unified profile that can switch between "Owner Mode" and "Seeker Mode" via a navigation toggle?
- **Recommendation:** **Unified Profile with Mode Switcher.** Many property owners also look for properties or roommates in other cities; forcing separate accounts creates friction.

### 3. Contact Detail Visibility Policy
- **Question:** Should owner phone numbers and email addresses ever be publicly visible on listing cards, or should all communication be restricted to in-app messaging?
- **Recommendation:** **In-App Messaging Default.** Keep contact numbers masked by default to protect owner privacy and encourage platform engagement. Allow owners to selectively share phone numbers in chat threads.

### 4. Admin Portal Packaging
- **Question:** Should the Admin verification screens be packaged within the same web application protected by `role = 'admin'` guards, or should a completely separate admin repository/app be created?
- **Recommendation:** **Same application bundle with code splitting.** Lazy-load `/admin/*` routes to avoid increasing seeker/owner bundle size while simplifying deployment and shared type usage.

