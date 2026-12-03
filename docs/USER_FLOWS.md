# User Flows: PropSpace

## 1. Flow Overview & Navigation Hierarchy

PropSpace supports three primary persona journeys and an administrative moderation workflow:
1. **Property Owners / PG Managers:** Build dynamic property hierarchies, manage unit availability, submit verification documents, and respond to inquiries.
2. **Property Seekers / Tenants:** Filter listings by granular criteria (beds, flats, shops), inspect specific unit availability, and message owners.
3. **Roommate Seekers:** Create roommate search profiles/posts with lifestyle criteria, browse roommate listings, and initiate direct chats.
4. **Platform Administrators:** Review uploaded verification documents, approve/reject listing verification badges, and moderate platform content.

---

## 2. Key User Flows (Detailed & Visualized)

### Flow 1: User Onboarding, Authentication & Profile Setup

```mermaid
flowchart TD
    Start([Visitor Enters PropSpace]) --> Choice{Has Account?}
    Choice -- No --> Register[Sign Up: Email & Password]
    Choice -- Yes --> Login[Sign In]
    Register --> EmailVerify[Email Confirmation]
    EmailVerify --> ProfileSetup[Complete Basic Profile: Name, Phone, Avatar]
    Login --> RoleCheck{Role Configured?}
    RoleCheck -- No --> RoleSelect[Select Primary Mode:<br>Owner / Seeker / Roommate]
    RoleCheck -- Yes --> Dashboard[Target Dashboard / Feed]
    ProfileSetup --> RoleSelect
    RoleSelect --> Dashboard
```

- **Steps:**
  1. Visitor signs up with email and password via Supabase Auth.
  2. Completes profile details (Full name, contact phone, avatar).
  3. Selects their primary orientation (Can toggle between Owner and Seeker modes in app header).
  4. Redirection to appropriate landing screen: Seeker $\rightarrow$ Discovery Feed; Owner $\rightarrow$ Management Dashboard.

---

### Flow 2: Dynamic Property Builder (Hierarchical Inventory Creation)

```mermaid
flowchart TD
    A[Owner Dashboard] --> B[Click 'Add New Property']
    B --> C[Step 1: Basic Property Info<br>Title, Address, City, Property Type]
    C --> D{Select Property Type}
    
    D -- PG / Hostel --> E1[Step 2A: PG Hierarchy Builder<br>Add Floors -> Add Rooms -> Add Beds]
    D -- Residential --> E2[Step 2B: Residential Builder<br>Single Flat OR Building -> Floors -> Flats]
    D -- Commercial --> E3[Step 2C: Commercial Builder<br>Building -> Floors -> Units / Shops / Offices]
    
    E1 --> F[Step 3: Granular Attributes & Pricing<br>Rent per Bed/Room/Unit, Security Deposit, Amenities]
    E2 --> F
    E3 --> F
    
    F --> G[Step 4: Media Upload<br>Property Photos & Unit Floorplans]
    G --> H[Step 5: Verification Documents Upload<br>Electricity Bill / Property Tax / Title Deed]
    H --> I[Step 6: Review Summary & Submit]
    I --> J{Publish Direct or Draft?}
    J -- Direct Publish --> K[Listing Active as 'Unverified'<br>Admin Verification Queued]
    J -- Save Draft --> L[Saved in Owner Management Dashboard]
```

- **Builder Capabilities per Archetype:**
  - **PG / Hostel:** Owner creates Floor 1, adds Room 101 (Double Sharing $\rightarrow$ creates Bed 101-A, Bed 101-B), Room 102 (Single Sharing $\rightarrow$ Bed 102-A). Pricing can be inherited from room type or set per bed.
  - **Residential:** Owner selects "Standalone Flat" (e.g., 3 BHK Apartment) OR "Apartment Building" (Wings/Towers $\rightarrow$ Floors $\rightarrow$ Flat 101, Flat 102).
  - **Commercial:** Owner creates Commercial Complex $\rightarrow$ Ground Floor (Shop 1, Shop 2) $\rightarrow$ 1st Floor (Office Suite 101, Office Suite 102).

---

### Flow 3: Property Discovery, Filtering & Sub-Unit Exploration

```mermaid
flowchart TD
    Seeker[Property Seeker] --> Discovery[Discovery Page]
    Discovery --> Search[Enter Location / City / Landmark]
    Search --> Filter[Apply Filters:<br>Type: PG / Flat / Commercial<br>Budget, Furnishing, Amenities, Verified Only]
    Filter --> Results[View Filtered Property Cards]
    Results --> SelectProperty[Click Property Card]
    SelectProperty --> DetailPage[Property Details Screen]
    
    DetailPage --> InspectStructure{Inspect Sub-Units}
    InspectStructure -- PG Mode --> ViewBeds[View Interactive Floor & Room Matrix<br>Check Vacant vs. Occupied Beds]
    InspectStructure -- Residential Mode --> ViewFlats[View Available Flats / Floorplans]
    InspectStructure -- Commercial Mode --> ViewUnits[View Available Shops & Area sq. ft.]
    
    ViewBeds --> Inquire[Select Unit / Bed -> Click 'Send Inquiry']
    ViewFlats --> Inquire
    ViewUnits --> Inquire
    Inquire --> ChatThread[Direct In-App Chat Opened with Listing Context]
```

---

### Flow 4: In-App Direct Messaging & Inquiry Flow

```mermaid
flowchart TD
    Inquirer[Seeker / Prospective Tenant] --> Action[Click 'Inquire' on Property or Sub-Unit]
    Action --> InitThread{Existing Conversation Thread?}
    InitThread -- No --> CreateThread[Create Thread with Context<br>property_id, unit_node_id, participant_ids]
    InitThread -- Yes --> LoadThread[Load Historical Messages]
    CreateThread --> SendMsg[Send Contextual Inquiry Message]
    LoadThread --> SendMsg
    SendMsg --> RealtimePush[Supabase Realtime Delivers Message to Owner]
    RealtimePush --> OwnerNotif[In-App Notification Triggered for Owner]
    OwnerNotif --> OwnerReply[Owner Opens Chat Screen & Replies]
    OwnerReply --> SeekerRealtime[Seeker Receives Instant Notification & Message]
```

---

### Flow 5: Roommate Request Creation & Matching Flow

```mermaid
flowchart TD
    User[Roommate Seeker] --> Nav[Navigate to 'Roommate Hub']
    Nav --> Choice{Intent}
    
    Choice -- 'Post a Roommate Request' --> Form[Fill Roommate Request Form:<br>Has Flat vs. Needs Flat<br>Target Location, Budget, Move-in Date<br>Lifestyle Preferences: Food, Smoking, Pets, Work Schedule]
    Form --> PublishPost[Publish Roommate Request]
    
    Choice -- 'Search Roommates' --> Browse[Browse Roommate Request Cards]
    Browse --> FilterPref[Filter by Budget, Location, Gender, Lifestyle]
    FilterPref --> ProfileDetail[Open Roommate Post Detail Modal/Page]
    ProfileDetail --> Connect[Click 'Connect / Message']
    Connect --> RoommateChat[Initiate Direct In-App Chat with Roommate Context]
```

---

### Flow 6: Property & Sub-Unit Management Flow (Owner)

```mermaid
flowchart TD
    Owner[Property Owner] --> Mgmt[Property Management Dashboard]
    Mgmt --> SelectProp[Select Managed Property]
    SelectProp --> TreeView[Display Interactive Unit Tree Hierarchy]
    TreeView --> ActionChoice{Management Action}
    
    ActionChoice -- Toggle Availability --> StatusToggle[Change Status:<br>Available <-> Reserved <-> Occupied <-> Maintenance]
    StatusToggle --> UpdateDB[Update property_nodes.status in Database]
    UpdateDB --> InstantSync[Listing Availability Instantly Updated in Discovery]
    
    ActionChoice -- Edit Pricing/Info --> EditNode[Update Rent or Amenity details for Node]
    EditNode --> UpdateDB
    
    ActionChoice -- Add/Remove Nodes --> MutateTree[Add extra Floor/Room/Bed or Delete Node]
    MutateTree --> UpdateDB
```

---

### Flow 7: Verification & Platform Moderation Flow (Admin)

```mermaid
flowchart TD
    Owner[Property Owner] --> UploadDoc[Uploads Ownership Document / ID in Property Builder]
    UploadDoc --> Storage[Uploaded to Secure Private Storage Bucket]
    Storage --> Queue[Verification Record Created: status = 'pending']
    
    Admin[Platform Verifier / Admin] --> AdminQueue[Access Admin Verification Review Queue]
    AdminQueue --> ReviewDoc[Inspect Document Preview & Property Details]
    ReviewDoc --> Decision{Review Decision}
    
    Decision -- Approve --> Approved[Set verification_status = 'verified'<br>Grant Green Verified Badge to Listing]
    Decision -- Reject --> Rejected[Set verification_status = 'rejected'<br>Input Rejection Reason: e.g. illegible document]
    
    Approved --> NotifyOwner[Notify Owner: Property Verified]
    Rejected --> NotifyOwner[Notify Owner with Rejection Reason & Re-upload Request]
```

