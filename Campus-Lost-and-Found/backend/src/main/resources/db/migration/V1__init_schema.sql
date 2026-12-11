-- ==========================================================
-- Campus Lost & Found Portal - Database Migration V1
-- Schema Definition
-- ==========================================================

-- Table: users
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    student_employee_id VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    department VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'STUDENT',
    avatar_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: item_categories
CREATE TABLE IF NOT EXISTS item_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    icon_name VARCHAR(50) DEFAULT 'Package',
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: locations
CREATE TABLE IF NOT EXISTS locations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    building VARCHAR(100),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: items (Combined Lost & Found reports with type discriminator)
CREATE TABLE IF NOT EXISTS items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_type VARCHAR(20) NOT NULL, -- 'LOST' or 'FOUND'
    name VARCHAR(150) NOT NULL,
    category_id BIGINT NOT NULL,
    location_id BIGINT NOT NULL,
    location_details VARCHAR(255),
    description TEXT NOT NULL,
    event_date DATE NOT NULL,
    event_time VARCHAR(20),
    color VARCHAR(50),
    brand VARCHAR(100),
    identifying_characteristics TEXT,
    contact_preference VARCHAR(50) DEFAULT 'PORTAL_MESSAGE',
    image_url VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, MATCHED, CLAIMED, HANDED_OVER, RESOLVED, EXPIRED
    reporter_id BIGINT NOT NULL,
    moderation_status VARCHAR(30) DEFAULT 'APPROVED', -- PENDING, APPROVED, REJECTED
    moderation_notes VARCHAR(500),
    resolved_at TIMESTAMP NULL,
    resolved_by_id BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES item_categories(id),
    CONSTRAINT fk_items_location FOREIGN KEY (location_id) REFERENCES locations(id),
    CONSTRAINT fk_items_reporter FOREIGN KEY (reporter_id) REFERENCES users(id),
    CONSTRAINT fk_items_resolver FOREIGN KEY (resolved_by_id) REFERENCES users(id)
);

CREATE INDEX idx_items_type_status ON items(item_type, status);
CREATE INDEX idx_items_category ON items(category_id);
CREATE INDEX idx_items_location ON items(location_id);
CREATE INDEX idx_items_event_date ON items(event_date);
CREATE INDEX idx_items_reporter ON items(reporter_id);

-- Table: matches (Potential matches between lost item and found item)
CREATE TABLE IF NOT EXISTS matches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    lost_item_id BIGINT NOT NULL,
    found_item_id BIGINT NOT NULL,
    match_score INT NOT NULL,
    match_level VARCHAR(30) NOT NULL, -- HIGH, POSSIBLE, LOW
    matching_factors TEXT,
    different_factors TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, ACCEPTED, REJECTED, RESOLVED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_matches_lost FOREIGN KEY (lost_item_id) REFERENCES items(id) ON DELETE CASCADE,
    CONSTRAINT fk_matches_found FOREIGN KEY (found_item_id) REFERENCES items(id) ON DELETE CASCADE,
    CONSTRAINT uq_lost_found_match UNIQUE (lost_item_id, found_item_id)
);

CREATE INDEX idx_matches_lost_item ON matches(lost_item_id);
CREATE INDEX idx_matches_found_item ON matches(found_item_id);

-- Table: match_messages (Safe Contact internal conversation)
CREATE TABLE IF NOT EXISTS match_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    match_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    recipient_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN DEFAULT FALSE,
    CONSTRAINT fk_msg_match FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
    CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id),
    CONSTRAINT fk_msg_recipient FOREIGN KEY (recipient_id) REFERENCES users(id)
);

CREATE INDEX idx_match_messages_match ON match_messages(match_id);

-- Table: claims (Claim submission and verification)
CREATE TABLE IF NOT EXISTS claims (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_id BIGINT NOT NULL,
    claimant_id BIGINT NOT NULL,
    proof_description TEXT NOT NULL,
    verification_details TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    reviewed_by_id BIGINT NULL,
    review_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_claims_item FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    CONSTRAINT fk_claims_claimant FOREIGN KEY (claimant_id) REFERENCES users(id),
    CONSTRAINT fk_claims_reviewer FOREIGN KEY (reviewed_by_id) REFERENCES users(id)
);

CREATE INDEX idx_claims_item ON claims(item_id);
CREATE INDEX idx_claims_claimant ON claims(claimant_id);

-- Table: notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- POTENTIAL_MATCH, REPORT_APPROVED, REPORT_REJECTED, ITEM_CLAIMED, ITEM_RESOLVED, SYSTEM_NOTIFICATION, NEW_MESSAGE
    related_item_id BIGINT NULL,
    related_match_id BIGINT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_notifications_item FOREIGN KEY (related_item_id) REFERENCES items(id) ON DELETE SET NULL,
    CONSTRAINT fk_notifications_match FOREIGN KEY (related_match_id) REFERENCES matches(id) ON DELETE SET NULL
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);

-- Table: notification_preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    email_notifications BOOLEAN DEFAULT TRUE,
    websocket_notifications BOOLEAN DEFAULT TRUE,
    match_alerts BOOLEAN DEFAULT TRUE,
    claim_updates BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_pref_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table: audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    user_email VARCHAR(150),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(50),
    details TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);

-- Table: moderation_reports (Suspicious content flags)
CREATE TABLE IF NOT EXISTS moderation_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    reported_item_id BIGINT NOT NULL,
    reason VARCHAR(100) NOT NULL,
    details TEXT,
    status VARCHAR(30) DEFAULT 'PENDING', -- PENDING, REVIEWED, DISMISSED
    reviewed_by_id BIGINT NULL,
    moderation_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mod_reporter FOREIGN KEY (reporter_id) REFERENCES users(id),
    CONSTRAINT fk_mod_item FOREIGN KEY (reported_item_id) REFERENCES items(id) ON DELETE CASCADE,
    CONSTRAINT fk_mod_reviewer FOREIGN KEY (reviewed_by_id) REFERENCES users(id)
);
