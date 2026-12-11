# Campus Lost & Found Portal - System Architecture

## 1. System Overview
The **Campus Lost & Found Portal** is an enterprise-grade full-stack web application tailored for college campuses. It centralizes item recovery, eliminates scattered communications, runs automated heuristic match analysis, and delivers notifications in real-time.

```mermaid
graph TD
    UserClient[Web Browser / React 18 + Vite] -->|HTTPS REST| SpringBoot[Spring Boot 3.3.4 Application]
    UserClient -->|WSS / STOMP WebSocket| StompBroker[Spring WebSocket Message Broker]
    SpringBoot -->|Hibernate / JPA| MySQL[(MySQL 8 Database / H2)]
    SpringBoot -->|Flyway| Migrations[Flyway DB Migrations]
    SpringBoot -->|Matching Engine| Matcher[Matching Scoring Algorithm]
    Matcher -->|Trigger| StompBroker
    SpringBoot -->|Storage Abstraction| FileStore[Local Disk / Cloud Storage]
```

## 2. Core Layers
- **Presentation Layer (React 18 + TypeScript + Tailwind CSS)**: Component-driven architecture with TanStack React Query, React Router v6, Lucide icons, Dark/Light modes.
- **API & Security Layer (Spring Web + Spring Security + JWT)**: Stateless token authentication, role-based access control (`STUDENT`, `STAFF`, `ADMIN`), domain validation (`@vnrvjiet.in`).
- **Domain & Service Layer**: Business transactions, ownership claims, safe contact message relays, moderation lifecycle.
- **Intelligent Matching Engine**: Automatic 7-factor scoring engine with threshold-based confidence classifications.
- **Real-Time Notification Layer (Spring WebSocket + STOMP)**: Dedicated user queues and topics for real-time dispatch without polling.
- **Persistence Layer (Spring Data JPA + Flyway)**: Relational schema management with audit logging.
