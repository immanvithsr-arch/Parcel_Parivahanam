# Parsal-Parivahanam (PP)

**Speed · Reliability · Trust**

Professional Courier, Parcel Delivery, Shipment Tracking, and Logistics Management Platform (Version 1).

## Project Structure

```text
d:\Parcel\
├── database\
│   ├── schema.sql          # MySQL 8.0.46 relational schema (parsal_parivahanam_db)
│   └── seed.sql            # Statuses, Indian PIN codes, settings, sample customers
├── backend\
│   ├── pom.xml             # Spring Boot 3.3.5 + Java 17 + Security + JPA + ZXing QR
│   ├── .env.example        # Environment variable template
│   └── src\main\
│       ├── java\in\parsalparivahanam\
│       │   ├── controller\ # Public, Auth, Dashboard, Parcel, Customer, Ops, Report, Admin APIs
│       │   ├── entity\     # 13 JPA entities matching MySQL schema
│       │   ├── repository\ # Spring Data JPA repositories
│       │   ├── security\   # JWT auth filter, rate limiter, Spring Security config
│       │   ├── service\    # Transactional booking, tracking, POD, QR, reports, DataSeeder
│       │   └── exception\  # Global exception handler
│       └── resources\
│           └── application.yml
├── frontend\
│   ├── public\falcon-mascot.jpg
│   ├── package.json
│   ├── tailwind.config.js  # Heritage Navy (#18385B) & Gold (#C49A2A) design tokens
│   └── src\
│       ├── components\     # PublicLayout, AdminLayout, StatusBadge, TrackingTimeline
│       ├── context\        # AuthContext (JWT + Role-based access)
│       ├── pages\public\   # Home, Track, Bulk Track, Services, PIN Search, Help, Contact, Login
│       └── pages\admin\    # Dashboard, Book Parcel, Manage Parcels, Track, Bulk, Status, Customers, Agents, Attempts, POD, Complaints, Reports, Settings
└── docs\
    ├── ARCHITECTURE_AND_ERD.md
    └── USER_AND_ADMIN_GUIDE.md
```

## Quick Setup Instructions

### 1. Database Setup (MySQL 8.0.46)
Open MySQL Workbench (or MySQL CLI) and run:
1. `database/schema.sql` — creates `parsal_parivahanam_db` and all 13 tables.
2. `database/seed.sql` — inserts parcel statuses, PIN codes, and settings.
   *(Note: Spring Boot's `DataSeeder` also automatically seeds statuses, settings, PIN codes, sample customers, demo users, parcels, and tracking history on first boot if empty.)*

### 2. Backend Setup (Java 17 + Spring Boot)
1. Copy `backend/.env.example` values into your environment or update `backend/src/main/resources/application.yml` with your MySQL `DB_USERNAME` and `DB_PASSWORD`.
2. Run with Maven (or Maven Wrapper once generated):
   ```powershell
   cd d:\Parcel\backend
   mvn spring-boot:run
   ```
   Backend runs on `http://localhost:8080`.

### 3. Frontend Setup (React + TypeScript + Vite)
```powershell
cd d:\Parcel\frontend
npm.cmd install
npm.cmd run dev
```
Frontend runs on `http://localhost:5173` (proxying `/api` to `http://localhost:8080`).

## Default Seeded Accounts (for Testing)
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin@123` |
| Courier Staff | `staff1` | `Staff@123` |
| Delivery Agent | `agent1` | `Agent@123` |
| Delivery Agent | `agent2` | `Agent@123` |

## Sample Tracking IDs
- `CPT-2026-A7K921` (Delivered, with POD)
- `CPT-2026-B4M812` (Out for Delivery)
- `CPT-2026-C9P305` (In Transit)
- `CPT-2026-D2X619` (Delivery Failed, with Attempt #1 and Ticket `TKT-2026-1042`)
- `CPT-2026-E5R108` (Booked Today)
