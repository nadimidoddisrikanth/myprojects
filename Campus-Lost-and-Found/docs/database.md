# Database Architecture & Flyway Migrations

The database layer utilizes MySQL 8+ with Hibernate JPA and automated Flyway schema migrations located in `db/migration/`.

## Key Tables & Relationships
- `users`: Core credentials, roles (`STUDENT`, `STAFF`, `ADMIN`), department, student/employee IDs.
- `item_categories`: Configurable categories (Laptops, ID Cards, Keys, Wallets, etc.).
- `locations`: Campus locations (Library, Main Block, Cafeteria, Sports Ground, etc.).
- `items`: Master report table with discriminator `item_type` (`LOST` vs `FOUND`), event timestamps, attributes, image URL, and foreign keys to reporter and resolver.
- `matches`: Composite relation between lost item and found item with computed score (0-100), classification level (`HIGH`, `POSSIBLE`, `LOW`), JSON factors, and resolution state.
- `match_messages`: Private message exchange thread attached to a specific match, enabling communication without exposing personal contacts.
- `claims`: Verification submissions for ownership claims with proof descriptions, review notes, and status (`PENDING`, `APPROVED`, `REJECTED`).
- `notifications`: User notifications with read flags and direct relations to items and matches.
- `audit_logs`: Immutable tracking records for administrative and lifecycle events.
