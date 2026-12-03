# PropSpace — Property Discovery & Structural Management Web Application

PropSpace is a domain-driven property discovery and management web application engineered for complex, multi-unit real estate. Unlike traditional real estate platforms that force all properties into a flat "1 BHK / 2 BHK" paradigm, PropSpace introduces the **Dynamic Property Builder**, enabling landlords and facility managers to configure arbitrary physical asset structures down to individual rentable units:
- **PGs / Hostels:** Building $\rightarrow$ Floors $\rightarrow$ Rooms $\rightarrow$ Individual Beds.
- **Residential Buildings:** Building / Towers $\rightarrow$ Floors $\rightarrow$ Independent Flats / Apartments.
- **Commercial Complexes:** Complex $\rightarrow$ Floors $\rightarrow$ Retail Shops or Corporate Office Suites.

---

## 🌟 Key Application Features

### 1. Dual-Mode Experience (Unified Account)
- **Seeker Mode:** High-precision public marketplace featuring multi-field search (location, category, budget), granular vacancy badges, and an interactive **Sub-Unit Explorer** allowing seekers to inspect bed-level availability before inquiring.
- **Owner Mode:** Dedicated landlord workspace with portfolio metrics (Managed Properties, Sub-Units, Occupancy Rate %, Inquiries), an interactive **My Properties & Inventory Matrix**, and live occupancy status toggles (`Available`, `Reserved`, `Occupied`, `Maintenance`).
- **Mode Switcher:** Instant toggling between modes with URL hash synchronization (`#/home` vs. `#/owner/dashboard`) and `localStorage` persistence.

### 2. Dynamic Property Builder (Stage 2)
A 5-step guided wizard allowing owners to model physical properties flexibly:
1. **Basic Details:** Listing title, property category, street address, locality, city, and description.
2. **Structure Configuration:** Configure floors count, units per floor, and beds per room with live unit count calculation and customizable unit names.
3. **Base & Unit-Level Pricing:** Set default monthly rents and deposits, with direct per-unit pricing overrides (e.g. balcony room premiums or corner shop adjustments).
4. **Amenities & Policies:** Furnishing status, gender preferences (for PGs), and curated infrastructure checkboxes.
5. **Review & Save:** Pre-publish verification summary card and instant persistence to local inventory.

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- **Node.js:** v18.0.0 or later (v20+ recommended)
- **npm:** v9.0.0 or later

### Installation
Clone or navigate to the project directory:
```bash
# Navigate to workspace
cd "Cep project"

# Install dependencies
npm install
```

### Development Server
Start the local Vite development server:
```bash
npm run dev
```
Open **[http://localhost:5173/](http://localhost:5173/)** in your browser.

### Production Build & Typecheck
Verify strict TypeScript compilation and Rollup production bundling:
```bash
npm run build
```

---

## 📁 Project Directory Structure

```
Cep project/
├── docs/                                 # Architectural specifications & CEP documentation
│   ├── CEP_PROJECT_SPECIFICATION.md      # Community Engineering Project definition
│   ├── FEATURE_DYNAMIC_PROPERTY_BUILDER.md# Builder behavior, unit schema, and validation
│   ├── TESTING_CHECKLIST.md              # Test execution log and acceptance results
│   ├── VERIFICATION_AND_FRAUD_PREVENTION.md# Trust & identity verification plan (Stage 3)
│   ├── DEPLOYMENT_AND_RELEASE_CHECKLIST.md# GitHub & Vercel deployment checklists
│   ├── MODULE_ROADMAP.md                 # Development roadmap and stage tracking
│   ├── DOMAIN_MODEL.md                   # Bounded contexts and domain entities
│   ├── DATABASE_DESIGN.md                # PostgreSQL schema and ERD
│   └── SYSTEM_ARCHITECTURE.md            # Technical stack and architectural rationale
├── scripts/                              # Verification test scripts
│   └── test-generator.mjs                # Acceptance test runner for structural generation
├── src/
│   ├── app/                              # Application root and hash-based router
│   │   ├── App.tsx                       # Root view, state synchronization, and route handlers
│   │   └── main.tsx                      # DOM mounting entry
│   ├── components/
│   │   ├── layout/                       # Layout shell, mode-aware Header, Footer
│   │   └── ui/                           # Design system primitives (Button, Card, Badge, Modal)
│   ├── features/
│   │   ├── discovery/                    # ExplorePage, search filters, sample properties
│   │   ├── home/                         # HomePage hero, category cards, featured listings
│   │   ├── owner/                        # OwnerDashboard, OwnerPropertiesPage (inventory matrix)
│   │   └── property-builder/             # Dynamic Property Builder wizard and generator lib
│   ├── lib/                              # Shared utility helpers (cn)
│   ├── styles/                           # Tailwind CSS directives and typography
│   └── types/                            # TypeScript interfaces for navigation, properties, builder
├── index.html                            # HTML entry point
├── package.json                          # Scripts and dependencies
├── tailwind.config.js                    # Design tokens (white background, navy headings, blue accents)
├── tsconfig.json                         # Strict TypeScript configuration
└── vite.config.ts                        # Vite configuration with path aliases
```

---

## 🧪 Testing

Execute the automated acceptance test suite for structural unit generation and validation:
```bash
node scripts/test-generator.mjs
```

### Verified Flows
- **PG / Hostel:** 2 floors $\times$ 3 rooms $\times$ 2 beds = 12 rentable beds with standard naming (`Room 101 — Bed 101-A`).
- **Residential:** 2 floors $\times$ 2 flats = 4 rentable flats (`Flat 101`).
- **Commercial:** 2 floors $\times$ 3 shops = 6 rentable shops (`Shop G-01` on Ground Floor, `Shop 201` on Level 2).
- **Unit Pricing:** Granular overrides correctly propagate to listing rent spread (`monthlyRent` to `rentMax`).
- **Validation:** Enforces positive quantities, required address fields, and rejects negative pricing.

---

## 📌 Project Roadmap Status

- [x] **Stage 1:** Seeker/Owner mode switching, responsive application shell, and owner inventory foundation.
- [x] **Stage 2:** Functional Dynamic Property Builder (5-step wizard, PG/flat/commercial structures, unit pricing overrides).
- [ ] **Stage 3:** Trust & Verification workflows (owner identity proof, property ownership review queue, fraud reporting).
- [ ] **Stage 4:** Real-time in-app messaging and contextual inquiry threads.
- [ ] **Stage 5:** Roommate matchmaking hub with lifestyle compatibility filters.
- [ ] **Stage 6:** Persistence layer integration (Supabase PostgreSQL, RLS policies, and Storage buckets).

---

## 👥 CEP Project Information

- **Project:** PropSpace Community Engineering Project (CEP)
- **Target Repository:** [https://github.com/DExTER035/Propspace](https://github.com/DExTER035/Propspace)
- **Deployment Platform:** Vercel (Staged release following local sign-off)
- **License:** MIT

