# Feature Documentation: Dynamic Property Builder (Stage 2)

## 1. Overview & Purpose

The **Dynamic Property Builder** is the flagship engine of PropSpace. Traditional property listing forms operate on a single-unit premise (e.g., asking for "Number of Bedrooms" on a single apartment), which fails completely for multi-tenant PGs, multi-flat complexes, or partitioned commercial complexes.

The Dynamic Property Builder allows landlords to configure a customizable hierarchical tree representing their real-world physical asset down to the granular unit of lease.

---

## 2. Supported Structural Archetypes

### 2.1 PG / Hostel Accommodation
- **Hierarchy:** `Building → Floors → Rooms → Individual Beds`
- **Configuration Inputs:**
  - `floorsCount`: Number of physical storeys ($1 \le f \le 50$)
  - `unitsPerFloor`: Number of rooms on each floor ($1 \le r \le 50$)
  - `subUnitsPerUnit`: Beds per room sharing capacity ($1 \le b \le 10$)
- **Generated Rentable Units:** Individual Beds ($N = \text{floors} \times \text{rooms} \times \text{beds}$).
- **Naming Rule:**
  - Room Name: `Room {f}{r.padStart(2, '0')}` (e.g., *Room 101*, *Room 102*, *Room 201*)
  - Bed Name: `Room {f}{r} — Bed {f}{r}-{Char}` (e.g., *Room 101 — Bed 101-A*, *Bed 101-B*)
  - Specs: `{Sharing Type} • Bed {Char} • Floor {f}`

### 2.2 Residential Building / Apartment Complex
- **Hierarchy:** `Building → Floors → Independent Flats`
- **Configuration Inputs:**
  - `floorsCount`: Number of floors ($1 \le f \le 50$)
  - `unitsPerFloor`: Flats per floor ($1 \le u \le 50$)
  - `bhk`: Default bedroom configuration ($1, 2, 3, 4\text{ BHK}$)
- **Generated Rentable Units:** Independent Flats ($N = \text{floors} \times \text{flats}$).
- **Naming Rule:**
  - Flat Name: `Flat {f}{u.padStart(2, '0')}` (e.g., *Flat 101*, *Flat 102*, *Flat 201*)
  - Specs: `{bhk} BHK • Floor {f}`

### 2.3 Commercial Complex
- **Hierarchy:** `Complex → Floors → Retail Shops or Office Suites`
- **Configuration Inputs:**
  - `floorsCount`: Number of floors ($1 \le f \le 50$)
  - `unitsPerFloor`: Commercial units per floor ($1 \le u \le 50$)
  - `customUnitType`: `'shop'` or `'office'`
- **Generated Rentable Units:** Retail Shops or Corporate Office Suites ($N = \text{floors} \times \text{units}$).
- **Naming Rule:**
  - Ground Floor Units: `Shop G-{u.padStart(2, '0')}` or `Office G-{u}` (e.g., *Shop G-01*, *Shop G-02*)
  - Upper Floor Units: `Shop {f}{u.padStart(2, '0')}` (e.g., *Shop 201*, *Shop 202*)
  - Specs: `Commercial {Shop / Office} • Floor {f}`

---

## 3. The 5-Step Guided Wizard Workflow

```mermaid
flowchart LR
    S1[Step 1: Basic Details<br>Title, Type, City, Address] --> S2[Step 2: Structure<br>Floors, Rooms, Beds/Flats]
    S2 --> S3[Step 3: Pricing<br>Base Rent + Unit Overrides]
    S3 --> S4[Step 4: Amenities<br>Furnishing & Facilities]
    S4 --> S5[Step 5: Review & Save<br>Pre-Publish Verification]
    S5 --> Published[(Local Inventory<br>My Properties)]
```

### Step 1: Basic Property Details
- **Controls:** Property Title, Category Card Selector (`PG & Co-Living`, `Residential Flats`, `Commercial Hub`), Street Address, Locality, City, Description.
- **Validation:** Title $\ge 4$ characters, non-empty address and city, description $\ge 15$ characters.

### Step 2: Dynamic Structure Configuration
- **Controls:** Numeric steppers for floors count, units per floor, and sub-units.
- **Real-Time Unit Preview:** Live counter showing total rentable units and a scrollable table of all generated units.
- **Customizable Naming:** Owners can click into any generated unit name and rename it (e.g. changing *"Room 101 — Bed 101-A"* to *"Room 101 — Window Bed A"*).

### Step 3: Base Pricing & Unit-Level Overrides
- **Controls:** Default Monthly Rent (₹) and Default Security Deposit (₹).
- **"Apply to All" Button:** Resets all individual units to the current base values.
- **Unit-Level Pricing Matrix:** A table listing each unit with an inline number input. Owners can assign different rents to individual units (e.g., window bed ₹9,500 vs. corner bed ₹8,000, or ground-floor retail shop ₹60,000 vs. upper-floor shop ₹45,000).
- **Validation:** Base rent $> 0$, deposits $\ge 0$, and every individual unit must have rent $> 0$.

### Step 4: Amenities & Policies
- **Controls:**
  - Furnishing status: `Fully Furnished`, `Semi-Furnished`, `Unfurnished`.
  - Gender preference (PG only): `Co-Ed / Unisex`, `Male Only`, `Female Only`.
  - Curated infrastructure checkboxes: High-Speed Wi-Fi, Meals Included, 24/7 Power Backup, CCTV Security, Elevator Access, Air Conditioning, etc.

### Step 5: Review Summary & Publish
- **Summary Inspection Card:**
  - Listing headline, category badge, full address.
  - Metrics: Configured Floors, Total Units Generated, Starting Rent (`monthlyRent`), and 100% initial availability.
  - Expandable unit breakdown table showing individual unit names, floor numbers, and assigned monthly rent.
  - Included amenities badges.
- **Actions:** "Back" buttons on every step allow non-destructive edits; "Save & Publish to Inventory" commits the property and redirects to `#/owner/properties`.

---

## 4. Rent Spread & Pricing Calculations

When unit-level pricing is applied, the root property computes:
$$\text{monthlyRent} = \min_{u \in \text{units}} (\text{rent}_u)$$
$$\text{rentMax} = \max_{u \in \text{units}} (\text{rent}_u)$$

If $\text{monthlyRent} \neq \text{rentMax}$, the property card and detail views automatically render a price range (e.g., *₹8,000 - ₹12,000 / bed*). If all units have uniform pricing, a single price (*₹8,500 / mo*) is rendered.

---

## 5. Local State & Persistence Model

- Properties created during the active browser session are prepended to the central `properties` state in `App.tsx`.
- Custom listings are serialized to `localStorage` under key `propspace_custom_properties` to survive page reloads and browser restarts.
- Unit occupancy status toggling (`available` $\leftrightarrow$ `occupied`) in `OwnerPropertiesPage` updates the local model immediately without network latency.

