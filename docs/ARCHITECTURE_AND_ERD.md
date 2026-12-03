# Parsal-Parivahanam — Architecture, Sitemap & Database ERD

## 1. Site Map

### Public Customer Website
- `/` — Home / Landing Page (Hero tracking search, How It Works, Core Services, Why Choose Us)
- `/track` & `/track/:trackingNumber` — Individual Parcel Tracking (privacy-masked)
- `/bulk-tracking` — Bulk Parcel Tracking (up to 50 IDs, rate-limited)
- `/services` — Our Services
- `/pincode-search` — Indian Postal PIN Code & Serviceable Area Search
- `/help` — Help Centre & FAQs
- `/contact` — Contact Us, Complaint Submission & Ticket Status Lookup
- `/login` — Staff & Agent Login

### Internal Administration & Courier Operations Portal (`/admin`)
- `/admin` — Operations Dashboard (6 live KPIs, recent parcels, latest events, agent summary, open complaints)
- `/admin/book` — New Parcel Booking (4-section form + QR Receipt)
- `/admin/parcels` — Manage Parcels (search, multi-filter, assign agent, cancel/archive)
- `/admin/track` — Internal Individual Parcel Tracking + Printable Label/Receipt
- `/admin/bulk-track` — Staff Bulk Tracking + CSV Export
- `/admin/status-updates` — Append-only Tracking History & Status Updates
- `/admin/customers` — Customer Management (CRUD, deactivate, view parcels)
- `/admin/agents` — Delivery Agent Management & Assigned Parcels
- `/admin/attempts` — Delivery Attempt Recording & History
- `/admin/pod` — Proof of Delivery (POD) with Evidence Upload
- `/admin/pincodes` — PIN Code Assistance
- `/admin/complaints` — Complaint Management & Resolution
- `/admin/reports` — 8 Operational Reports + Charts + CSV Export
- `/admin/settings` — User Management, Role Assignment, App Settings & Audit Logs (Admin only)

## 2. Database Entity-Relationship Summary (`parsal_parivahanam_db`)

```text
users (1) ──────────< parcels (created_by)
users (1) ──────────< tracking_history (updated_by)
users (1) ────────── (0..1) delivery_agents (user_id)
customers (1) ──────< parcels (sender_id)
customers (1) ──────< parcels (receiver_id)
parcel_statuses (1) < parcels (current_status)
parcels (1) ────────< tracking_history (parcel_id)
parcels (1) ────────< delivery_assignments (parcel_id)
delivery_agents (1) < delivery_assignments (agent_id)
parcels (1) ────────< delivery_attempts (parcel_id)
parcels (1) ──────── (0..1) proof_of_delivery (parcel_id)
parcels (1) ────────< complaints (parcel_id)
```

## 3. Business Rules Enforced in Backend
1. **Unique Tracking ID**: Securely generated (`CPT-YYYY-XXXXXX`) with database `UNIQUE` constraint.
2. **Transactional Booking**: Parcel insert + initial `BOOKED` tracking event execute in a single `@Transactional` boundary.
3. **Append-Only Tracking History**: Previous events are never overwritten.
4. **Terminal Status Guard**: `DELIVERED`, `CANCELLED`, and `LOST` parcels cannot be reverted to earlier statuses.
5. **POD Required for Delivery**: Transitioning to `DELIVERED` requires a recorded Proof of Delivery.
6. **Customer Referential Integrity**: Customers referenced by parcels cannot be physically deleted; they are deactivated instead.
7. **Public Privacy Masking**: Public tracking APIs never return phone numbers, emails, or street addresses.
8. **Rate Limiting**: `/api/public/track/**` and `/api/public/bulk-track` enforce per-IP rate limiting.
