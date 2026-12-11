# REST API Specification

Interactive Swagger UI documentation is available at:
`http://localhost:8080/swagger-ui.html`

## Authentication
| Method | Endpoint | Description | Role |
|---|---|---|---|
| POST | `/api/auth/register` | Register student/staff account | Public |
| POST | `/api/auth/login` | Authenticate & retrieve JWT | Public |
| GET | `/api/auth/me` | Fetch authenticated profile | Authenticated |

## Items & Reports
| Method | Endpoint | Description | Role |
|---|---|---|---|
| GET | `/api/items` | Search & filter items with pagination | Public |
| GET | `/api/items/{id}` | Detailed item report & matches | Public |
| POST | `/api/items` | Report lost or found item | Authenticated |
| POST | `/api/items/lost-reports` | Dedicated lost report shortcut | Authenticated |
| POST | `/api/items/found-reports` | Dedicated found report shortcut | Authenticated |
| PUT | `/api/items/{id}` | Update item report | Owner / Admin |
| DELETE | `/api/items/{id}` | Delete item report | Owner / Admin |
| POST | `/api/items/{id}/resolve` | Mark item as resolved/recovered | Owner / Staff |
| GET | `/api/items/my-reports` | Retrieve user's submitted reports | Authenticated |
| GET | `/api/items/dashboard-stats`| Dashboard counter statistics | Authenticated |
| POST | `/api/items/{id}/flag` | Flag inappropriate item report | Authenticated |

## Matching Engine & Safe Contact
| Method | Endpoint | Description | Role |
|---|---|---|---|
| GET | `/api/matches` | Get potential matches for user | Authenticated |
| GET | `/api/matches/{id}` | Get match breakdown details | Authenticated |
| POST | `/api/matches/{id}/reject` | Mark match as 'Not a Match' | Authenticated |
| POST | `/api/matches/{id}/accept` | Confirm valid match | Authenticated |
| POST | `/api/matches/{id}/messages` | Send safe internal message | Match Parties |
| GET | `/api/matches/{id}/messages` | View safe contact thread | Match Parties |

## Ownership Claims
| Method | Endpoint | Description | Role |
|---|---|---|---|
| POST | `/api/claims/items/{id}` | Submit ownership proof claim | Authenticated |
| POST | `/api/claims/{id}/review` | Approve/Reject ownership claim | Reporter / Staff |
| GET | `/api/claims/my-claims` | Submitted claims | Authenticated |
| GET | `/api/claims/received` | Claims received on reports | Reporter |

## Admin & Moderation
| Method | Endpoint | Description | Role |
|---|---|---|---|
| GET | `/api/admin/stats` | Platform-wide analytics | Admin / Staff |
| GET | `/api/admin/users` | User management directory | Admin |
| PUT | `/api/admin/users/{id}/role`| Change user role | Admin |
| GET | `/api/admin/reports` | Flagged moderation items | Admin / Staff |
| PUT | `/api/admin/reports/{id}/approve` | Dismiss flag | Admin / Staff |
| PUT | `/api/admin/reports/{id}/reject` | Deactivate reported item | Admin / Staff |
| GET | `/api/admin/audit-logs` | Security audit trail | Admin |
