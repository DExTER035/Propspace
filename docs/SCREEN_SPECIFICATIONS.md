# Screen Specifications: PropSpace

This document defines the functional and UI specifications for the primary screens across all PropSpace domains.

---

## 1. Authentication & Onboarding Screens

### Screen 1.1: Sign In & Sign Up (`/auth/login`, `/auth/register`)
- **Layout:** Centered responsive auth card with PropSpace branding and toggle between Login and Sign Up.
- **Components:**
  - Email & Password input fields with real-time validation.
  - "Remember Me" checkbox & "Forgot Password" link.
  - Primary CTA: "Sign In" or "Create Account".
  - Social / Magic Link placeholder (optional toggle).
- **States:**
  - *Loading:* Spinner on submit button; input fields disabled.
  - *Error:* Banner alert displaying auth error (e.g., "Invalid credentials", "User already registered").
  - *Success:* Transition to Profile Setup or Dashboard.

### Screen 1.2: Profile Setup & Role Onboarding (`/onboarding`)
- **Layout:** Multi-step minimalist wizard card.
- **Components:**
  - Full Name, Phone Number, Avatar uploader.
  - Role Selection Cards:
    - **Property Owner / Manager** ("I want to list and manage properties, PGs, or commercial spaces")
    - **Tenant / Seeker** ("I want to discover flats, rooms, or PG accommodations")
    - **Roommate Seeker** ("I want to find flatmates or join shared apartments")
- **Actions:** "Save & Continue" persists profile to `profiles` table and routes user.

---

## 2. Dynamic Property Builder Wizard (`/properties/new`)

A 5-step guided wizard designed to construct complex property trees cleanly.

### Step 1: Basic Property Information
- **Fields:** Property Title, Description, Property Type (Enum: `pg`, `residential`, `commercial`), Complete Address (Street, City, State, Postal Code, Landmark, Latitude/Longitude coordinates).
- **Validations:** Title $\ge 5$ chars, valid address, property type mandatory.

### Step 2: Dynamic Structure Builder (The Tree Engine)
- **Layout:** Split view.
  - *Left Panel:* Interactive Tree Editor (`+ Add Floor`, `+ Add Room / Unit`, `+ Add Bed / Sub-unit`).
  - *Right Panel:* Selected Node Inspector (node name, custom label, capacity, dimensions).
- **Behavior by Property Type:**
  - **PG / Hostel:**
    - Level 1: Building (e.g., "Wing A")
    - Level 2: Floor (e.g., "Floor 1", "Floor 2")
    - Level 3: Room (e.g., "Room 101", "Room 102" $\rightarrow$ Sharing type: Single, Double, Triple)
    - Level 4: Bed (Automatically generated based on sharing type: "Bed 101-A", "Bed 101-B", or manually configured)
  - **Residential:**
    - Mode A: Standalone Flat (Single unit node)
    - Mode B: Building (Floors $\rightarrow$ Flats e.g., "Flat 201", "Flat 202" with BHK specs)
  - **Commercial:**
    - Level 1: Commercial Complex
    - Level 2: Floor (e.g., "Ground Floor", "Level 1")
    - Level 3: Units (e.g., "Shop 101 - 350 sq.ft", "Office 201 - 1200 sq.ft")
- **Batch Generator Action:** "Quick-generate 3 Floors with 4 Double-Sharing Rooms each" macro to eliminate tedious repetitive clicking.

### Step 3: Granular Pricing & Amenities
- **Inheritance & Override Matrix:**
  - Set default monthly rent and security deposit at property/floor level, with leaf-node overrides (e.g., Premium Balcony Bed ₹1,000 extra).
  - Multi-select Amenities: Wi-Fi, Air Conditioning, Attached Bathroom, Food Included (PG), Power Backup, Parking, CCTV, Elevator, Fire Safety.

### Step 4: Media & Verification Documents
- **Media Upload:** Drag-and-drop property photos, room photos, and optional floorplans (stored in Supabase Storage `property-media` public bucket).
- **Verification Documents:** Secure upload for Proof of Ownership (Electricity Bill, Property Tax Receipt, Sale Deed) stored in encrypted, private `verification-documents` bucket.

### Step 5: Review & Publish
- **Summary Preview:** Hierarchical tree breakdown showing total units, total capacity, pricing spread, and uploaded files.
- **Actions:** "Save Draft" or "Publish Listing" (sets listing status to `active` and verification status to `pending`).

---

## 3. Property Management Dashboard (`/dashboard/properties`)

- **Layout:** Sidebar navigation + main content with view switcher (Summary View vs. Detailed Inventory Matrix).
- **Key Components:**
  - **Metrics Ribbon:** Total Properties, Total Units/Beds, Current Occupancy Rate (%), Pending Inquiries count.
  - **Hierarchical Inventory View:** Expandable collapsible tree table showing Building $\rightarrow$ Floors $\rightarrow$ Rooms $\rightarrow$ Beds/Flats/Units.
  - **Occupancy Status Badge & Switcher:** Inline dropdown on every leaf node:
    - `available` (Green)
    - `reserved` (Yellow)
    - `occupied` (Blue)
    - `maintenance` (Red)
  - **Quick Action Drawer:** Clicking any node opens a right drawer to edit tenant assignment name, lease start/end dates, monthly rent, and notes.
- **States:**
  - *Empty:* "You have not listed any properties yet. [Launch Property Builder]" CTA.
  - *Loading:* Skeleton tree rows.

---

## 4. Property Discovery & Search Hub (`/explore`)

- **Layout:** Responsive top search bar + Left collapsible filter drawer + Main results grid with toggle between Card Grid and Split Map/List view.
- **Search & Filter Controls:**
  - Search input: Location, Landmark, or City.
  - Property Type Tabs: All, PG / Co-living, Residential Flats, Commercial.
  - Budget Slider (Min - Max Monthly Rent).
  - Occupancy / Sharing Filter (Single, Double, Any).
  - Amenity Checkboxes (AC, Wi-Fi, Attached Bath, Parking).
  - Toggle: "Verified Listings Only" (with green shield badge).
- **Property Listing Card:**
  - Thumbnail carousel with count badge.
  - Verified Ownership badge (if verified).
  - Property Title & Neighborhood/City.
  - Starting Rent (e.g., *"₹7,500 - ₹12,000 / bed"* or *"₹35,000 / mo"*).
  - Vacancy indicator (e.g., *"3 beds available in 2 rooms"* or *"1 flat vacant"*).
  - "View Details" & "Save" bookmark buttons.

---

## 5. Property Details Screen (`/properties/:id`)

- **Layout:** Breadcrumb header + Full-width Hero Media Gallery (5-photo grid + "View All" modal) + Two-column layout (65% Content, 35% Sticky Inquiry/Booking card).
- **Left Column Content:**
  - Title, Verified Badge, Full Address, Property Type.
  - Key Specs: Total Capacity, Furnishing Status, Available From date.
  - **Interactive Structural Explorer:**
    - For PGs: Visual Floor-by-Floor layout. Users click "Floor 2" $\rightarrow$ "Room 203" $\rightarrow$ see Bed A (Occupied) vs. Bed B (Available - ₹8,500/mo).
    - For Commercial: Floor breakdown with available square footage and shop numbers.
  - Full Amenities Grid with clear icons.
  - Rules & Policies (Gate timings, smoking/alcohol, visitors policy, notice period).
  - Neighborhood & Map location preview.
  - Owner Profile snippet ("Listed by Ramesh K. • Member since 2024 • 95% response rate").
- **Right Column Sticky Card:**
  - Unit Selection summary (Selected: "Floor 2, Room 203, Bed B").
  - Price breakdown: Monthly Rent + Security Deposit.
  - Primary CTA: "Send Inquiry / Chat with Owner" (opens in-app chat drawer/page).

---

## 6. Roommate Discovery Hub & Request Detail (`/roommates`)

### Screen 6.1: Roommate Search & Feed
- **Layout:** Header with dual-action banner: "Looking for a Room" vs. "Have a Room, Need Flatmate" + Filter bar + Grid of Roommate cards.
- **Filters:** Gender preference, Budget range, Preferred Location, Dietary habits (Vegetarian/Non-veg), Work schedule (Day/Night/WFH), Pet friendliness, Smoking/Drinking tolerance.
- **Roommate Card:**
  - Seeker avatar, age, profession.
  - Tag: "Has Flat in Koramangala" OR "Needs Flat in Indiranagar".
  - Budget: "₹12,000 / mo max".
  - Compatibility tags (pill badges: Vegetarian, Non-Smoker, WFH).
  - "View Profile" & "Message" buttons.

### Screen 6.2: Post a Roommate Request Modal / Screen (`/roommates/new`)
- **Form Fields:** Room status (Have Room / Need Room), Target localities, Budget, Expected Move-in Date, Detailed Bio, Lifestyle Preferences multi-select chips.

---

## 7. In-App Direct Messaging (`/messages`)

- **Layout:** Desktop split view (Left: 30% Conversation List; Right: 70% Active Chat Thread). Mobile: Thread list with transition into full chat view.
- **Components:**
  - **Thread List:** Displays user avatar, listing title preview, last message snippet, timestamp, and unread counter badge.
  - **Context Anchor Header:** Sticky banner at top of active chat displaying the referenced property title, sub-unit name, price, and thumbnail with link to listing.
  - **Message Stream:** Timestamped message bubbles with sender/receiver alignment, read receipts (sent, delivered, read).
  - **Input Bar:** Auto-expanding text input, quick inquiry templates (*"Is this bed still available for immediate move-in?"*, *"Can I schedule a visit this Saturday?"*), Send button.
- **Realtime Integration:** Instant message appending via Supabase Realtime channel subscription without page refresh.

---

## 8. Verification & Document Review Screen

### Screen 8.1: Owner Verification Center (`/dashboard/verification`)
- **Layout:** Status summary card displaying verification tier.
- **Components:**
  - Status banner: "Unverified" | "Pending Review" | "Verified" | "Action Required".
  - Document Upload Zone: Upload government-issued ownership proof or utility bill (PDF/JPG/PNG).
  - History log: Submitted on date, reviewed on date, rejection reason (if any).

### Screen 8.2: Admin Verification & Moderation Queue (`/admin/verifications`)
- **Layout:** Protected admin-only data table with status filters (Pending, Approved, Rejected).
- **Components:**
  - Queue items: Property ID, Owner Name, Property Title, Submission Date.
  - Document Preview Modal: Side-by-side display of uploaded document file vs. Property details (Title, Address, Owner Name) for cross-referencing.
  - Decision Toolbar:
    - "Approve Verification" (Prompts confirmation, sets status to `verified`).
    - "Reject Verification" (Requires dropdown/input for rejection reason: "Document blurred", "Address mismatch", "Name does not match deed").

---

## 9. User Profile & Account Settings (`/profile`)

- **Sections:**
  - **Personal Details:** Name, email, phone number, bio, avatar.
  - **Role Preferences:** Default landing mode (Owner vs. Seeker).
  - **Security:** Password change, active sessions.
  - **Saved Listings / Bookmarks:** Saved properties and roommate posts.

---

## 10. Notifications Panel / Popover

- **Components:** Bell icon in navigation bar with badge counter showing unread count.
- **Dropdown List:** Notification item types:
  - *Inquiry Received:* "Aman sent an inquiry on Room 204 Bed A."
  - *Verification Update:* "Your property 'Sunrise PG' has been verified!"
  - *New Message:* "New message from Landlord Ramesh."
  - *Roommate Match:* "New roommate request matching your criteria in Whitefield."
- **Actions:** "Mark all as read", click-through directly to relevant thread or property.

