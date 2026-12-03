-- ============================================================================
-- PARSAL-PARIVAHANAM (PP) - Seed Data
-- ============================================================================

USE parsal_parivahanam_db;

-- 1. Parcel Statuses
INSERT IGNORE INTO parcel_statuses (status_code, display_label, description, sort_order, is_terminal) VALUES
('BOOKED', 'Booked', 'Parcel booking registered and tracking ID generated.', 1, FALSE),
('PICKED_UP', 'Picked Up', 'Parcel collected from sender or drop-off counter.', 2, FALSE),
('IN_TRANSIT', 'In Transit', 'Shipment is moving between origin and destination sorting hubs.', 3, FALSE),
('AT_DESTINATION_HUB', 'At Destination Hub', 'Shipment arrived at the destination city delivery hub.', 4, FALSE),
('OUT_FOR_DELIVERY', 'Out for Delivery', 'Delivery agent has taken the parcel for final delivery.', 5, FALSE),
('DELIVERED', 'Delivered', 'Parcel successfully delivered and proof of delivery recorded.', 6, TRUE),
('DELIVERY_FAILED', 'Delivery Failed', 'Delivery attempt was unsuccessful; scheduled for re-attempt or action.', 7, FALSE),
('RETURN_TO_ORIGIN', 'Return to Origin', 'Shipment is being returned to the sender.', 8, FALSE),
('CANCELLED', 'Cancelled', 'Shipment booking was cancelled prior to dispatch.', 9, TRUE),
('LOST', 'Lost', 'Shipment reported lost during transit investigation.', 10, TRUE);

-- 2. PIN Code Directory (Sample Indian Postal Reference Data)
INSERT IGNORE INTO pin_code_directory (pin_code, post_office_name, area_name, city, district, state, is_serviceable) VALUES
('560001', 'Bengaluru GPO', 'MG Road / Vidhana Soudha', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', TRUE),
('560034', 'Koramangala', 'Koramangala 4th Block', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', TRUE),
('560102', 'HSR Layout', 'HSR Layout Sector 2', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', TRUE),
('560066', 'Whitefield', 'ITPL / Whitefield', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', TRUE),
('562110', 'Devanahalli', 'Chanakya University / Devanahalli', 'Bengaluru', 'Bengaluru Rural', 'Karnataka', TRUE),
('400001', 'Mumbai GPO', 'Fort / Ballard Estate', 'Mumbai', 'Mumbai', 'Maharashtra', TRUE),
('400050', 'Bandra West', 'Pali Hill / Bandra', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', TRUE),
('400076', 'Powai', 'Hiranandani / Powai', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', TRUE),
('411001', 'Pune GPO', 'Camp / MG Road', 'Pune', 'Pune', 'Maharashtra', TRUE),
('411057', 'Hinjewadi', 'Rajiv Gandhi Infotech Park', 'Pune', 'Pune', 'Maharashtra', TRUE),
('110001', 'New Delhi GPO', 'Connaught Place', 'New Delhi', 'New Delhi', 'Delhi', TRUE),
('110016', 'Hauz Khas', 'IIT / Green Park', 'New Delhi', 'South Delhi', 'Delhi', TRUE),
('110075', 'Dwarka', 'Dwarka Sector 10', 'New Delhi', 'South West Delhi', 'Delhi', TRUE),
('500001', 'Hyderabad GPO', 'Abids / Koti', 'Hyderabad', 'Hyderabad', 'Telangana', TRUE),
('500081', 'Madhapur', 'HITEC City', 'Hyderabad', 'Rangareddy', 'Telangana', TRUE),
('600001', 'Chennai GPO', 'Parrys / George Town', 'Chennai', 'Chennai', 'Tamil Nadu', TRUE),
('600042', 'Velachery', 'Velachery Main Road', 'Chennai', 'Chennai', 'Tamil Nadu', TRUE),
('700001', 'Kolkata GPO', 'BBD Bagh', 'Kolkata', 'Kolkata', 'West Bengal', TRUE),
('700091', 'Salt Lake', 'Sector V Salt Lake', 'Kolkata', 'North 24 Parganas', 'West Bengal', TRUE),
('380001', 'Ahmedabad GPO', 'Lal Darwaja', 'Ahmedabad', 'Ahmedabad', 'Gujarat', TRUE),
('302001', 'Jaipur GPO', 'MI Road', 'Jaipur', 'Jaipur', 'Rajasthan', TRUE),
('226001', 'Lucknow GPO', 'Hazratganj', 'Lucknow', 'Lucknow', 'Uttar Pradesh', TRUE),
('682001', 'Kochi Fort', 'Fort Kochi', 'Kochi', 'Ernakulam', 'Kerala', TRUE),
('160017', 'Chandigarh Sector 17', 'Sector 17 Plaza', 'Chandigarh', 'Chandigarh', 'Chandigarh', TRUE),
('462001', 'Bhopal GPO', 'TT Nagar', 'Bhopal', 'Bhopal', 'Madhya Pradesh', TRUE);

-- 3. Application Settings
INSERT IGNORE INTO app_settings (setting_key, setting_value, description) VALUES
('COMPANY_NAME', 'Parsal-Parivahanam', 'Official brand name'),
('COMPANY_ABBR', 'PP', 'Brand abbreviation'),
('SUPPORT_EMAIL', 'support@parsalparivahanam.in', 'Public support email'),
('SUPPORT_PHONE', '+91-80-4120-7890', 'Public helpline phone'),
('HEAD_OFFICE_ADDRESS', '14 Heritage Logistics Enclave, Devanahalli, Bengaluru - 562110', 'Registered office address'),
('MAX_BULK_TRACK_LIMIT', '50', 'Maximum tracking IDs per bulk request'),
('PUBLIC_RATE_LIMIT_PER_MIN', '60', 'Public tracking API rate limit per minute per IP');

-- 4. Customers
INSERT INTO customers (full_name, phone, email, address, city, district, state, pin_code, is_active) VALUES
('Aarav Sharma', '9845011223', 'aarav.sharma@example.in', '42 Residency Road, Ashok Nagar', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', '560001', TRUE),
('Meera Nair', '9820144556', 'meera.nair@example.in', '18 Pali Mala Road, Bandra West', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', '400050', TRUE),
('Rohan Deshmukh', '9823077889', 'rohan.d@example.in', 'Plot 7, Phase 2, Hinjewadi', 'Pune', 'Pune', 'Maharashtra', '411057', TRUE),
('Ananya Iyer', '9840033445', 'ananya.iyer@example.in', '12 Velachery Main Road', 'Chennai', 'Chennai', 'Tamil Nadu', '600042', TRUE),
('Vikram Malhotra', '9811055667', 'vikram.m@example.in', 'B-24 Connaught Place', 'New Delhi', 'New Delhi', 'Delhi', '110001', TRUE),
('Priya Chatterjee', '9830088990', 'priya.c@example.in', 'Salt Lake Sector V, Block EP', 'Kolkata', 'North 24 Parganas', 'West Bengal', '700091', TRUE),
('Karthik Reddy', '9849022334', 'karthik.r@example.in', 'Cyber Towers Road, Madhapur', 'Hyderabad', 'Rangareddy', 'Telangana', '500081', TRUE),
('Divya Joshi', '9829066778', 'divya.j@example.in', '55 MI Road, Panch Batti', 'Jaipur', 'Jaipur', 'Rajasthan', '302001', TRUE);
