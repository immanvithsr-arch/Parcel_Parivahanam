# Parsal-Parivahanam (PP) — Complete 20-Minute Lecture & Technical Pitch Guide

**Baseline Release:** Core Version 1 (v0.0.1)  
**Brand Values:** Speed · Reliability · Trust  
**Live Frontend (Netlify):** https://parsal-parivahanam.netlify.app  
**Live Backend API (Railway):** https://backend-production-fcc62145.up.railway.app  
**GitHub Repository:** https://github.com/immanvithsr-arch/Parcel_Parivahanam

---

## 20-Minute Lecture Timeline

| Time | Segment | Focus |
|---|---|---|
| **0:00 – 2:00** | **1. Project Identity & Problem Statement** | Courier logistics problem, 2 connected environments |
| **2:00 – 4:30** | **2. Tech Stack, Tools & Cloud Architecture** | React/Vite/Tailwind, Java 17/Spring Boot, MySQL 8, Netlify + Railway |
| **4:30 – 7:30** | **3. MySQL Database Architecture (13 Tables)** | Schema, foreign keys, append-only history, constraints |
| **7:30 – 14:00** | **4. Deep Dive: Full Java Backend Code (48 Files)** | Layered architecture: Entity → Repository → Security → Service → Controller |
| **14:00 – 18:00** | **5. Live End-to-End Demo** | Live Netlify site + Railway backend + MySQL Workbench verification |
| **18:00 – 20:00** | **6. Security, Business Rules & Future Roadmap** | BCrypt, JWT, RBAC, v0.0.2+ expansion plan |

---

## 1. Project Identity & Problem Statement (0:00 – 2:00)

- **What we built:** **Parsal-Parivahanam (PP)** — a full-stack, database-driven courier, parcel booking, shipment tracking, and logistics operations platform (not a static mockup).
- **Two connected environments sharing one backend and database:**
  1. **Public Customer Website:** Individual parcel tracking (privacy-masked), bulk tracking (up to 50 IDs), PIN code search, services overview, Help Centre/FAQs, and complaint submission with ticket tracking.
  2. **Internal Operations Portal (`/admin`):** Role-based workspace for **Admin**, **Courier Staff**, and **Delivery Agents** covering all 17 mandatory modules (Dashboard KPIs, Customer Management, 4-section Parcel Booking, Manage Parcels, Status Updates, Agent Assignment, Delivery Attempts, Proof of Delivery, QR Receipts, Complaints, 8 Reports + CSV export, User Management & Audit Logs).

---

## 2. Tech Stack, Tools & Cloud Connections (2:00 – 4:30)

### Languages & Frameworks
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Axios, Recharts, Lucide React.
- **Backend:** Java 17, Spring Boot 3.3.5 (Web, Data JPA, Security, Validation), JJWT (JWT tokens), Google ZXing (QR code PNG generation), Apache Maven 3.9.9.
- **Database:** MySQL 8.0 (`parsal_parivahanam_db`) with 13 normalized tables.

### Tools & Deployment Pipeline
- **Source Control:** Git + GitHub (`immanvithsr-arch/Parcel_Parivahanam`).
- **Frontend Hosting:** **Netlify** (`netlify.toml`, `VITE_API_BASE_URL` pointing to Railway).
- **Backend & Database Hosting:** **Railway** (multi-stage `Dockerfile` builds Spring Boot JAR on Java 17 JRE; managed MySQL 8 container + persistent volume + TCP proxy `nozomi.proxy.rlwy.net:52486`).
- **Database Inspection:** **MySQL Workbench** connected both locally (`localhost:3306`) and to Railway Cloud MySQL (`nozomi.proxy.rlwy.net:52486`).

---

## 3. Database Architecture (`parsal_parivahanam_db`) (4:30 – 7:30)

13 relational tables in `database/schema.sql`:
1. `users` — Staff, Admin, and Delivery Agent accounts (`role` ENUM, `password_hash` BCrypt, `is_active`, `failed_login_attempts`, `locked_until`).
2. `customers` — Senders and receivers (`customer_id`, `full_name`, `phone`, `address`, `city`, `district`, `state`, `pin_code`, `is_active`).
3. `parcel_statuses` — 10 approved lifecycle states (`BOOKED`, `PICKED_UP`, `IN_TRANSIT`, `AT_DESTINATION_HUB`, `OUT_FOR_DELIVERY`, `DELIVERED`, `DELIVERY_FAILED`, `RETURN_TO_ORIGIN`, `CANCELLED`, `LOST`).
4. `delivery_agents` — Agent profile, vehicle number, assigned area, `employment_status`, optional 1-to-1 link to `users`.
5. `parcels` — Core shipment record (`tracking_number` UNIQUE, `sender_id`, `receiver_id`, `weight_kg`, `service_type`, `origin_pin`, `destination_pin`, `delivery_charge`, `payment_method`, `payment_status`, `current_status`, `current_agent_id`, `is_archived`).
6. `tracking_history` — Append-only checkpoint log (`parcel_id`, `status_code`, `location`, `remarks`, `updated_by`, `event_at`).
7. `delivery_assignments` — Agent assignment history (`ACTIVE`, `COMPLETED`, `REASSIGNED`, `CANCELLED`).
8. `delivery_attempts` — Historical attempt log (`attempt_number`, `attempt_result`, `failure_reason`, `next_attempt_date`).
9. `proof_of_delivery` — 1-to-1 final handover record (`recipient_name`, `relationship_to_receiver`, `proof_type`, `evidence_file_path`).
10. `complaints` — Support tickets (`ticket_number` UNIQUE, `tracking_number`, `category`, `priority`, `status`, `resolution_remarks`).
11. `pin_code_directory` — Searchable Indian postal reference data.
12. `app_settings` — Configurable application key-value settings.
13. `audit_logs` — Accountability log of logins, bookings, status updates, and admin actions.

---

## 4. Deep Dive: Full Java Backend Code (48 Files) (7:30 – 14:00)

Explain the clean **5-layer Spring Boot architecture** inside `backend/src/main/java/in/parsalparivahanam/`:

### A. Entry Point
- `ParsalParivahanamApplication.java`: Boots Spring Boot (`@SpringBootApplication`), auto-configures Tomcat (port 8080), JPA/Hibernate, and Security.

### B. Layer 1 — JPA Entities (`entity/` — 13 classes)
- Map Java classes directly to MySQL tables using `@Entity`, `@Table`, `@Id`, `@GeneratedValue`, `@ManyToOne`, `@OneToOne`, `@Enumerated(EnumType.STRING)`, and `@PreUpdate` lifecycle hooks.
- Example: `Parcel.java` defines `ServiceType`, `PaymentMethod`, and `PaymentStatus` enums and links to `Customer` (`sender`, `receiver`), `DeliveryAgent`, and `User` (`createdBy`).

### C. Layer 2 — Data Access (`repository/` — 13 interfaces)
- Extend `JpaRepository<Entity, ID>` so Spring Data JPA generates parameterized `PreparedStatement` SQL queries automatically (preventing SQL injection).
- Custom JPQL `@Query` methods in `ParcelRepository.java`, `CustomerRepository.java`, `ComplaintRepository.java`, and `PinCodeDirectoryRepository.java` handle multi-filter searches safely.

### D. Layer 3 — Security & Exception Handling (`security/` & `exception/`)
- `SecurityConfig.java`: Disables session state (`SessionCreationPolicy.STATELESS`), configures CORS, sets `BCryptPasswordEncoder`, permits `/api/auth/login` and `/api/public/**`, restricts `/api/admin/**` to `ROLE_ADMIN`, and `/api/internal/**` to `ADMIN/STAFF/AGENT`.
- `JwtUtil.java`: Signs and verifies HMAC-SHA JWT tokens containing `username`, `role`, and `userId` (24h default, 7 days with Remember Me).
- `JwtAuthFilter.java`: Runs once per request, extracts `Authorization: Bearer <token>`, verifies user is still `isActive`, and sets `SecurityContextHolder`.
- `RateLimitFilter.java`: Sliding-window per-IP rate limiter (`60 req/min`) on `/api/public/track/**` and `/api/public/bulk-track`.
- `GlobalExceptionHandler.java` & `ApiException.java`: Returns clean JSON error responses without leaking stack traces or DB credentials.

### E. Layer 4 — Business Logic & Transactions (`service/` — 6 classes)
- `ParcelService.java`:
  - `generateUniqueTrackingNumber()`: Uses `SecureRandom` to create `CPT-YYYY-XXXXXX` and checks DB uniqueness.
  - `bookParcel(...)`: Marked `@Transactional` — creates/resolves sender & receiver, saves parcel, inserts initial `BOOKED` row in `tracking_history`, logs to `audit_logs`, and generates Base64 QR code in one atomic transaction.
  - `updateStatus(...)`: Enforces valid status transitions (blocks reverting `DELIVERED`, `CANCELLED`, or `LOST`; requires Proof of Delivery before setting `DELIVERED`; restricts `AGENT` updates to their own assigned parcels).
  - `toPublicTrackingDto(...)`: Strips phone numbers, emails, and street addresses for public privacy.
  - `bulkTrack(...)`: Validates up to 50 distinct tracking IDs in one query and returns found + not-found summaries.
- `DeliveryOperationsService.java`:
  - `assignParcel(...)`: Closes previous `ACTIVE` assignment as `REASSIGNED` and creates a new `ACTIVE` assignment + tracking event.
  - `recordAttempt(...)`: Increments `attemptNumber` historically and sets parcel to `DELIVERY_FAILED` on unsuccessful attempts.
  - `submitProofOfDelivery(...)`: Validates evidence file type (`jpg, jpeg, png, webp, pdf`) and size (`<= 5MB`), stores file safely, saves POD, marks parcel `DELIVERED`, appends `DELIVERED` event, and closes active assignment in one transaction.
- `QrCodeService.java`: Uses Google ZXing `QRCodeWriter` to encode the public tracking URL into a PNG QR code.
- `ReportService.java`: Computes live KPI counts and generates all 8 reports (`BOOKING`, `DELIVERY`, `PENDING`, `FAILED_DELIVERY`, `AGENT_PERFORMANCE`, `COMPLAINT`, `DAILY`, `MONTHLY`) from real MySQL queries.
- `AuditLogService.java`: Records sensitive administrative and operational actions.
- `DataSeeder.java`: Implements `CommandLineRunner` to seed `parcel_statuses`, `app_settings`, `pin_code_directory`, and initial demo users/parcels on first startup.

### F. Layer 5 — REST Controllers (`controller/` — 9 classes)
- `AuthController.java`: `/api/auth/login` (BCrypt check + 5-attempt 15-min lockout), `/me`, `/change-password`, `/logout`.
- `PublicController.java`: `/api/public/track/{id}`, `/bulk-track`, `/pincodes`, `/complaints`, `/complaints/lookup`, `/settings`.
- `DashboardController.java`: `/api/internal/dashboard` (6 KPIs, recent parcels, latest events, agent summary, open complaints).
- `ParcelController.java`: Booking, multi-filter search, tracking detail, bulk track, status update, cancel/archive, QR PNG download.
- `CustomerController.java`: Customer CRUD, search, soft deactivation, related parcels, delete protection.
- `DeliveryOperationsController.java`: Agents CRUD, assignments, attempts, POD multipart upload, evidence download.
- `ComplaintController.java`: Internal complaint search, create, status/priority/staff/resolution updates.
- `ReportController.java`: `/api/internal/reports` for all 8 reports.
- `AdminController.java`: `/api/admin/users`, `/settings`, `/pincodes`, `/audit-logs` (`ADMIN` role only).

---

## 5. Live End-to-End Demo Script (14:00 – 18:00)

1. Open **https://parsal-parivahanam.netlify.app**:
   - Track `CPT-2026-A7K921` → show timeline, delivery confirmation, and masked customer details.
   - Open **Bulk Tracking** → track 4 IDs at once.
2. Open **Staff Login** (`/login`):
   - Log in as `admin` / `Admin@123` → show **6 live KPI cards** on `/admin`.
   - Open **New Parcel Booking** → book a parcel → show auto-generated `CPT-2026-XXXXXX` + **QR Receipt**.
   - Open **Reports & Analytics** → show live chart + **Export CSV**.
3. Switch to **MySQL Workbench** (`Parsal-Parivahanam Cloud`):
   - Run `SELECT * FROM parsal_parivahanam_db.parcels ORDER BY parcel_id DESC;` to prove the newly booked parcel is persisted live in Railway Cloud MySQL.

---

## 6. Security, Business Rules & v0.0.2+ Roadmap (18:00 – 20:00)

- **Key Guarantees:** BCrypt password hashing, stateless JWT, role-based access control, parameterized JPA queries, single-transaction booking/POD, append-only tracking history, rate-limited public endpoints.
- **Future Roadmap (v0.0.2+):** Email/WhatsApp/SMS alerts, live OTP verification, GPS route tracking, online payment gateway, multi-branch management.
