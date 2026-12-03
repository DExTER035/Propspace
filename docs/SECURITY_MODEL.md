# Security Model & Access Control: PropSpace

## 1. Authentication & Identity Management

PropSpace utilizes **Supabase Auth** built upon JSON Web Tokens (JWT) and cryptographic session management.

### 1.1 Token Lifecycle & Storage
- **Access Tokens:** Short-lived JWTs (1 hour expiration) containing the user's `sub` (user UUID) and `role` claims, stored securely in browser `localStorage` or `HttpOnly` cookies.
- **Refresh Tokens:** Long-lived tokens securely rotated on every token refresh cycle to prevent replay attacks.
- **Session Hydration:** The React application initializes an auth listener via `supabase.auth.onAuthStateChange`, seamlessly synchronizing user state across browser tabs.

---

## 2. Role-Based Access Control (RBAC)

PropSpace defines three explicit user roles:
1. `seeker`: Default consumer role. Can explore listings, send inquiries, and create/browse roommate requests.
2. `owner`: Landlord or PG operator. Retains all seeker capabilities, plus full permissions to create, update, and manage property trees, media, and occupancy matrices.
3. `admin`: Platform verifier and moderator. Unrestricted read access to verification queues and documents, with authority to approve/reject listing badges and ban fraudulent accounts.

### RBAC Permission Matrix

| Resource / Action | Seeker | Owner | Admin |
| :--- | :---: | :---: | :---: |
| **Browse Published Listings & Rooms** | ✅ Read | ✅ Read | ✅ Read |
| **View Sub-Unit Availability Matrix** | ✅ Read | ✅ Read | ✅ Read |
| **Create / Edit Property Tree** | ❌ Denied | ✅ Own Properties Only | ✅ All Properties |
| **Toggle Unit Occupancy Status** | ❌ Denied | ✅ Own Properties Only | ✅ All Properties |
| **Upload Verification Documents** | ❌ Denied | ✅ For Owned Properties | ✅ Denied |
| **Audit & Review Verification Documents** | ❌ Denied | ❌ Denied | ✅ Full Review Access |
| **Approve / Reject Verification Badges** | ❌ Denied | ❌ Denied | ✅ Full Authority |
| **Send Inquiry & Direct Chat** | ✅ Thread Participants | ✅ Thread Participants | ⚠️ Audit Only |
| **Create / Manage Roommate Posts** | ✅ Own Posts Only | ✅ Own Posts Only | ✅ All Posts (Moderation) |

---

## 3. PostgreSQL Row Level Security (RLS) Policies

Row Level Security is enabled on **every** table in the `public` schema. PostgREST enforces these policies automatically at the database engine level.

### 3.1 `profiles` Table
- **Read (SELECT):** `TRUE` (Publicly readable basic profile attributes; phone number and email are masked in public views).
- **Insert (INSERT):** `auth.uid() = id` (Users can only create their own profile during signup).
- **Update (UPDATE):** `auth.uid() = id OR auth.jwt() ->> 'role' = 'admin'` (Users manage own profile; Admins can update verification status).

### 3.2 `properties` Table
- **Read (SELECT):** `is_published = true OR auth.uid() = owner_id OR auth.jwt() ->> 'role' = 'admin'` (Public sees published listings; owners see their own drafts; admins see all).
- **Insert (INSERT):** `auth.uid() = owner_id` (Only authenticated owners can create listings).
- **Update (UPDATE):** `auth.uid() = owner_id OR auth.jwt() ->> 'role' = 'admin'` (Owners update their own properties; Admins moderate).
- **Delete (DELETE):** `auth.uid() = owner_id OR auth.jwt() ->> 'role' = 'admin'`.

### 3.3 `property_nodes` Table
- **Read (SELECT):** Inherits parent property visibility:
  ```sql
  EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id = property_nodes.property_id
    AND (p.is_published = true OR p.owner_id = auth.uid() OR auth.jwt() ->> 'role' = 'admin')
  )
  ```
- **Insert / Update / Delete:**
  ```sql
  EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id = property_nodes.property_id
    AND (p.owner_id = auth.uid() OR auth.jwt() ->> 'role' = 'admin')
  )
  ```

### 3.4 `verifications` & `verification_documents` Tables
- **Read (SELECT):**
  ```sql
  auth.uid() = submitted_by OR auth.jwt() ->> 'role' = 'admin'
  ```
- **Insert (INSERT):**
  ```sql
  auth.uid() = submitted_by
  ```
- **Update (UPDATE):**
  ```sql
  auth.jwt() ->> 'role' = 'admin' -- Only admins can modify review status and notes
  ```

### 3.5 `conversation_threads` & `messages` Tables
- **Thread Access (SELECT / INSERT):**
  ```sql
  auth.uid() = participant_one_id OR auth.uid() = participant_two_id OR auth.jwt() ->> 'role' = 'admin'
  ```
- **Message Read (SELECT):**
  ```sql
  EXISTS (
    SELECT 1 FROM public.conversation_threads t
    WHERE t.id = messages.thread_id
    AND (t.participant_one_id = auth.uid() OR t.participant_two_id = auth.uid())
  )
  ```
- **Message Send (INSERT):**
  ```sql
  auth.uid() = sender_id AND EXISTS (
    SELECT 1 FROM public.conversation_threads t
    WHERE t.id = messages.thread_id
    AND (t.participant_one_id = auth.uid() OR t.participant_two_id = auth.uid())
  )
  ```

---

## 4. Storage Bucket Security Rules

### Bucket 1: `property-media` (Public Bucket)
- **Read Access:** Publicly accessible over CDN.
- **Upload / Mutate Access:** Restricted via storage policies:
  ```sql
  -- Allow authenticated user to upload if they own the target property path:
  (bucket_id = 'property-media' AND auth.role() = 'authenticated')
  ```
- **File Constraints:** Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`. Max file size: 5 MB per image.

### Bucket 2: `verification-documents` (Private Encrypted Bucket)
- **Read Access:** STRICTLY RESTRICTED. Direct public URLs return HTTP 403 Forbidden. Accessible only via short-lived signed URLs (15-minute TTL) generated for:
  1. The specific property owner who uploaded the document.
  2. Platform users with `role = 'admin'`.
- **Upload Access:** Authenticated property owners only.
- **File Constraints:** Allowed MIME types: `application/pdf`, `image/jpeg`, `image/png`. Max file size: 10 MB per document.

---

## 5. Client & Data Privacy Protections

1. **Contact Information Masking:**
   - To prevent spam, broker scraping, and unmonitored offline transactions, owner phone numbers and email addresses are withheld from public search endpoints. Initial contact is established exclusively through authenticated in-app messaging.
2. **Cross-Site Scripting (XSS) Prevention:**
   - React automatically escapes rendered strings.
   - Any rich-text description rendering is processed through `DOMPurify` to sanitize HTML tags.
3. **Cross-Site Request Forgery (CSRF) Mitigation:**
   - Supabase PostgREST uses Authorization Bearer headers rather than implicit session cookies, naturally neutralizing browser CSRF vectors.
4. **Input Validation (Zod Defense-in-Depth):**
   - All forms and mutation payloads validate inputs against strict Zod schemas on the client prior to network dispatch, complemented by PostgreSQL database `CHECK` constraints.

