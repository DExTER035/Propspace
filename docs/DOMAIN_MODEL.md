# Domain Model: PropSpace

This document articulates the Domain-Driven Design (DDD) model for PropSpace, detailing bounded contexts, aggregates, entities, value objects, and business invariants.

---

## 1. Bounded Context Map

```mermaid
flowchart TD
    subgraph Identity["Identity & Profile Context"]
        UserEntity["User Profile Aggregate"]
    end

    subgraph PropertyCore["Dynamic Property & Structure Context (CORE DOMAIN)"]
        PropertyAggregate["Property Aggregate"]
        PropertyNodeEntity["Property Node (Tree Hierarchy)"]
        AmenityVO["Amenity Value Object"]
        PricingVO["Pricing & Deposit Value Object"]
    end

    subgraph InventoryContext["Property Management & Inventory Context"]
        OccupancyEntity["Occupancy State"]
        TenantAssignmentVO["Tenant Assignment Meta"]
    end

    subgraph DiscoveryContext["Discovery & Search Context"]
        ListingReadModel["Listing Read Projection"]
        SearchFilterVO["Search Criteria Value Object"]
    end

    subgraph VerificationContext["Verification & Compliance Context"]
        VerificationAggregate["Verification Audit Aggregate"]
        DocumentVO["Document Reference Value Object"]
    end

    subgraph MessagingContext["Communication Context"]
        ThreadAggregate["Conversation Thread Aggregate"]
        MessageEntity["Message Entity"]
    end

    subgraph RoommateContext["Roommate Matchmaking Context"]
        RoommateRequestAggregate["Roommate Request Aggregate"]
        LifestylePreferencesVO["Lifestyle Preferences Value Object"]
    end

    subgraph NotificationContext["Notification Context"]
        NotificationAggregate["Notification Aggregate"]
    end

    Identity -->|User ID| PropertyCore
    Identity -->|User ID| VerificationContext
    Identity -->|User ID| MessagingContext
    Identity -->|User ID| RoommateContext
    PropertyCore -->|Property / Node ID| InventoryContext
    PropertyCore -->|Data feed| DiscoveryContext
    PropertyCore -->|Listing ID| VerificationContext
    PropertyCore -->|Context Anchor| MessagingContext
    RoommateContext -->|Context Anchor| MessagingContext
```

---

## 2. Core Domain: The Dynamic Property Hierarchy Engine

### 2.1 The Architectural Challenge
Traditional models use static tables: `buildings`, `floors`, `rooms`, `beds`, `shops`. This causes:
1. Massive table sprawl and join complexity.
2. Inability to handle hybrid properties (e.g., ground floor commercial shops with upper floors as PG rooms).
3. Rigid schemas requiring migration whenever a new sub-unit type emerges.

### 2.2 The Recursive Node Solution: Adjacency Tree with Node Types
PropSpace models all physical real estate as an **Adjacency Tree Aggregate**:
- Root Entity: `Property`
- Child Entities: `PropertyNode` (recursive hierarchy via `parent_node_id`)

Every `PropertyNode` carries:
- `node_type`: Enum (`building`, `floor`, `room`, `bed`, `flat`, `shop`, `office`, `unit`).
- `name`: Display label (e.g., "Floor 2", "Room 201", "Bed 201-A", "Shop 4").
- `is_leaf`: Boolean flag indicating whether this node can be rented independently.
- `pricing`: Specific rent and deposit value object (null if pricing is inherited from parent).
- `occupancy_status`: Enum (`available`, `reserved`, `occupied`, `maintenance`).
- `metadata`: Flexible JSONB payload for type-specific attributes (e.g., `sharing_type: "double"`, `sqft: 450`, `bhk: 2`).

### 2.3 Concrete Structural Archetypes

#### Archetype A: PG / Hostel
```
Property ("Greenwood PG") [type: pg]
 └── Node: Building ("Main Block") [type: building]
      └── Node: Floor ("1st Floor") [type: floor]
           ├── Node: Room ("Room 101") [type: room, metadata: { sharing: "single" }]
           │    └── Node: Bed ("Bed 101-A") [type: bed, is_leaf: true, rent: 12000, status: occupied]
           └── Node: Room ("Room 102") [type: room, metadata: { sharing: "double" }]
                ├── Node: Bed ("Bed 102-A") [type: bed, is_leaf: true, rent: 8000, status: available]
                └── Node: Bed ("Bed 102-B") [type: bed, is_leaf: true, rent: 8000, status: available]
```

#### Archetype B: Residential Building / Apartment Complex
```
Property ("Skyline Heights") [type: residential]
 └── Node: Tower ("Tower B") [type: building]
      └── Node: Floor ("Floor 4") [type: floor]
           ├── Node: Flat ("Flat 401") [type: flat, is_leaf: true, rent: 32000, metadata: { bhk: 3 }]
           └── Node: Flat ("Flat 402") [type: flat, is_leaf: true, rent: 26000, metadata: { bhk: 2 }]
```

#### Archetype C: Commercial Complex
```
Property ("City Trade Center") [type: commercial]
 ├── Node: Floor ("Ground Floor") [type: floor]
 │    ├── Node: Unit ("Shop G-01") [type: shop, is_leaf: true, rent: 45000, metadata: { sqft: 500 }]
 │    └── Node: Unit ("Shop G-02") [type: shop, is_leaf: true, rent: 60000, metadata: { sqft: 750 }]
 └── Node: Floor ("1st Floor") [type: floor]
      └── Node: Unit ("Office 101") [type: office, is_leaf: true, rent: 85000, metadata: { sqft: 1400 }]
```

---

## 3. Aggregate Specifications

### 3.1 Property Aggregate (Root)
- **Root Entity:** `Property`
  - Attributes: `id`, `owner_id`, `title`, `description`, `property_type`, `address`, `city`, `state`, `postal_code`, `coordinates`, `furnishing_status`, `gender_preference`, `verification_status`, `is_published`, `created_at`.
- **Children:**
  - Collection of `PropertyNode` (Tree structure).
  - Collection of `PropertyMedia` (Photos, floorplans).
  - Collection of `PropertyAmenity` (Assigned amenities).
- **Business Invariants:**
  1. A property must have at least one leaf node before being published (`is_published = true`).
  2. If `property_type = 'pg'`, leaf nodes must generally be of type `bed` (or `room` if private).
  3. Deleting a parent node cascades deletion to all child nodes in the tree.
  4. Only the owner or an admin may mutate the property aggregate.

### 3.2 Property Node Entity
- **Attributes:** `id`, `property_id`, `parent_node_id`, `node_type`, `name`, `is_leaf`, `monthly_rent`, `security_deposit`, `occupancy_status`, `assigned_tenant_id`, `metadata`.
- **Business Invariants:**
  1. Leaf nodes (`is_leaf = true`) must possess a valid `monthly_rent` (either direct or inherited).
  2. Non-leaf nodes (`is_leaf = false`) cannot have an `assigned_tenant_id`.
  3. If a room has 2 beds, the room itself is not directly rented; the individual beds are rented.

### 3.3 Roommate Request Aggregate
- **Root Entity:** `RoommateRequest`
  - Attributes: `id`, `user_id`, `listing_type` (`has_room` | `needs_room`), `associated_property_id` (optional), `target_city`, `target_locality`, `budget_min`, `budget_max`, `move_in_date`, `gender_preference`, `lifestyle_preferences`, `bio`, `is_active`.
- **Value Objects:**
  - `LifestylePreferences`: `{ diet: 'veg' | 'non_veg' | 'any', smoking: boolean, drinking: boolean, pets: boolean, work_schedule: 'wfh' | 'office' | 'shifts' }`
- **Business Invariants:**
  1. If `listing_type = 'has_room'`, the user must specify their current residence locality or link to a known property.
  2. `budget_max` must be greater than or equal to `budget_min`.

### 3.4 Conversation Thread Aggregate
- **Root Entity:** `ConversationThread`
  - Attributes: `id`, `context_type` (`property` | `roommate`), `context_id` (UUID of property or roommate request), `sub_unit_node_id` (optional unit reference), `participant_one_id`, `participant_two_id`, `last_message_at`, `created_at`.
- **Child Entity:** `Message`
  - Attributes: `id`, `thread_id`, `sender_id`, `content`, `is_read`, `created_at`.
- **Business Invariants:**
  1. A thread is uniquely identified by `(participant_one_id, participant_two_id, context_id)`. Duplicate threads for the same context are prohibited.
  2. Senders can only post messages to threads where they are one of the two participants.

### 3.5 Verification Audit Aggregate
- **Root Entity:** `VerificationRecord`
  - Attributes: `id`, `target_type` (`property` | `user_profile`), `target_id`, `submitted_by_id`, `status` (`pending` | `verified` | `rejected`), `reviewed_by_id`, `rejection_reason`, `created_at`, `reviewed_at`.
- **Child Entity:** `VerificationDocument`
  - Attributes: `id`, `verification_id`, `document_type` (`electricity_bill` | `property_tax` | `sale_deed` | `gov_id`), `file_path`, `file_size`, `mime_type`.
- **Business Invariants:**
  1. A verified property cannot be demoted to unverified unless new ownership documents are submitted or an admin manual revocation is triggered.
  2. Rejection requires a mandatory non-empty `rejection_reason`.

---

## 4. Domain Events

| Domain Event | Triggering Cause | Subscribers / Side Effects |
| :--- | :--- | :--- |
| `PropertyCreated` | Owner completes dynamic builder wizard | Queues initial draft state; triggers notification. |
| `PropertyPublished` | Owner toggles publication on | Discovery read-model updated; verification review enqueued. |
| `UnitOccupancyChanged` | Owner sets bed/unit from available to occupied | Discovery availability cache invalidated; notification to active inquirers. |
| `InquiryInitiated` | Seeker sends first message regarding a unit | `ConversationThread` created; push notification dispatched to owner. |
| `VerificationApproved` | Admin accepts ownership documents | Property `verification_status` updated to `verified`; green badge displayed. |
| `VerificationRejected` | Admin rejects ownership documents | Property `verification_status` updated to `rejected`; email/in-app alert sent to owner. |
| `RoommateRequestPosted`| User publishes flatmate search post | Added to Roommate Discovery Feed; alerts matching seekers. |

