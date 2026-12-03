# Testing Checklist & Verification Log: Stage 2 Dynamic Property Builder

This document tracks acceptance criteria, automated test executions, and manual exploratory test results for PropSpace Stage 2.

---

## 1. Acceptance Criteria Checklist

| # | Acceptance Criterion | Verification Method | Status |
| :--- | :--- | :--- | :---: |
| **AC-1** | Generate PG structure (2 floors, 3 rooms/floor, 2 beds/room $\rightarrow$ 12 rentable beds). | Automated unit test (`scripts/test-generator.mjs`) | **PASS** |
| **AC-2** | Generate residential structure (2 floors, 2 flats/floor $\rightarrow$ 4 rentable flats). | Automated unit test (`scripts/test-generator.mjs`) | **PASS** |
| **AC-3** | Generate commercial structure (2 floors, 3 shops/floor $\rightarrow$ 6 rentable shops). | Automated unit test (`scripts/test-generator.mjs`) | **PASS** |
| **AC-4** | Support individual unit rent overrides; reflect spread in review summary & property listing. | Automated unit test & interactive UI test | **PASS** |
| **AC-5** | Reject missing basic details, $\le 0$ structural quantities, and negative pricing. | Automated unit test & form validation UI test | **PASS** |
| **AC-6** | Save property into local state; confirm it appears in My Properties with correct unit counts and availability. | Interactive browser test on localhost | **PASS** |
| **AC-7** | Preserve existing sample properties, navigation, mode switching, and status toggles. | Interactive regression test across Seeker/Owner modes | **PASS** |
| **AC-8** | Zero TypeScript compilation errors and clean Vite production build. | Production build (`tsc -b && vite build`) | **PASS** |

---

## 2. Automated Test Execution Log

Test runner: `node scripts/test-generator.mjs`  
Execution timestamp: 2026-10-29T00:04:15+05:30  
Result: **5 Passed, 0 Failed**

### Test 1: PG Structure Generation
- **Input:** `propertyType: 'pg'`, `floorsCount: 2`, `unitsPerFloor: 3`, `subUnitsPerUnit: 2`, `defaultRent: 8500`, `defaultDeposit: 15000`
- **Expected:** Exactly 12 units of type `'bed'`, default status `'available'`, naming starting at `Room 101 — Bed 101-A` and ending at `Room 203 — Bed 203-B`.
- **Actual:** 12 units generated, all type `'bed'`, all status `'available'`, correct sequential labels.
- **Verdict:** **PASS**

### Test 2: Residential Structure Generation
- **Input:** `propertyType: 'residential'`, `floorsCount: 2`, `unitsPerFloor: 2`, `subUnitsPerUnit: 1`, `bhk: 2`, `defaultRent: 28000`
- **Expected:** Exactly 4 units of type `'flat'`, named `Flat 101`, `Flat 102`, `Flat 201`, `Flat 202`.
- **Actual:** 4 units generated with matching names and specs (`2 BHK • Floor 1`, etc.).
- **Verdict:** **PASS**

### Test 3: Commercial Structure Generation
- **Input:** `propertyType: 'commercial'`, `floorsCount: 2`, `unitsPerFloor: 3`, `customUnitType: 'shop'`, `defaultRent: 50000`
- **Expected:** Exactly 6 units of type `'shop'`, ground floor labeled `Shop G-01`, `Shop G-02`, `Shop G-03`, second floor `Shop 201`, `Shop 202`, `Shop 203`.
- **Actual:** 6 units generated with ground-floor and upper-floor naming.
- **Verdict:** **PASS**

### Test 4: Individual Unit Price Overrides
- **Input:** 12-bed PG; Unit 1 overridden to ₹12,000; Unit 2 overridden to ₹7,000; default ₹8,500.
- **Expected:** Property `monthlyRent` = ₹7,000, `rentMax` = ₹12,000, unit 1 rent = ₹12,000, unit 2 rent = ₹7,000.
- **Actual:** `monthlyRent` = 7000, `rentMax` = 12000, unit 1 = 12000, unit 2 = 7000.
- **Verdict:** **PASS**

### Test 5: Validation Boundary Protection
- **Input:** Empty title, empty address, zero floors, negative units per floor, negative rent (-₹1,000), negative deposit (-₹500).
- **Expected:** `isValid: false`, validation errors returned on all invalid keys.
- **Actual:** Validation errors returned for `title`, `address`, `city`, `description`, `floorsCount`, `unitsPerFloor`, `subUnitsPerUnit`, `defaultRent`, `defaultDeposit`.
- **Verdict:** **PASS**

---

## 3. Manual Interactive Verification on Localhost

Environment: `http://localhost:5173/` (Vite dev server)

1. **Step-by-Step Wizard Navigation:**
   - Navigated to `#/owner/add-property`.
   - Tested moving from Step 1 through Step 5 and back using "Back" controls; form state remained intact.
2. **Unit Renaming:**
   - Renamed unit `Room 101 — Bed 101-A` to `Executive Balcony Bed A`; confirmed the custom name rendered on Step 5 and in My Properties table.
3. **Save & Inventory Verification:**
   - Clicked "Save & Publish to Inventory". Redirected to `#/owner/properties`.
   - Newly created property displayed at top of inventory list with 100% available units.
   - Tested changing a unit status from `Available` to `Occupied`; vacancy counter updated instantly.
4. **Seeker Mode Cross-Check:**
   - Switched to Seeker Mode (`#/explore`). Newly added property appeared in public search results and sub-unit inspection modal.

---

## 4. Unresolved Issues & Remaining Limitations

- **No Remote Persistence:** Properties created in Stage 2 persist to browser `localStorage` but are not yet synced to a remote PostgreSQL database (scoped for backend integration stage).
- **No Document Upload Pipeline:** Verification documents are not yet uploaded to private S3 buckets; listing trust badge defaults to `unverified` until Stage 3.

