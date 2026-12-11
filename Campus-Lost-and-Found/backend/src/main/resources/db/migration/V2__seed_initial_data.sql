-- ==========================================================
-- Campus Lost & Found Portal - Database Migration V2
-- Seed Initial Data
-- ==========================================================

-- Seed Categories
INSERT INTO item_categories (id, name, description, icon_name, active) VALUES
(1, 'Electronics', 'Laptops, chargers, headphones, calculators, USB drives', 'Laptop', TRUE),
(2, 'Mobile Phones', 'Smartphones, iPhones, feature phones, cases', 'Smartphone', TRUE),
(3, 'Laptops', 'All notebook computers, MacBooks, gaming laptops', 'Computer', TRUE),
(4, 'Wallets', 'Wallets, purses, coin pouches, money clips', 'Wallet', TRUE),
(5, 'ID Cards', 'College ID cards, driving licenses, government IDs, metro passes', 'CreditCard', TRUE),
(6, 'Keys', 'Hostel keys, room keys, vehicle keys, keychains', 'Key', TRUE),
(7, 'Bags', 'Backpacks, laptop bags, totes, gym bags', 'Briefcase', TRUE),
(8, 'Books', 'Textbooks, notebooks, reference books, library books', 'Book', TRUE),
(9, 'Documents', 'Certificates, project files, exam hall tickets, receipts', 'FileText', TRUE),
(10, 'Accessories', 'Water bottles, umbrellas, specs/glasses cases, power banks', 'Glasses', TRUE),
(11, 'Clothing', 'Jackets, hoodies, lab coats, scarves, caps', 'Shirt', TRUE),
(12, 'Watches', 'Smartwatches, analog watches, fitness bands', 'Watch', TRUE),
(13, 'Jewelry', 'Rings, chains, bracelets, earrings', 'Sparkles', TRUE),
(14, 'Stationery', 'Pencil cases, scientific calculators, drafters, art kits', 'PenTool', TRUE),
(15, 'Other', 'Items that do not fit into other categories', 'HelpCircle', TRUE);

-- Seed Campus Locations
INSERT INTO locations (id, name, description, building, active) VALUES
(1, 'Main Block', 'Administrative offices, reception, principal office', 'Administrative Building', TRUE),
(2, 'Library', 'Central Knowledge Resource Centre, study halls, digital library', 'Central Library', TRUE),
(3, 'CSE Block', 'Computer Science labs, classrooms, faculty rooms', 'B-Block (PG/CSE)', TRUE),
(4, 'ECE Block', 'Electronics and Communication labs and classrooms', 'C-Block', TRUE),
(5, 'Cafeteria', 'Central canteen, food court and outdoor dining area', 'Student Activity Center', TRUE),
(6, 'Auditorium', 'Main college auditorium and open air theater (OAT)', 'K.S. Auditorium', TRUE),
(7, 'Parking', 'Two-wheeler and four-wheeler vehicle parking lots', 'South Gate Parking', TRUE),
(8, 'Sports Ground', 'Football ground, cricket nets, basketball and tennis courts', 'Sports Complex', TRUE),
(9, 'Hostel', 'Boys and Girls campus hostels, mess halls', 'Campus Residential Complex', TRUE),
(10, 'Laboratory', 'Basic Sciences, Mechanical, Civil and Electrical workshops', 'Engineering Workshops', TRUE),
(11, 'Seminar Hall', 'Department seminar halls, conference rooms', 'Multiple Blocks', TRUE),
(12, 'Bus Area', 'College bus boarding bay and transport depot', 'North Gate Depot', TRUE),
(13, 'Other', 'Other campus premises, gardens, pathways', 'General Campus', TRUE);

-- Seed Initial Users (Password for all seed users is 'Password123!' -> BCrypt hash)
-- BCrypt: $2a$10$wN31k.bEep621aU7kZqK1eJpYm5e2a2P9U5f.W3yPmsr6yC5E2Y1u
INSERT INTO users (id, full_name, email, student_employee_id, password, department, role, avatar_url) VALUES
(1, 'System Administrator', 'admin@vnrvjiet.in', 'ADM-1001', '$2a$10$LV/A0aYk/KEP4ncCfWsqnuFLtahtYrLp52nQH05aMpkmPBGz5.E0a', 'Campus IT & Admin', 'ADMIN', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'),
(2, 'Officer Ramesh Kumar', 'staff@vnrvjiet.in', 'STF-2001', '$2a$10$LV/A0aYk/KEP4ncCfWsqnuFLtahtYrLp52nQH05aMpkmPBGz5.E0a', 'Student Welfare & Security', 'STAFF', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'),
(3, 'Srikanth Manohar', 'student@vnrvjiet.in', '22071A0501', '$2a$10$LV/A0aYk/KEP4ncCfWsqnuFLtahtYrLp52nQH05aMpkmPBGz5.E0a', 'Computer Science & Engineering', 'STUDENT', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150'),
(4, 'Rahul Sharma', 'rahul@vnrvjiet.in', '22071A0545', '$2a$10$LV/A0aYk/KEP4ncCfWsqnuFLtahtYrLp52nQH05aMpkmPBGz5.E0a', 'Computer Science & Engineering', 'STUDENT', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'),
(5, 'Priya Venkatesh', 'priya@vnrvjiet.in', '22071A0412', '$2a$10$LV/A0aYk/KEP4ncCfWsqnuFLtahtYrLp52nQH05aMpkmPBGz5.E0a', 'Electronics & Communication', 'STUDENT', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150');

-- Notification Preferences for Seed Users
INSERT INTO notification_preferences (user_id, email_notifications, websocket_notifications, match_alerts, claim_updates) VALUES
(1, TRUE, TRUE, TRUE, TRUE),
(2, TRUE, TRUE, TRUE, TRUE),
(3, TRUE, TRUE, TRUE, TRUE),
(4, TRUE, TRUE, TRUE, TRUE),
(5, TRUE, TRUE, TRUE, TRUE);

-- Seed Sample Items to provide a rich realistic experience right out of the box
-- Item 1: Lost Black HP Laptop (Reported by Student 3)
INSERT INTO items (id, item_type, name, category_id, location_id, location_details, description, event_date, event_time, color, brand, identifying_characteristics, contact_preference, image_url, status, reporter_id, moderation_status) VALUES
(1, 'LOST', 'Black HP Pavilion Laptop', 3, 2, '2nd Floor Reference Section Table 4', 'Black HP 15-inch laptop with a distinctive GitHub Octocat sticker near trackpad. Lost during evening study session.', '2026-10-01', '16:30', 'Black', 'HP', 'GitHub Octocat sticker near trackpad, small scratch on top lid', 'PORTAL_MESSAGE', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600', 'ACTIVE', 3, 'APPROVED');

-- Item 2: Found Black HP Laptop (Reported by Student 4)
INSERT INTO items (id, item_type, name, category_id, location_id, location_details, description, event_date, event_time, color, brand, identifying_characteristics, contact_preference, image_url, status, reporter_id, moderation_status) VALUES
(2, 'FOUND', 'Black HP Laptop', 3, 2, 'Library 2nd Floor reading desk', 'Found a black HP laptop left unattended on the desk after closing hours. Handed to librarian desk.', '2026-10-01', '17:45', 'Black', 'HP', 'Has coding stickers on palm rest', 'PORTAL_MESSAGE', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600', 'ACTIVE', 4, 'APPROVED');

-- Item 3: Lost Blue Wildcraft Backpack
INSERT INTO items (id, item_type, name, category_id, location_id, location_details, description, event_date, event_time, color, brand, identifying_characteristics, contact_preference, image_url, status, reporter_id, moderation_status) VALUES
(3, 'LOST', 'Navy Blue Wildcraft Backpack', 7, 5, 'Near Juice counter seating', 'Contains semester 5 lecture notes, water bottle, and calculator pouch.', '2026-10-02', '13:15', 'Navy Blue', 'Wildcraft', 'Red zipper pulls, keychain with Marvel Captain America shield', 'PORTAL_MESSAGE', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', 'ACTIVE', 5, 'APPROVED');

-- Item 4: Found Fastrack Watch
INSERT INTO items (id, item_type, name, category_id, location_id, location_details, description, event_date, event_time, color, brand, identifying_characteristics, contact_preference, image_url, status, reporter_id, moderation_status) VALUES
(4, 'FOUND', 'Silver Fastrack Chronograph Watch', 12, 8, 'Basketball court bleachers', 'Found silver metallic wristwatch with black dial on the first tier of the spectator bleachers.', '2026-10-02', '18:00', 'Silver', 'Fastrack', 'Black round dial, double clasp metal strap', 'PORTAL_MESSAGE', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600', 'ACTIVE', 4, 'APPROVED');

-- Item 5: Lost College ID Card
INSERT INTO items (id, item_type, name, category_id, location_id, location_details, description, event_date, event_time, color, brand, identifying_characteristics, contact_preference, image_url, status, reporter_id, moderation_status) VALUES
(5, 'LOST', 'Student College ID Card', 5, 3, 'CSE 3rd floor corridor', 'VNR VJIET RFID Student ID card inside a transparent plastic holder with blue college lanyard.', '2026-10-03', '11:00', 'White', 'College ID', 'Blue lanyard with college emblem', 'PORTAL_MESSAGE', 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=600', 'ACTIVE', 3, 'APPROVED');

-- Seed Initial High Match between Item 1 (Lost HP Laptop) and Item 2 (Found HP Laptop)
INSERT INTO matches (id, lost_item_id, found_item_id, match_score, match_level, matching_factors, different_factors, status) VALUES
(1, 1, 2, 92, 'HIGH', '["Category: Laptops (+25)", "Location: Library (+20)", "Item name similarity (+20)", "Color: Black (+10)", "Brand: HP (+10)", "Report Date Proximity (+7)"]', '["Slight time variance: 16:30 vs 17:45"]', 'PENDING');

-- Notification for Student 3 regarding the match
INSERT INTO notifications (id, user_id, title, message, type, related_item_id, related_match_id, is_read) VALUES
(1, 3, 'Potential Match Found', 'Your lost "Black HP Pavilion Laptop" has a 92% potential match with a found item reported at the Library.', 'POTENTIAL_MATCH', 1, 1, FALSE);

-- Audit log for seed
INSERT INTO audit_logs (user_id, user_email, action, entity_type, entity_id, details, ip_address) VALUES
(1, 'admin@vnrvjiet.in', 'SYSTEM_INITIALIZATION', 'SYSTEM', '1', 'Campus Lost and Found system initialized with seed data', '127.0.0.1');
