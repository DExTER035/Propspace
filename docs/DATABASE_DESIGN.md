# Database Design: PropSpace

## 1. Conceptual Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    PROFILES ||--o{ PROPERTIES : "owns"
    PROFILES ||--o{ ROOMMATE_REQUESTS : "creates"
    PROFILES ||--o{ VERIFICATIONS : "submits"
    PROFILES ||--o{ CONVERSATION_THREADS : "participates_as_one"
    PROFILES ||--o{ CONVERSATION_THREADS : "participates_as_two"
    PROFILES ||--o{ MESSAGES : "sends"
    PROFILES ||--o{ NOTIFICATIONS : "receives"

    PROPERTIES ||--|{ PROPERTY_NODES : "contains_hierarchy"
    PROPERTIES ||--o{ PROPERTY_MEDIA : "has_photos"
    PROPERTIES ||--o{ PROPERTY_AMENITIES : "features"
    PROPERTIES ||--o{ VERIFICATIONS : "undergoes"
    PROPERTIES ||--o{ ROOMMATE_REQUESTS : "anchors"

    AMENITIES ||--o{ PROPERTY_AMENITIES : "linked_to"
    AMENITIES ||--o{ NODE_AMENITIES : "linked_to"

    PROPERTY_NODES ||--o{ PROPERTY_NODES : "parent_to_child"
    PROPERTY_NODES ||--o{ NODE_AMENITIES : "features"
    PROPERTY_NODES ||--o{ CONVERSATION_THREADS : "inquired_about"

    VERIFICATIONS ||--|{ VERIFICATION_DOCUMENTS : "includes_proofs"

    CONVERSATION_THREADS ||--|{ MESSAGES : "contains"
```

---

## 2. PostgreSQL Relational Schemas

### 2.1 Domain: Authentication & User Profiles

#### Table: `public.profiles`
Extends Supabase `auth.users` with application-level profile metadata.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY, REFERENCES auth.users(id) ON DELETE CASCADE` | Matches Supabase Auth user ID. |
| `full_name` | `TEXT` | `NOT NULL` | User's full display name. |
| `phone_number` | `TEXT` | `NULLABLE` | Verified contact phone. |
| `avatar_url` | `TEXT` | `NULLABLE` | URL in storage for user avatar. |
| `role` | `TEXT` | `NOT NULL DEFAULT 'seeker' CHECK (role IN ('seeker', 'owner', 'admin'))` | Primary persona role. |
| `bio` | `TEXT` | `NULLABLE` | Short personal/professional introduction. |
| `is_verified` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Platform-level identity verified badge. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Account creation timestamp. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp. |

---

### 2.2 Domain: Dynamic Property Builder & Hierarchy Core

#### Table: `public.properties`
The root listing entity representing physical real estate parcels.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Unique property identifier. |
| `owner_id` | `UUID` | `NOT NULL, REFERENCES public.profiles(id) ON DELETE CASCADE` | Landlord/Owner ID. |
| `title` | `TEXT` | `NOT NULL` | Listing headline (e.g., "Silver Oak PG"). |
| `description` | `TEXT` | `NOT NULL` | Detailed marketing description. |
| `property_type` | `TEXT` | `NOT NULL CHECK (property_type IN ('pg', 'residential', 'commercial'))` | Structural category. |
| `address_line1`| `TEXT` | `NOT NULL` | Street address. |
| `address_line2`| `TEXT` | `NULLABLE` | Locality, building name, landmark. |
| `city` | `TEXT` | `NOT NULL` | City name (e.g., "Bangalore"). |
| `state` | `TEXT` | `NOT NULL` | State name. |
| `postal_code` | `TEXT` | `NOT NULL` | PIN/ZIP code. |
| `latitude` | `NUMERIC(10, 8)`| `NULLABLE` | Geographic coordinate. |
| `longitude` | `NUMERIC(11, 8)`| `NULLABLE` | Geographic coordinate. |
| `gender_preference`| `TEXT` | `NOT NULL DEFAULT 'all' CHECK (gender_preference IN ('male', 'female', 'unisex', 'all'))` | Relevant for PGs/Hostels. |
| `furnishing_status`| `TEXT` | `NOT NULL DEFAULT 'unfurnished' CHECK (furnishing_status IN ('unfurnished', 'semi_furnished', 'fully_furnished'))` | Furnishing level. |
| `verification_status`| `TEXT` | `NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected'))` | Document audit status. |
| `is_published` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Listing discovery visibility. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last modification timestamp. |

#### Table: `public.property_nodes`
The recursive engine representing floors, rooms, beds, flats, and shops.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Unique node identifier. |
| `property_id` | `UUID` | `NOT NULL, REFERENCES public.properties(id) ON DELETE CASCADE` | Associated root property. |
| `parent_node_id`| `UUID` | `NULLABLE, REFERENCES public.property_nodes(id) ON DELETE CASCADE` | Self-referencing tree parent (NULL for root level building/floor). |
| `node_type` | `TEXT` | `NOT NULL CHECK (node_type IN ('building', 'floor', 'room', 'bed', 'flat', 'shop', 'office', 'unit'))` | Node semantic role. |
| `name` | `TEXT` | `NOT NULL` | Display label (e.g. "Room 201", "Bed 201-B"). |
| `is_leaf` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | TRUE if this sub-unit can be independently rented. |
| `monthly_rent` | `NUMERIC(12, 2)`| `NULLABLE` | Monthly rent in local currency. |
| `security_deposit`| `NUMERIC(12, 2)`| `NULLABLE` | Required security deposit. |
| `occupancy_status`| `TEXT` | `NOT NULL DEFAULT 'available' CHECK (occupancy_status IN ('available', 'reserved', 'occupied', 'maintenance'))` | Current physical state. |
| `assigned_tenant_id`| `UUID` | `NULLABLE, REFERENCES public.profiles(id) ON DELETE SET NULL` | Assigned tenant (if occupied). |
| `metadata` | `JSONB` | `NOT NULL DEFAULT '{}'::jsonb` | Flexible specs (e.g. `{ "sharing": "double", "sqft": 400, "bhk": 2 }`). |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` | UI display ordering within parent node. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp. |

---

### 2.3 Domain: Amenities & Media

#### Table: `public.amenities`
System-wide catalog of physical features.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Amenity ID. |
| `code` | `TEXT` | `UNIQUE NOT NULL` | Machine key (e.g., `wifi`, `attached_bath`, `power_backup`). |
| `name` | `TEXT` | `NOT NULL` | Display label (e.g., "High-Speed Wi-Fi"). |
| `icon_name` | `TEXT` | `NOT NULL` | Lucide icon identifier. |
| `category` | `TEXT` | `NOT NULL CHECK (category IN ('general', 'pg_specific', 'commercial', 'security'))` | Category grouping. |

#### Table: `public.property_amenities`
Junction table linking properties to amenities.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `property_id` | `UUID` | `NOT NULL, REFERENCES public.properties(id) ON DELETE CASCADE` | Property foreign key. |
| `amenity_id` | `UUID` | `NOT NULL, REFERENCES public.amenities(id) ON DELETE CASCADE` | Amenity foreign key. |
| `PRIMARY KEY` | `(property_id, amenity_id)` | | Composite primary key. |

#### Table: `public.property_media`
Photos, floorplans, and virtual tour links.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Media ID. |
| `property_id` | `UUID` | `NOT NULL, REFERENCES public.properties(id) ON DELETE CASCADE` | Associated property. |
| `node_id` | `UUID` | `NULLABLE, REFERENCES public.property_nodes(id) ON DELETE CASCADE` | Optional association to a specific room or flat. |
| `file_url` | `TEXT` | `NOT NULL` | Public URL path in `property-media` bucket. |
| `media_type` | `TEXT` | `NOT NULL DEFAULT 'photo' CHECK (media_type IN ('photo', 'floorplan'))` | Media classification. |
| `caption` | `TEXT` | `NULLABLE` | Short photo description. |
| `display_order`| `INTEGER` | `NOT NULL DEFAULT 0` | Carousel display order. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Upload timestamp. |

---

### 2.4 Domain: Trust & Verification

#### Table: `public.verifications`
Audit records tracking the verification lifecycle of properties or user identities.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Verification record ID. |
| `target_type` | `TEXT` | `NOT NULL CHECK (target_type IN ('property', 'user'))` | Subject of verification. |
| `target_id` | `UUID` | `NOT NULL` | ID of property or user profile. |
| `submitted_by` | `UUID` | `NOT NULL, REFERENCES public.profiles(id) ON DELETE CASCADE` | User who uploaded documents. |
| `status` | `TEXT` | `NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected'))` | Current review decision. |
| `reviewed_by` | `UUID` | `NULLABLE, REFERENCES public.profiles(id) ON DELETE SET NULL` | Admin who reviewed. |
| `rejection_reason`| `TEXT` | `NULLABLE` | Feedback if rejected. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Submission timestamp. |
| `reviewed_at` | `TIMESTAMPTZ` | `NULLABLE` | Decision timestamp. |

#### Table: `public.verification_documents`
Encrypted/private document assets.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Document ID. |
| `verification_id`| `UUID` | `NOT NULL, REFERENCES public.verifications(id) ON DELETE CASCADE` | Parent verification record. |
| `document_type` | `TEXT` | `NOT NULL CHECK (document_type IN ('electricity_bill', 'property_tax', 'sale_deed', 'aadhaar_passport', 'business_license'))` | Legal document type. |
| `storage_path` | `TEXT` | `NOT NULL` | Private path in `verification-documents` bucket. |
| `file_name` | `TEXT` | `NOT NULL` | Original uploaded file name. |
| `file_size_bytes`| `BIGINT` | `NOT NULL` | File size in bytes. |
| `mime_type` | `TEXT` | `NOT NULL` | E.g., `application/pdf`, `image/jpeg`. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Upload timestamp. |

---

### 2.5 Domain: In-App Messaging

#### Table: `public.conversation_threads`
Context-aware communication channels.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Thread ID. |
| `context_type` | `TEXT` | `NOT NULL CHECK (context_type IN ('property', 'roommate'))` | Subject context. |
| `context_id` | `UUID` | `NOT NULL` | Property ID or RoommateRequest ID. |
| `sub_unit_node_id`| `UUID` | `NULLABLE, REFERENCES public.property_nodes(id) ON DELETE SET NULL` | Specific bed/room/flat inquired about. |
| `participant_one_id`| `UUID` | `NOT NULL, REFERENCES public.profiles(id) ON DELETE CASCADE` | Seeker or initiator. |
| `participant_two_id`| `UUID` | `NOT NULL, REFERENCES public.profiles(id) ON DELETE CASCADE` | Owner or listing host. |
| `last_message_at`| `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Thread sorting timestamp. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Inception timestamp. |
| `UNIQUE` | `(participant_one_id, participant_two_id, context_id)` | | Prevents duplicate threads for same context. |

#### Table: `public.messages`
Individual message items.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Message ID. |
| `thread_id` | `UUID` | `NOT NULL, REFERENCES public.conversation_threads(id) ON DELETE CASCADE` | Parent conversation thread. |
| `sender_id` | `UUID` | `NOT NULL, REFERENCES public.profiles(id) ON DELETE CASCADE` | Message author. |
| `content` | `TEXT` | `NOT NULL` | Message body text. |
| `is_read` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Read receipt flag. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Timestamp sent. |

---

### 2.6 Domain: Roommate Requests & Matchmaking

#### Table: `public.roommate_requests`
Posts created by flatmates seeking rooms or individuals with spare rooms.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Post ID. |
| `user_id` | `UUID` | `NOT NULL, REFERENCES public.profiles(id) ON DELETE CASCADE` | Poster profile ID. |
| `listing_type` | `TEXT` | `NOT NULL CHECK (listing_type IN ('has_room', 'needs_room'))` | Mode indicator. |
| `associated_property_id`| `UUID` | `NULLABLE, REFERENCES public.properties(id) ON DELETE SET NULL` | Property link if poster already occupies unit. |
| `target_city` | `TEXT` | `NOT NULL` | Target city. |
| `target_locality`| `TEXT` | `NOT NULL` | Neighborhood or area. |
| `budget_min` | `NUMERIC(10, 2)`| `NOT NULL` | Minimum budget. |
| `budget_max` | `NUMERIC(10, 2)`| `NOT NULL` | Maximum budget. |
| `move_in_date` | `DATE` | `NOT NULL` | Target occupancy date. |
| `gender_preference`| `TEXT` | `NOT NULL CHECK (gender_preference IN ('male', 'female', 'any'))` | Roommate gender preference. |
| `lifestyle_preferences`| `JSONB`| `NOT NULL DEFAULT '{}'::jsonb` | Habits (diet, smoking, drinking, pets, schedule). |
| `bio` | `TEXT` | `NOT NULL` | Personal pitch / description. |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Active visibility flag. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Post creation date. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update date. |

---

### 2.7 Domain: Notifications

#### Table: `public.notifications`
System alerts and direct interaction notifications.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Notification ID. |
| `recipient_id` | `UUID` | `NOT NULL, REFERENCES public.profiles(id) ON DELETE CASCADE` | Recipient user ID. |
| `title` | `TEXT` | `NOT NULL` | Brief alert heading. |
| `content` | `TEXT` | `NOT NULL` | Alert body message. |
| `notification_type`| `TEXT` | `NOT NULL CHECK (notification_type IN ('inquiry', 'message', 'verification', 'system'))` | Alert classification. |
| `reference_url` | `TEXT` | `NULLABLE` | In-app link to target screen. |
| `is_read` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Read status flag. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Alert trigger timestamp. |

---

## 3. Indexing Strategy

| Index Name | Table | Columns | Index Type | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `idx_properties_city_published` | `properties` | `(city, is_published, property_type)` | B-Tree | High-speed discovery search filtering. |
| `idx_property_nodes_property_id` | `property_nodes` | `(property_id, parent_node_id)` | B-Tree | Rapid recursive tree traversal and hierarchy queries. |
| `idx_property_nodes_leaf_status` | `property_nodes` | `(is_leaf, occupancy_status, monthly_rent)` | B-Tree | Filtering vacancies and price ranges. |
| `idx_property_nodes_metadata_gin`| `property_nodes` | `(metadata)` | GIN (JSONB) | Fast querying on custom unit metadata (e.g. sharing type, sqft). |
| `idx_threads_participants` | `conversation_threads` | `(participant_one_id, participant_two_id)` | B-Tree | Fast inbox list retrieval for users. |
| `idx_messages_thread_created` | `messages` | `(thread_id, created_at DESC)` | B-Tree | Real-time chat message history loading. |
| `idx_roommate_city_budget` | `roommate_requests` | `(target_city, is_active, budget_max)` | B-Tree | Roommate discovery feed queries. |
| `idx_notifications_unread` | `notifications` | `(recipient_id, is_read, created_at DESC)` | B-Tree | Instant unread count and popover listing. |

