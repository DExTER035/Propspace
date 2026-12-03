# Trust, Verification & Fraud Prevention Plan (Stage 3 Roadmap)

## 1. Executive Summary & Purpose

In rental marketplaces, trust is the foundational currency. Unmoderated platforms suffer from:
- **Phantom Listings:** Scammers scraping photos from legitimate sites and demanding advance token payments.
- **Unauthorized Subletting:** Tenants illegally sub-leasing properties without landlord authorization.
- **Identity Theft:** Fabricated owner profiles defrauding vulnerable seekers.

Stage 3 of PropSpace establishes a rigorous, tiered **Trust & Verification System** combining owner identity authentication, physical property authority validation, an administrative audit queue, and community fraud reporting.

---

## 2. Verification Tiers & Workflow

```mermaid
flowchart TD
    Submit[Owner Submits Listing & Documents] --> Queue[Admin Verification Queue: status = 'pending']
    Queue --> AdminCheck{Admin Audit}

    AdminCheck -- Valid Proofs --> Verified[Grant Green Verified Badge: status = 'verified']
    AdminCheck -- Flawed / Mismatched --> Rejected[Reject with Reason: status = 'rejected']

    Verified --> PublicBadge[Display Verified Shield on Property Cards]
    Rejected --> OwnerAlert[In-App Alert: Re-upload with corrections]

    PublicBadge --> ReportCheck{Community Report?}
    ReportCheck -- Suspicious Activity Reported --> Flagged[Listing Flagged for Investigation]
```

### Tier 1: User Identity Verification
- **Purpose:** Verifies that the individual listing the property is a real, accountable person.
- **Supported Identity Documents:**
  - Government ID (Aadhaar / Voter ID / Passport / Driving License).
  - Phone number verification via SMS OTP.
- **Key Principle:** A verified user identity **does not** automatically establish property ownership. It only establishes identity accountability.

### Tier 2: Property Ownership & Authority Verification
- **Purpose:** Confirms that the listing creator possesses legal authority to lease the property (either as title owner or authorized manager).
- **Supported Ownership Proofs:**
  1. *Property Tax Receipt:* Most recent municipal property tax challan matching owner name and address.
  2. *Electricity / Utility Bill:* Consumer number and registered address corresponding to the listing site.
  3. *Sale Deed / Allotment Letter:* Legal deed for newly constructed apartment blocks.
  4. *Power of Attorney / Facility Management Agreement:* For commercial managers and PG operators operating on master leases.

---

## 3. Review Status Lifecycle

| Status | Visual Representation | Search Visibility | Operational Meaning |
| :--- | :--- | :--- | :--- |
| `unverified` | Gray outline shield | Normal search | Default state for new listings; seekers see an unverified advisory warning. |
| `pending` | Yellow clock pill | Normal search | Owner has uploaded verification documents; awaiting admin queue review. |
| `verified` | Green shield with checkmark | Boosted placement | Documents approved by platform admin; maximum seeker trust. |
| `rejected` | Red alert pill | Hidden / Action req. | Review failed (e.g. illegible bill, address mismatch); requires owner re-submission. |

---

## 4. Administrative Moderation Queue

1. **Private Review Interface:** Platform administrators access a protected review dashboard (`#/admin/verifications`).
2. **Side-by-Side Document Inspection:**
   - Left side: High-resolution document viewer rendering the uploaded utility bill or deed.
   - Right side: Listing metadata (Title, Street Address, Owner Name, Locality).
3. **Structured Review Decision:**
   - **Approve:** Atomically sets `property.verification_status = 'verified'` and stamps `reviewed_at` and `reviewed_by`.
   - **Reject:** Requires a mandatory rejection category:
     * *Illegible / Blurry Document*
     * *Name Mismatch on Property Deed*
     * *Address Discrepancy*
     * *Expired Document*

---

## 5. DigiLocker Research & Integration Analysis

> [!IMPORTANT]
> **DigiLocker Integration Scope Boundary:**  
> DigiLocker is an Indian government digital wallet initiative under Digital India. While planned for future evaluation, it is **strictly excluded from the initial local implementation**. The following analysis documents the technical, legal, and operational prerequisites required before any future implementation.

### 5.1 Official Integration Requirements
- **Entity Accreditation:** DigiLocker API access requires formal registration as a **Requester Organization** with the National e-Governance Division (NeGD) and Ministry of Electronics & IT (MeitY).
- **SSL / TLS Certificate Binding:** Mandatory end-to-end encrypted tunnels, dedicated static IP whitelisting, and strict API key rotations.
- **User Consent Architecture:** Digital consent artifact must be captured and logged for every fetch operation in compliance with the Digital Personal Data Protection (DPDP) Act.

### 5.2 Supported Document Types Relevant to Real Estate
1. *Aadhaar Card (UIDAI):* Identity confirmation only.
2. *Driving License & Vehicle Registration (MoRTH):* Identity/residence verification.
3. *State Land Records (Select States):* Land title deeds (e.g., Bhoomi in Karnataka, Mahabhulekh in Maharashtra) have partial, state-fragmented API availability.

### 5.3 Critical Limitations of DigiLocker for Property Leases
1. **Identity $\neq$ Property Authority:** An authenticated Aadhaar card proves who the person is, but does **not** prove they own or have the right to lease a 3-storey building or commercial shop.
2. **Fragmented Municipal Records:** Most urban electricity boards (BESCOM, MSEDCL, BSES) and property tax databases do not offer unified nationwide DigiLocker integration.
3. **Security Invariant:** Real identity documents or KYC payloads **must never** be stored in the Git repository, client-side code, or public storage buckets.

---

## 6. Community Fraud Reporting Mechanism

- Every public property detail screen features a **"Report Listing"** button.
- **Reporting Categories:**
  - *Fraudulent token advance demanded.*
  - *Photos do not match physical site.*
  - *Property already occupied / unavailable.*
  - *Impersonation of owner.*
- **Automated Threshold Trigger:** If a listing receives $\ge 3$ unique reports from verified seekers, its verified badge is automatically suspended to `pending_investigation` until re-audited.

