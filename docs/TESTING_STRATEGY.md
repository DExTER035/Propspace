# Testing Strategy & Quality Assurance: PropSpace

## 1. Quality Philosophy & The Testing Pyramid

PropSpace enforces a multi-tier testing strategy ensuring data integrity, strict access control enforcement, and smooth user experiences across dynamic structural operations.

```
                    ▲
                   / \
                  /   \
                 / E2E \         ~10% (Critical User Journeys: Playwright)
                /───────\
               /  Integ  \       ~30% (Component & Hook Integration: RTL + MSW)
              /───────────\
             /  Unit / RLS \     ~60% (Tree Algorithms, Zod Schemas, pgTAP RLS)
            /───────────────\
```

---

## 2. Testing Frameworks & Tooling

| Testing Scope | Framework / Tool | Purpose |
| :--- | :--- | :--- |
| **Unit Testing & Runners** | **Vitest** | Blazing-fast Vite-native unit test execution with full ESM & TypeScript support. |
| **Component Testing** | **React Testing Library (@testing-library/react)** | User-centric DOM testing focusing on behavior over implementation details. |
| **Network & API Mocking** | **MSW (Mock Service Worker)** | Deterministic mocking of Supabase PostgREST endpoints during unit and integration runs. |
| **End-to-End (E2E) Testing** | **Playwright** | Cross-browser automated browser testing across desktop, tablet, and mobile viewports. |
| **Database & RLS Testing** | **pgTAP / Supabase CLI local harness** | Direct verification that PostgreSQL Row Level Security policies cannot be circumvented. |
| **Schema & Payload Validation** | **Zod Typecheck Tests** | Ensures runtime form payloads strictly conform to database expectations. |

---

## 3. Scope of Testing by Tier

### 3.1 Unit Testing (Domain Logic & Algorithms)
1. **Dynamic Property Tree Engine:**
   - Transforming flat database rows into nested UI trees (`flatToTree()`).
   - Transforming modified UI trees into atomic database batch mutations (`treeToFlat()`).
   - Quick-generation macro algorithms (e.g., generating 3 floors $\times$ 4 rooms $\times$ 2 beds).
   - Price inheritance computations (leaf-node overrides vs. floor-level defaults).
2. **Validation Schemas (Zod):**
   - Validating valid vs. invalid phone numbers, postal codes, and rent ranges.
   - Rejecting property submissions with zero leaf units.
   - Enforcing valid enum values for `node_type`, `occupancy_status`, and `lifestyle_preferences`.
3. **Formatters & Utility Functions:**
   - Currency display (INR ₹ formatting with thousand separators).
   - Date relative humanizers (*"Posted 2 hours ago"*, *"Move-in by Nov 15"*).

### 3.2 Component & Integration Testing
1. **Dynamic Property Builder Wizard:**
   - Multi-step state persistence (moving from Step 1 through Step 5 without losing entered node data).
   - Adding a Floor $\rightarrow$ Adding a Room $\rightarrow$ Adding Beds $\rightarrow$ Confirming accurate tree render.
   - Deleting a parent node and confirming cascade removal of children with confirmation dialog.
2. **Property Management Matrix:**
   - Clicking occupancy toggle dropdown (e.g., `available` $\rightarrow$ `occupied`) triggers optimistic UI update and dispatches expected mutation.
   - Handling network failure gracefully with toast notification and state rollback.
3. **Discovery & Search Filters:**
   - Typing in location input triggers debounced search query.
   - Toggling "Verified Only" filters out listings without the verified badge.
   - Selecting "PG" property type shows "Bed Sharing" sub-filters; selecting "Commercial" hides them.
4. **In-App Messaging Stream:**
   - Message list rendering with correct alignment (sender right, recipient left).
   - Submitting message clears input box and renders optimistic message bubble.
   - Simulating incoming Supabase Realtime broadcast appends new message to the active thread.

### 3.3 End-to-End (E2E) Critical Flows (Playwright)
- **Scenario E2E-1 (Owner Journey):**
  Sign in as Owner $\rightarrow$ Launch Property Builder $\rightarrow$ Configure 2-Floor PG with 4 beds $\rightarrow$ Upload photos $\rightarrow$ Upload verification deed $\rightarrow$ Publish listing $\rightarrow$ Verify listing displays on Management Dashboard.
- **Scenario E2E-2 (Seeker Discovery to Inquiry):**
  Sign in as Seeker $\rightarrow$ Search "Bangalore" $\rightarrow$ Filter by PG $\rightarrow$ Open Property Detail $\rightarrow$ Expand Floor 1, Room 101 $\rightarrow$ Select Bed 101-A $\rightarrow$ Click "Inquire" $\rightarrow$ Send message $\rightarrow$ Verify thread exists in `/messages`.
- **Scenario E2E-3 (Roommate Matchmaking):**
  Sign in as Seeker $\rightarrow$ Navigate to Roommate Hub $\rightarrow$ Post "Need a Flat in Indiranagar" with vegetarian lifestyle tag $\rightarrow$ Verify card appears in public feed $\rightarrow$ Sign in as second user and send message to post author.
- **Scenario E2E-4 (Admin Moderation):**
  Sign in as Admin $\rightarrow$ Navigate to `/admin/verifications` $\rightarrow$ Open pending property deed $\rightarrow$ Click "Approve" $\rightarrow$ Verify public listing now exhibits green verified badge.

### 3.4 Security & Row Level Security (RLS) Testing
- **Test SEC-1 (Tenant Isolation):** Seeker A attempts to update `property_nodes` belonging to Owner B $\rightarrow$ Database must reject with RLS error.
- **Test SEC-2 (Document Confidentiality):** Seeker A attempts to read private storage path or table record in `verification_documents` belonging to Owner B $\rightarrow$ Returns 0 rows or 403 Forbidden.
- **Test SEC-3 (Admin Privilege):** User with `role = 'seeker'` attempts to execute `admin_review_verification` $\rightarrow$ Database raises unauthorized exception.

---

## 4. Quality Gates & CI Pipeline

```mermaid
flowchart LR
    Push[Git Commit / PR] --> Lint[ESLint & Prettier Check]
    Lint --> TS[TypeScript Compile Check]
    TS --> Vitest[Vitest Unit & Integration Tests]
    Vitest --> RLS[Local Supabase RLS Tests]
    RLS --> Playwright[Playwright E2E Smoke Tests]
    Playwright --> Deploy[Staging Deployment]
```

- **Target Coverage Metrics:**
  - $> 85\%$ line coverage on core business algorithms (`src/domains/property-builder/lib/`).
  - $> 75\%$ line coverage across UI form validation schemas.
  - 100% pass rate on all RLS security assertions.

