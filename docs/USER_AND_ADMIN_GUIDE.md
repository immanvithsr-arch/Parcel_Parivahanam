# Parsal-Parivahanam — User, Admin & Testing Guide

## 1. Customer User Guide
1. **Track a Parcel**: Enter your `CPT-YYYY-XXXXXX` tracking ID on the Home or Track Shipment page to view current status, location, expected delivery date, failed attempts, and full checkpoint timeline.
2. **Bulk Tracking**: Paste up to 50 tracking IDs separated by commas, spaces, or newlines on `/bulk-tracking` and click **Track All**.
3. **PIN Code Search**: Search by 6-digit PIN code, city, area, or post office on `/pincode-search`.
4. **Complaints**: Submit a complaint on `/contact` to receive a `TKT-YYYY-XXXX` ticket number. Check resolution status using both your Ticket Number and Tracking Number.

## 2. Staff & Admin Guide
1. **Login**: Navigate to `/login` and sign in with your `ADMIN`, `STAFF`, or `AGENT` credentials.
2. **Book a Parcel**: Go to **New Parcel Booking**, select or create Sender and Receiver, enter parcel and payment details, and click **Register Parcel**. Print the QR-enabled receipt immediately.
3. **Assign Delivery Agent**: In **Manage Parcels**, click the truck icon on an active parcel to assign an `ACTIVE` delivery agent.
4. **Update Status**: Use **Status Updates** to append `PICKED_UP`, `IN_TRANSIT`, `AT_DESTINATION_HUB`, `OUT_FOR_DELIVERY`, etc.
5. **Record Delivery Attempt**: If delivery fails, record an attempt in **Delivery Attempts** with failure reason and next attempt date.
6. **Confirm Delivery (POD)**: In **Proof of Delivery**, select the parcel, enter recipient name, relationship, proof type, and optional evidence attachment (JPG/PNG/WEBP/PDF up to 5MB). Confirming POD automatically marks the parcel `DELIVERED` and closes the active assignment.
7. **Reports**: Open **Reports & Analytics**, choose any of the 8 report types, apply filters, inspect the chart, and click **Export CSV**.

## 3. Verification & Testing Checklist
- **Public Tracking**: Verify `CPT-2026-A7K921` shows timeline + delivery confirmation without exposing phone/address.
- **Bulk Tracking**: Verify 4+ IDs return found/not-found counts; verify >50 IDs is rejected.
- **Transactional Booking**: Book a new parcel and verify `BOOKED` history event + QR code are created together.
- **Status Guard**: Attempt to revert a `DELIVERED` parcel to `IN_TRANSIT` — verify backend rejects with 400.
- **Role Permissions**: Log in as `agent1` (`AGENT`) and verify Admin Settings and Customer Management are restricted.
- **POD Workflow**: Submit POD for `CPT-2026-B4M812` and verify status changes to `DELIVERED`.
