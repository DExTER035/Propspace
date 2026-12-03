# Product Definition: PropSpace

## 1. Executive Summary & Vision Statement

**PropSpace** is a modern property discovery and management web application designed to solve the structural rigidity and fragmentation of today's rental and leasing ecosystems. Existing real estate platforms operate almost exclusively on a flat "1 BHK / 2 BHK / Villa" paradigm, which fails catastrophically when applied to complex multi-occupancy or partitioned real estate:
- **Paying Guest (PG) / Hostel accommodations** structured by Floors, Rooms, and Individual Beds with mixed occupancy types.
- **Multi-unit Residential Buildings & Apartment Complexes** composed of Wings/Blocks, Floors, and Individual Flats.
- **Commercial Properties** divided into Floors, Office Suites, Retail Shops, and Coworking Desks.

PropSpace bridges this gap with its flagship capability: the **Dynamic Property Builder**. This structural engine allows property owners, landlords, and facility managers to configure arbitrary, hierarchical property models matching their physical assets down to the granular unit of lease (e.g., a specific bed in Room 204 or a shop on the Ground Floor). 

Simultaneously, PropSpace delivers a unified, high-trust marketplace where seekers can discover verified listings, explore granular unit-level vacancies, post and search for compatible roommate arrangements, and communicate directly with owners and prospective flatmates through real-time in-app messaging.

---

## 2. Target Audience & User Personas

| Persona | Primary Needs | Critical Touchpoints in PropSpace |
| :--- | :--- | :--- |
| **Property Owner / Landlord**<br>*(Residential & Commercial)* | Lists single or multiple apartments, floors, or commercial shops; needs verified leads without intermediary broker spam; tracks unit occupancy status. | Dynamic Property Builder, Inventory Management Dashboard, Document Verification submission, In-App Lead Messaging. |
| **PG / Hostel Operator** | Manages complex inventory (Floors $\rightarrow$ Rooms $\rightarrow$ Beds); needs granular bed-level occupancy tracking and distinct pricing per room sharing type (single, double, triple). | Granular Dynamic Builder (Floors/Rooms/Beds), Bed Occupancy Matrix, Roommate/Tenant Assignment, Status Toggles. |
| **Property Seeker / Tenant** | Searches for apartments, individual rooms, PG beds, or commercial offices; desires transparent pricing, verified authenticity, and direct contact with owners. | Search & Discovery Hub, Granular Unit Availability Inspector, In-App Messaging, Saved Searches. |
| **Roommate / Flatmate Seeker** | Looking to join an existing flat or pool resources with compatible co-tenants; needs structured preference matching (lifestyle, budget, habits). | Roommate Request Hub, Seeker Profiles, Flatmate Inquiries, Direct Chat. |
| **Platform Administrator / Verifier** | Ensures marketplace trust; inspects ownership proofs and identity credentials before granting verified badges. | Admin Verification Queue, Document Audit Viewer, Listing Moderation Tools. |

---

## 3. Core Value Propositions

1. **Flexible Hierarchical Inventory (Dynamic Property Builder):**
   Eliminates rigid listing forms. Owners model their physical space as a customizable tree structure (e.g., Building $\rightarrow$ Floor $\rightarrow$ Room $\rightarrow$ Bed or Building $\rightarrow$ Floor $\rightarrow$ Shop).
2. **Granular Availability & Occupancy Tracking:**
   Seekers see exact unit/bed availability in real time, preventing inquiries on already-occupied sub-units.
3. **Integrated Trust & Document Verification:**
   Tiered verification for property ownership and user identity via document review workflows, suppressing ghost listings and fraud.
4. **Context-Aware In-App Messaging:**
   Direct communication anchored to specific properties, units, or roommate requests, eliminating unorganized third-party chat spam and maintaining an audit trail.
5. **Native Roommate Matchmaking:**
   Dedicated roommate discovery domain integrated within the property ecosystem rather than relegated to disorganized social media groups.

---

## 4. In-Scope vs. Explicitly Out-of-Scope Boundaries

To maintain strict engineering control and deliver a robust MVP, the product scope is delineated below:

### In-Scope (Phase 1 Baseline & Core MVP)
- **Web Application Architecture:** Fully responsive desktop and mobile-optimized web application (React + TypeScript).
- **Authentication & User Profiles:** Role-aware authentication (Owner, Tenant, Roommate Seeker, Admin) with customizable profile attributes.
- **Dynamic Property Builder:** Recursive/hierarchical property model supporting:
  - *PG / Hostels:* Building $\rightarrow$ Floor $\rightarrow$ Room $\rightarrow$ Bed.
  - *Residential Buildings:* Building/Tower $\rightarrow$ Floor $\rightarrow$ Flat/Apartment (plus standalone flats).
  - *Commercial Real Estate:* Building/Complex $\rightarrow$ Floor $\rightarrow$ Shop / Office Unit.
- **Property Management Dashboard:** Real-time occupancy status management (Available, Reserved, Occupied, Under Maintenance) across units and sub-units.
- **Search & Discovery Hub:** Multi-attribute filtering (location, property structure type, price range, furnishing, occupancy type, verified badge).
- **In-App Direct Messaging:** Two-way messaging between seekers and owners/roommate posters, tied directly to listing context.
- **Roommate Requests & Discovery:** Create, search, and manage roommate listings with lifestyle criteria and budget constraints.
- **Document-Based Verification Workflow:** Secure document upload (property deeds, tax receipts, utility bills, government ID) with admin approval queues.
- **Notification Engine:** In-app real-time alerts for inquiries, verification status updates, and new messages.

### Explicitly Out-of-Scope (Excluded from Initial Scope)
- ❌ **No AI Assistant / LLM Chatbots:** No generative AI chatbots, automatic listing description generators, or AI matching algorithms.
- ❌ **No Native Mobile Applications:** No iOS/Android native apps (Swift, Kotlin, React Native, or Flutter); responsive web only.
- ❌ **No Online Payment Gateway / Escrow:** No Stripe, Razorpay, or automated rent collection. Inquiries and reservations are managed operationally, not through in-app financial transactions.
- ❌ **No Government DigiLocker / Automated KYC Integration:** Document verification is managed via secure file upload and administrative manual review.
- ❌ **No Digital Signature / Lease Agreement Execution:** Legal contract drafting and e-signatures are excluded.

---

## 5. Product Success Metrics & Key Performance Indicators (KPIs)

| Metric | Target | Measurement Method |
| :--- | :--- | :--- |
| **Listing Creation Time** | $< 5$ minutes for a 20-bed PG or multi-shop commercial floor | Time elapsed from step 1 of Dynamic Property Builder to publish. |
| **Inventory Modeling Versatility** | 100% support for the 3 target archetypes (PG, Residential, Commercial) | Zero custom code required by users to configure hierarchical units. |
| **Inquiry-to-Response Latency** | $< 4$ hours average response time | Difference between message sent timestamp and first owner response. |
| **Listing Verification Rate** | $> 70\%$ of active listings verified within 24 hours of submission | Time spent by administrative verifier in approval queue. |
| **Search Relevancy & Speed** | P95 query response time $< 300\text{ ms}$ for multi-filter discovery | Database query timing on filtered indexed searches. |

---

## 6. Confirmed Requirements vs. Unconfirmed Assumptions

### Confirmed Requirements (Project Baseline)
1. Web application only (no mobile builds).
2. Dynamic Property Builder must dynamically represent PGs (floors/rooms/beds), residential (flats/units), and commercial (shops/offices).
3. No payment gateway, no DigiLocker, no AI assistant.
4. Core domains: Auth/Profiles, Dynamic Property Builder, Property Management, Listings/Discovery, Verification, Messaging, Roommate Requests, Notifications, Shared UI.

### Unconfirmed Assumptions (Subject to Stakeholder Sign-Off)
1. **User Role Multi-Tenancy:** We assume a single user account can act as both an Owner (listing properties) and a Tenant/Seeker (searching or requesting roommates) using a role switcher, rather than requiring separate accounts.
2. **Pricing Distribution in Hierarchical Units:** We assume pricing can be applied at the aggregate unit level (e.g., entire flat ₹25,000/mo) OR at the leaf node level (e.g., Bed 1 in Room A ₹8,000/mo, Bed 2 in Room A ₹8,000/mo).
3. **Public vs. Protected Contact Info:** We assume owner phone numbers and direct contact details remain masked until an inquiry thread is initiated, to prevent unmoderated platform circumvention.
4. **Admin Panel Deployment:** We assume platform moderation/verification screens reside within the same web application bundle protected by role-based authorization (`role = 'admin'`), rather than a separate decoupled admin application.

