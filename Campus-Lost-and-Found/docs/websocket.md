# Real-Time WebSocket Architecture (STOMP)

## 1. Connection Endpoint
- WebSocket URL: `ws://localhost:8080/ws` (or HTTP SockJS fallback `http://localhost:8080/ws`)
- Supported protocols: STOMP over WebSocket & SockJS.

## 2. Topic & Queue Destinations
- User Notifications Topic:
  `/topic/notifications/{userId}`
  Receives real-time `NotificationResponse` JSON payloads upon match discovery, claim reviews, and chat messages.
- User Unread Count Topic:
  `/topic/notifications/{userId}/count`
  Receives immediate updates: `{"unreadCount": N}`
- User Private Queue:
  `/user/{userId}/queue/notifications`

## 3. Real-Time Matching Notification Workflow
1. Student A reports a lost item (e.g. "Black HP Laptop" at "Library").
2. Matching Service scans active found reports and calculates scores based on 7 factors.
3. If score >= 40, a `Match` record is generated and persisted.
4. `NotificationService` formats a notification and dispatches it through `SimpMessagingTemplate` to `/topic/notifications/{userId}`.
5. The frontend STOMP client receives the frame instantly without polling or page refresh.
6. The navbar notification bell badge increments, and a floating interactive `NotificationToast` appears.
