# Community Engineering Project (CEP) Specification: PropSpace

## 1. Project Overview & Institutional Context

- **Project Title:** PropSpace — Dynamic Property Discovery and Hierarchical Management Platform
- **Course / Initiative:** Community Engineering Project (CEP)
- **Repository:** [https://github.com/DExTER035/Propspace](https://github.com/DExTER035/Propspace)
- **Hosting Target:** Vercel (Staged production deployment)
- **Target Audience:** Urban renters, students, independent landlords, PG/hostel operators, and commercial unit owners.

---

## 2. Problem Statement & Community Relevance

In rapidly growing urban education and IT hubs, finding structured, affordable, and trustworthy rental accommodation is plagued by severe friction:
1. **Structural Inflexibility:** Students seeking PG beds or co-living spaces face generic, monolithic listings where individual bed vacancies are opaque. A landlord cannot mark one bed in a triple-sharing room vacant without corrupting their main listing.
2. **Broker Exploitation & Information Asymmetry:** Legacy classifieds sell user phone numbers to third-party brokers, causing privacy violations and unwanted solicitation.
3. **Ghost Listings & Deposit Scams:** Unverified online ads lead to fraud where seekers are coerced into paying non-refundable "token money" before site visits.
4. **Commercial Parcel Granularity:** Small retailers and entrepreneurs cannot lease specific ground-floor shops or subdivided office desks through standard residential portals.

**PropSpace addresses this community challenge** by providing an open, transparent, self-service platform with granular structural modeling and document-backed verification workflows.

---

## 3. Technical Solution & Key Innovations

1. **The Dynamic Property Builder:**
   A domain-driven structural engine allowing facility managers to construct arbitrary property hierarchies (Floors $\rightarrow$ Rooms $\rightarrow$ Beds, Flats, or Shops) with customizable names and independent unit-level pricing.
2. **Dual-Mode Architecture (Unified Account):**
   A single user profile seamlessly switches between Seeker Mode (exploring vacancies with bed-level precision) and Owner Mode (managing real-time occupancy and reviewing inquiries).
3. **Context-Anchored Lead Generation:**
   Inquiries and communications are tied directly to specific physical sub-units (e.g. *Room 101 — Bed A*), establishing clarity and preventing duplicate inquiries.
4. **Document Verification & Trust Tiering:**
   Listings undergo document-backed administrative verification (property tax receipts, utility bills, electricity meters) to earn a green verified trust badge.

---

## 4. Team Roles & Academic Collaboration Model

As a team-based CEP submission, the project enforces genuine, traceable individual contributions:

| Team Role | Core Responsibilities | Typical Deliverables / Evidence |
| :--- | :--- | :--- |
| **Frontend Architecture & UX Lead** | Core layout shell, design system tokens, responsive navigation, mode switching, UI primitives. | Reusable component library (`src/components/ui`), header/footer shell, responsive styling tests. |
| **Domain Logic & Engine Developer** | Dynamic Property Builder wizard, structural generation algorithms, unit pricing spread, validation logic. | Generator library (`src/features/property-builder/lib`), acceptance test suites (`scripts/test-generator.mjs`). |
| **Marketplace & Discovery Specialist** | Home screen hero, multi-filter search engine, sorting algorithms, structural modal explorer. | Search components (`src/features/discovery`), filter logic, sub-unit inspection modals. |
| **Trust, Security & Backend Lead** | Verification workflow design, RLS security policies, Supabase schema design, fraud prevention plan. | Security documentation (`docs/SECURITY_MODEL.md`), verification pipeline specs (`docs/VERIFICATION_AND_FRAUD_PREVENTION.md`). |
| **QA, DevOps & Documentation Lead** | Vitest/Playwright test suites, CI/CD pipeline, Vercel configuration, project documentation, CEP logbook. | Test checklists (`docs/TESTING_CHECKLIST.md`), deployment guides, git commit auditing. |

### Collaboration Guidelines
- **No Identity Impersonation:** Each teammate works using their own designated GitHub account and branch (`feature/<name>-<topic>`).
- **Feature Branch PR Workflow:** Changes are merged to `main` only after local testing, code review, and explicit consensus.
- **Logbook Maintenance:** Team members record weekly tasks, obstacles faced, and implementation evidence for review panels.

---

## 5. Project Milestones & Review Schedule

```mermaid
flowchart LR
    M1[Milestone 1:<br>Architecture & Specs<br>COMPLETED] --> M2[Milestone 2:<br>Foundation & Discovery<br>COMPLETED]
    M2 --> M3[Milestone 3:<br>Dynamic Builder<br>COMPLETED]
    M3 --> M4[Milestone 4:<br>Trust & Verification<br>UPCOMING]
    M4 --> M5[Milestone 5:<br>Backend & Deployment<br>UPCOMING]
```

- **Milestone 1 (Planning & Architecture):** Comprehensive documentation suite (13 architectural docs) completed.
- **Milestone 2 (Foundation & Core Discovery):** React + TypeScript + Vite foundation, white-and-navy design system, Seeker/Owner mode switching, and Explore hub completed.
- **Milestone 3 (Dynamic Property Builder):** 5-step wizard supporting PGs, flats, and shops with unit pricing overrides completed.
- **Milestone 4 (Trust & Verification Pipeline):** Document upload, review queues, and fraud prevention workflows (Stage 3).
- **Milestone 5 (Backend Integration & Staged Deployment):** Supabase persistence, RLS enforcement, and approved Vercel production release.

---

## 6. Review Panel Evidence Checklist

For formal institutional review and evaluation, the following artifacts must be presented:
1. **Working Local Application:** Functional live demonstration on `localhost:5173`.
2. **Automated Test Results:** Execution transcript from `node scripts/test-generator.mjs`.
3. **Clean Production Build:** Console evidence of zero TypeScript errors from `npm run build`.
4. **Architectural Blueprints:** Domain model, database ERD, and screen specifications in `docs/`.
5. **Traceable Git History:** Clean, descriptive commits on the team repository.

