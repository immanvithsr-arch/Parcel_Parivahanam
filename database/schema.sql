-- ============================================================================
-- PARSAL-PARIVAHANAM (PP) - MySQL 8.0.46 Database Schema
-- Database: parsal_parivahanam_db
-- ============================================================================

CREATE DATABASE IF NOT EXISTS parsal_parivahanam_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE parsal_parivahanam_db;

-- 1. Users (Admin, Courier Staff, Delivery Agents)
CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(60) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    role ENUM('ADMIN', 'STAFF', 'AGENT') NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until DATETIME NULL,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_active (is_active)
) ENGINE=InnoDB;

-- 2. Customers (Senders & Receivers)
CREATE TABLE IF NOT EXISTS customers (
    customer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120) NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    district VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    pin_code VARCHAR(10) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_customers_phone (phone),
    INDEX idx_customers_name (full_name),
    INDEX idx_customers_pincode (pin_code)
) ENGINE=InnoDB;

-- 3. Parcel Statuses Reference Table
CREATE TABLE IF NOT EXISTS parcel_statuses (
    status_code VARCHAR(30) PRIMARY KEY,
    display_label VARCHAR(60) NOT NULL,
    description VARCHAR(255) NOT NULL,
    sort_order INT NOT NULL,
    is_terminal BOOLEAN NOT NULL DEFAULT FALSE
) ENGINE=InnoDB;

-- 4. Delivery Agents
CREATE TABLE IF NOT EXISTS delivery_agents (
    agent_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120) NULL,
    vehicle_number VARCHAR(30) NOT NULL,
    assigned_area VARCHAR(120) NOT NULL,
    employment_status ENUM('ACTIVE', 'ON_LEAVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_agent_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_agents_status (employment_status),
    INDEX idx_agents_area (assigned_area)
) ENGINE=InnoDB;

-- 5. Parcels
CREATE TABLE IF NOT EXISTS parcels (
    parcel_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tracking_number VARCHAR(30) NOT NULL UNIQUE,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    parcel_type VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    weight_kg DECIMAL(8, 2) NOT NULL,
    booking_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expected_delivery_date DATE NULL,
    service_type ENUM('STANDARD', 'EXPRESS', 'SAME_DAY') NOT NULL DEFAULT 'STANDARD',
    origin_pin VARCHAR(10) NOT NULL,
    destination_pin VARCHAR(10) NOT NULL,
    destination_city VARCHAR(80) NOT NULL,
    delivery_charge DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('CASH', 'UPI', 'CARD', 'PREPAID', 'COD') NOT NULL DEFAULT 'PREPAID',
    payment_status ENUM('PAID', 'PENDING', 'COD_COLLECTED') NOT NULL DEFAULT 'PAID',
    current_status VARCHAR(30) NOT NULL DEFAULT 'BOOKED',
    current_location VARCHAR(150) NOT NULL,
    current_agent_id BIGINT NULL,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_by BIGINT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_parcel_sender FOREIGN KEY (sender_id) REFERENCES customers(customer_id),
    CONSTRAINT fk_parcel_receiver FOREIGN KEY (receiver_id) REFERENCES customers(customer_id),
    CONSTRAINT fk_parcel_status FOREIGN KEY (current_status) REFERENCES parcel_statuses(status_code),
    CONSTRAINT fk_parcel_agent FOREIGN KEY (current_agent_id) REFERENCES delivery_agents(agent_id) ON DELETE SET NULL,
    CONSTRAINT fk_parcel_creator FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_parcels_tracking (tracking_number),
    INDEX idx_parcels_status (current_status),
    INDEX idx_parcels_booking_date (booking_date),
    INDEX idx_parcels_dest_city (destination_city),
    INDEX idx_parcels_agent (current_agent_id)
) ENGINE=InnoDB;

-- 6. Tracking History (Append-Only Event Log)
CREATE TABLE IF NOT EXISTS tracking_history (
    history_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parcel_id BIGINT NOT NULL,
    status_code VARCHAR(30) NOT NULL,
    location VARCHAR(150) NOT NULL,
    remarks VARCHAR(500) NULL,
    updated_by BIGINT NULL,
    event_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_parcel FOREIGN KEY (parcel_id) REFERENCES parcels(parcel_id) ON DELETE CASCADE,
    CONSTRAINT fk_history_status FOREIGN KEY (status_code) REFERENCES parcel_statuses(status_code),
    CONSTRAINT fk_history_user FOREIGN KEY (updated_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_history_parcel (parcel_id),
    INDEX idx_history_event_at (event_at)
) ENGINE=InnoDB;

-- 7. Delivery Assignments
CREATE TABLE IF NOT EXISTS delivery_assignments (
    assignment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parcel_id BIGINT NOT NULL,
    agent_id BIGINT NOT NULL,
    assigned_by BIGINT NULL,
    assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    assignment_status ENUM('ACTIVE', 'COMPLETED', 'REASSIGNED', 'CANCELLED') NOT NULL DEFAULT 'ACTIVE',
    notes VARCHAR(255) NULL,
    closed_at DATETIME NULL,
    CONSTRAINT fk_assign_parcel FOREIGN KEY (parcel_id) REFERENCES parcels(parcel_id) ON DELETE CASCADE,
    CONSTRAINT fk_assign_agent FOREIGN KEY (agent_id) REFERENCES delivery_agents(agent_id),
    CONSTRAINT fk_assign_user FOREIGN KEY (assigned_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_assign_parcel (parcel_id),
    INDEX idx_assign_agent (agent_id),
    INDEX idx_assign_status (assignment_status)
) ENGINE=InnoDB;

-- 8. Delivery Attempts
CREATE TABLE IF NOT EXISTS delivery_attempts (
    attempt_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parcel_id BIGINT NOT NULL,
    agent_id BIGINT NOT NULL,
    attempt_number INT NOT NULL,
    attempt_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    attempt_result ENUM('SUCCESSFUL', 'CUSTOMER_UNAVAILABLE', 'INCORRECT_ADDRESS', 'CUSTOMER_REFUSED', 'OTHER') NOT NULL,
    failure_reason VARCHAR(255) NULL,
    remarks VARCHAR(500) NULL,
    next_attempt_date DATE NULL,
    CONSTRAINT fk_attempt_parcel FOREIGN KEY (parcel_id) REFERENCES parcels(parcel_id) ON DELETE CASCADE,
    CONSTRAINT fk_attempt_agent FOREIGN KEY (agent_id) REFERENCES delivery_agents(agent_id),
    INDEX idx_attempt_parcel (parcel_id),
    INDEX idx_attempt_agent (agent_id)
) ENGINE=InnoDB;

-- 9. Proof of Delivery (POD)
CREATE TABLE IF NOT EXISTS proof_of_delivery (
    pod_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parcel_id BIGINT NOT NULL UNIQUE,
    agent_id BIGINT NOT NULL,
    recipient_name VARCHAR(120) NOT NULL,
    relationship_to_receiver VARCHAR(80) NOT NULL,
    delivered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    proof_type ENUM('RECIPIENT_CONFIRMATION', 'SIGNATURE', 'PHOTO', 'OTP_CONFIRMATION_RECORD') NOT NULL,
    evidence_file_path VARCHAR(255) NULL,
    remarks VARCHAR(500) NULL,
    CONSTRAINT fk_pod_parcel FOREIGN KEY (parcel_id) REFERENCES parcels(parcel_id) ON DELETE CASCADE,
    CONSTRAINT fk_pod_agent FOREIGN KEY (agent_id) REFERENCES delivery_agents(agent_id)
) ENGINE=InnoDB;

-- 10. Complaints
CREATE TABLE IF NOT EXISTS complaints (
    complaint_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_number VARCHAR(30) NOT NULL UNIQUE,
    parcel_id BIGINT NULL,
    tracking_number VARCHAR(30) NULL,
    customer_id BIGINT NULL,
    reporter_name VARCHAR(120) NOT NULL,
    reporter_contact VARCHAR(120) NOT NULL,
    category ENUM('DELAYED_DELIVERY', 'DAMAGED_PARCEL', 'MISSING_PARCEL', 'INCORRECT_DELIVERY', 'ADDRESS_ISSUE', 'OTHER') NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT') NOT NULL DEFAULT 'MEDIUM',
    status ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED') NOT NULL DEFAULT 'OPEN',
    assigned_staff_id BIGINT NULL,
    resolution_remarks TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaint_parcel FOREIGN KEY (parcel_id) REFERENCES parcels(parcel_id) ON DELETE SET NULL,
    CONSTRAINT fk_complaint_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE SET NULL,
    CONSTRAINT fk_complaint_staff FOREIGN KEY (assigned_staff_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_complaints_ticket (ticket_number),
    INDEX idx_complaints_tracking (tracking_number),
    INDEX idx_complaints_status (status)
) ENGINE=InnoDB;

-- 11. PIN Code Directory
CREATE TABLE IF NOT EXISTS pin_code_directory (
    pin_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pin_code VARCHAR(10) NOT NULL,
    post_office_name VARCHAR(120) NOT NULL,
    area_name VARCHAR(120) NOT NULL,
    city VARCHAR(80) NOT NULL,
    district VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    is_serviceable BOOLEAN NOT NULL DEFAULT TRUE,
    INDEX idx_pin_code (pin_code),
    INDEX idx_pin_city (city),
    INDEX idx_pin_area (area_name),
    INDEX idx_pin_po (post_office_name)
) ENGINE=InnoDB;

-- 12. Application Settings
CREATE TABLE IF NOT EXISTS app_settings (
    setting_key VARCHAR(80) PRIMARY KEY,
    setting_value VARCHAR(500) NOT NULL,
    description VARCHAR(255) NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 13. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    username VARCHAR(60) NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id VARCHAR(60) NULL,
    details VARCHAR(500) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_audit_created (created_at),
    INDEX idx_audit_entity (entity_type, entity_id)
) ENGINE=InnoDB;
