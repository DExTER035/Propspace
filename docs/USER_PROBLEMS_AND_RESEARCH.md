# User Problems and Research: PropSpace

## 1. Problem Statement

The rental and commercial property landscape suffers from structural rigidity, opacity, and platform fragmentation. Current property listing platforms are engineered around a monolithic, single-dwelling premise: a single address corresponds to a single 1, 2, or 3 BHK residential unit. 

In reality, a significant portion of the rental economy operates in structured, multi-tenant, or segmented configurations:
- **Paying Guest (PG) Accommodations & Hostels:** Single properties subdivided into multiple wings or floors, each containing rooms of varying capacity (single, double, triple sharing), with individual beds leased independently.
- **Multi-Unit Residential Buildings:** Independent landlords owning multi-storey residential complexes leasing distinct flats or studio units with distinct lease terms and furnishings.
- **Commercial Complexes:** Multi-tenant buildings housing commercial retail shops on ground floors and office suites on upper floors, each with varying square footage, frontage, and utility access.

When landlords attempt to list these properties on standard platforms, they are forced to create duplicate listings, clutter descriptions with ad-hoc text notes (e.g., *"Bed 2 available only"*), or manage vacancies through offline paper ledgers and messaging spreadsheets. Prospective tenants face misleading availability, bait-and-switch pricing, unverified listings, and fragmented communication across unorganized third-party social media groups.

---

## 2. Stakeholder Pain Points

### A. PG & Hostel Operators / Multi-Unit Landlords
1. **Inability to Model Real-World Property Hierarchies:**
   - Existing portals do not support sub-unit inventory (Floors $\rightarrow$ Rooms $\rightarrow$ Beds).
   - If one bed in a triple-sharing room becomes vacant, operators cannot mark only that specific bed available without recreating or corrupting the main listing.
2. **Occupancy & Inventory Blindness:**
   - Tracking which bed or unit is occupied, reserved, or vacant requires manual spreadsheets or whiteboards.
   - High operational friction in updating multiple platforms leads to stale listings and angry seekers.
3. **Low-Quality, Unvetted Inquiries:**
   - Constant influx of unverified phone calls asking basic repetitive questions (*"Is double sharing available?"*, *"Which floor?"*, *"What amenities are included?"*).

### B. Property Seekers & Tenants
1. **Opaque and Inaccurate Availability:**
   - Calling a listing only to be told: *"That flat was rented last week, but we have another more expensive one"* or *"Only upper bunk beds are left."*
2. **Lack of Granular Information:**
   - Inability to see photos or specifications of the *actual* room or bed being rented versus generic photos of a building lobby.
3. **Trust & Fraud Risks:**
   - Risk of phantom listings and fraudulent "token money" demands prior to physical visits due to absence of verified property documentation.

### C. Roommate & Co-Living Seekers
1. **Disorganized Social Channels:**
   - Searching for flatmates relies primarily on fragmented Facebook groups, Telegram channels, and WhatsApp communities with zero search indexing, privacy controls, or structured filters.
2. **Lifestyle Mismatches:**
   - Essential compatibility factors (dietary preferences, work schedules, pet policies, smoking/drinking habits, guest policies) are buried in casual text posts or discovered too late.
3. **Safety and Privacy Concerns:**
   - Posting personal contact details on public social feeds exposes individuals to harassment and unmoderated spam.

---

## 3. Observational & Market Hypotheses

> [!NOTE]
> The following observations represent foundational product hypotheses established for PropSpace's design. In accordance with strict planning principles, these are identified as qualitative hypotheses requiring continuous user feedback rather than fabricated empirical statistics.

- **Hypothesis 1 (Hierarchical Listing Adoption):** Landlords managing $>10$ beds or multiple commercial units will prefer a structured, hierarchical tree builder over flat listing forms if the time-to-create is under 5 minutes.
- **Hypothesis 2 (Granular Availability Conversion):** Seekers are significantly more likely to initiate inquiries when they can view specific sub-unit availability (e.g., Room 102 - Bed A) compared to general property inquiries.
- **Hypothesis 3 (Centralized Roommate Context):** Roommate seekers will experience higher conversion and lower friction when roommate posts are directly anchored to an identified property listing rather than standalone abstract requests.
- **Hypothesis 4 (Document-Backed Trust Badge):** Listings displaying a verified ownership badge (backed by uploaded property tax/deed documents) will receive higher quality, serious inquiries over unverified listings.

---

## 4. User Journey Friction Analysis

```
+----------------------------------------------------------------------------------------------------+
|                                    CURRENT FRAGMENTED JOURNEY                                      |
+----------------------------------------------------------------------------------------------------+
| PG Owner:       Paper register -> Post generic ad -> 50 phone calls -> Manual coordination        |
| Tenant:         Browse stale ads -> Unanswered calls -> Visit property -> Find bed already taken   |
| Roommate:       Post on Facebook -> Public phone exposed -> 30 mismatched DMs -> Mismatched tenant|
+----------------------------------------------------------------------------------------------------+
                                                VS.
+----------------------------------------------------------------------------------------------------+
|                                      PROPSPACE UNIFIED JOURNEY                                     |
+----------------------------------------------------------------------------------------------------+
| PG Owner:       Dynamic Builder -> Precise Bed Inventory -> Real-Time Occupancy Toggle -> In-App Chat|
| Tenant:         Search by exact unit type -> View specific bed availability -> Verified badge -> Chat  |
| Roommate:       Structured Roommate Profile -> Lifestyle Match -> Contextual Thread -> Safe Connect|
+----------------------------------------------------------------------------------------------------+
```

---

## 5. Needs Analysis Matrix

| Persona | Core Need | Current Workaround | PropSpace Solution |
| :--- | :--- | :--- | :--- |
| **PG Manager** | Manage 30+ beds across 3 floors with different pricing and sharing types. | Excel sheets, physical registers, re-posting generic ads daily. | **Dynamic Property Builder:** Configures Floor $\rightarrow$ Room $\rightarrow$ Bed hierarchy with independent status and pricing per node. |
| **Commercial Landlord** | List ground-floor retail shops and 1st-floor office suites with varying sq. ft. | Listing each shop as an independent property, paying repeated listing fees. | **Hierarchical Building Model:** Single parent property with multiple child commercial units (shops/offices) under one listing shell. |
| **College Student / Intern** | Find an affordable single bed in a verified double-sharing PG near campus. | Walking door-to-door, paying commission to local brokers. | **Granular Discovery:** Filter specifically for `PG / Bed` with `Double Sharing` and verified owner badge. |
| **Working Professional** | Find an existing tenant in a 2 BHK apartment looking for a flatmate matching lifestyle habits. | Scouring spam-heavy social media groups; receiving unsolicited phone calls. | **Roommate Hub:** Structured posts featuring lifestyle filters (diet, work hours, habits) and in-app messaging without exposing personal phone numbers. |
| **Independent Tenant** | Avoid scam listings asking for advance deposit before site visit. | Intuition, reverse image search, demanding proof via WhatsApp. | **Document Verification Pipeline:** Clear visual trust badges indicating administrative verification of ownership deeds/utility bills. |

