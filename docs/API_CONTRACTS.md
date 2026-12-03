# API Contracts: PropSpace

This specification outlines the data contracts, Supabase Remote Procedure Calls (RPCs), PostgREST endpoints, and Realtime events powering PropSpace.

---

## 1. Global Standards & Error Format

All RPC procedures and API responses adhere to standard JSON formats.

### Standard Success Response Shape
```typescript
export interface ApiResponse<T> {
  data: T | null;
  error: null;
}
```

### Standard Error Response Shape
```typescript
export interface ApiError {
  code: string;       // e.g. "PGRST116", "23505", "UNAUTHORIZED"
  message: string;    // Human-readable error description
  details?: string;   // Technical debugging details
  hint?: string;
}

export interface ApiFailureResponse {
  data: null;
  error: ApiError;
}
```

---

## 2. Domain: Dynamic Property Builder & Structure API

### 2.1 RPC: `create_property_with_hierarchy`
Atomically provisions a property listing, its complete hierarchical tree, and assigns initial amenities within a single database transaction.

- **RPC Signature:** `public.create_property_with_hierarchy(payload: JSONB) -> JSONB`
- **Request Payload (`payload`):**
```typescript
export interface CreatePropertyHierarchyPayload {
  property: {
    title: string;
    description: string;
    property_type: 'pg' | 'residential' | 'commercial';
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    postal_code: string;
    latitude?: number;
    longitude?: number;
    gender_preference: 'male' | 'female' | 'unisex' | 'all';
    furnishing_status: 'unfurnished' | 'semi_furnished' | 'fully_furnished';
    amenity_ids: string[]; // UUID array
  };
  nodes: Array<{
    temp_id: string;             // Client-side transient identifier
    parent_temp_id: string | null; // References temp_id of parent node (null for root)
    node_type: 'building' | 'floor' | 'room' | 'bed' | 'flat' | 'shop' | 'office' | 'unit';
    name: string;
    is_leaf: boolean;
    monthly_rent?: number;
    security_deposit?: number;
    metadata?: Record<string, unknown>; // e.g. { sharing: "double", sqft: 400 }
    sort_order: number;
  }>;
}
```
- **Response Shape:**
```typescript
export interface CreatePropertyHierarchyResult {
  property_id: string; // UUID
  created_nodes_count: number;
  status: 'draft' | 'active';
}
```

### 2.2 Query: `get_property_hierarchy_tree`
Fetches a property and recursively nests all nodes into an organized tree for UI rendering.

- **PostgREST Query:**
  `GET /rest/v1/properties?id=eq.<id>&select=*,property_nodes(*),property_media(*),property_amenities(amenity:amenities(*))`
- **Response Shape:**
```typescript
export interface PropertyTreeNode {
  id: string;
  property_id: string;
  parent_node_id: string | null;
  node_type: string;
  name: string;
  is_leaf: boolean;
  monthly_rent: number | null;
  security_deposit: number | null;
  occupancy_status: 'available' | 'reserved' | 'occupied' | 'maintenance';
  metadata: Record<string, unknown>;
  sort_order: number;
  children?: PropertyTreeNode[]; // Recursively computed on client or via RPC
}

export interface PropertyWithFullHierarchy {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  property_type: 'pg' | 'residential' | 'commercial';
  city: string;
  address_line1: string;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  nodes: PropertyTreeNode[];
  media: Array<{ id: string; file_url: string; media_type: string; display_order: number }>;
  amenities: Array<{ id: string; name: string; code: string; icon_name: string }>;
}
```

---

## 3. Domain: Property Management API

### 3.1 RPC: `toggle_unit_occupancy`
Updates the operational status of a specific leaf unit (e.g., bed, flat, or shop).

- **RPC Signature:** `public.toggle_unit_occupancy(p_node_id: UUID, p_status: TEXT, p_tenant_id: UUID DEFAULT NULL) -> JSONB`
- **Request Payload:**
```typescript
export interface ToggleOccupancyPayload {
  p_node_id: string;
  p_status: 'available' | 'reserved' | 'occupied' | 'maintenance';
  p_tenant_id?: string | null;
}
```
- **Response Shape:**
```typescript
export interface ToggleOccupancyResult {
  node_id: string;
  occupancy_status: 'available' | 'reserved' | 'occupied' | 'maintenance';
  updated_at: string;
}
```

---

## 4. Domain: Property Discovery & Search API

### 4.1 Query: Search Filter Criteria
- **Endpoint:** `GET /rest/v1/properties`
- **Query Parameters:**
  - `city=ilike.*{city}*`
  - `property_type=eq.{type}`
  - `is_published=eq.true`
  - `verification_status=eq.verified` (optional)
  - Sub-unit price range joins via PostgREST embedded filtering:
    `property_nodes.monthly_rent=gte.{min}&property_nodes.monthly_rent=lte.{max}`
- **Response Shape (Listing Summary Card):**
```typescript
export interface PropertyListingSummary {
  id: string;
  title: string;
  property_type: 'pg' | 'residential' | 'commercial';
  city: string;
  address_line2: string;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  furnishing_status: string;
  min_rent: number;
  max_rent: number;
  available_leaf_units_count: number;
  total_leaf_units_count: number;
  cover_image_url: string | null;
}
```

---

## 5. Domain: In-App Messaging API

### 5.1 Query & Mutation: `conversation_threads` & `messages`

#### Create / Initialize Thread:
- **Endpoint:** `POST /rest/v1/conversation_threads`
```typescript
export interface CreateThreadPayload {
  context_type: 'property' | 'roommate';
  context_id: string;       // Property ID or RoommateRequest ID
  sub_unit_node_id?: string; // Optional Bed or Room ID
  participant_two_id: string;// Listing owner or roommate poster
}
```

#### Send Message:
- **Endpoint:** `POST /rest/v1/messages`
```typescript
export interface SendMessagePayload {
  thread_id: string;
  content: string;
}
```
- **Response Shape:**
```typescript
export interface MessageItem {
  id: string;
  thread_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}
```

### 5.2 Realtime Subscription Contract
- **Channel Name:** `realtime:messages:thread_id=eq.{thread_id}`
- **Event Filter:** `INSERT` on table `messages`
- **Realtime Payload:**
```typescript
export interface RealtimeMessageEvent {
  schema: 'public';
  table: 'messages';
  eventType: 'INSERT';
  new: MessageItem;
}
```

---

## 6. Domain: Roommate Requests API

### 6.1 Create Roommate Request
- **Endpoint:** `POST /rest/v1/roommate_requests`
```typescript
export interface CreateRoommateRequestPayload {
  listing_type: 'has_room' | 'needs_room';
  associated_property_id?: string | null;
  target_city: string;
  target_locality: string;
  budget_min: number;
  budget_max: number;
  move_in_date: string; // ISO date string YYYY-MM-DD
  gender_preference: 'male' | 'female' | 'any';
  lifestyle_preferences: {
    diet: 'veg' | 'non_veg' | 'any';
    smoking: boolean;
    drinking: boolean;
    pets: boolean;
    work_schedule: 'wfh' | 'office' | 'flexible';
  };
  bio: string;
}
```

---

## 7. Domain: Verification & Trust API

### 7.1 Submit Verification Documents
- **Endpoint:** `POST /rest/v1/verifications`
```typescript
export interface SubmitVerificationPayload {
  target_type: 'property' | 'user';
  target_id: string;
  documents: Array<{
    document_type: 'electricity_bill' | 'property_tax' | 'sale_deed' | 'aadhaar_passport';
    storage_path: string; // Uploaded to 'verification-documents' bucket
    file_name: string;
    file_size_bytes: number;
    mime_type: string;
  }>;
}
```

### 7.2 RPC: `admin_review_verification`
- **RPC Signature:** `public.admin_review_verification(p_verification_id: UUID, p_decision: TEXT, p_rejection_reason: TEXT DEFAULT NULL) -> JSONB`
- **Request Payload:**
```typescript
export interface AdminReviewPayload {
  p_verification_id: string;
  p_decision: 'verified' | 'rejected';
  p_rejection_reason?: string | null;
}
```
- **Response Shape:**
```typescript
export interface AdminReviewResult {
  verification_id: string;
  target_id: string;
  status: 'verified' | 'rejected';
  reviewed_at: string;
}
```

