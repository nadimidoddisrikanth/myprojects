export type Role = 'STUDENT' | 'STAFF' | 'ADMIN';

export type ItemType = 'LOST' | 'FOUND';

export type ItemStatus = 'ACTIVE' | 'MATCHED' | 'CLAIMED' | 'HANDED_OVER' | 'RESOLVED' | 'EXPIRED';

export type ModerationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type MatchLevel = 'HIGH' | 'POSSIBLE' | 'LOW';

export type MatchStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'RESOLVED';

export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type NotificationType =
  | 'POTENTIAL_MATCH'
  | 'REPORT_APPROVED'
  | 'REPORT_REJECTED'
  | 'ITEM_CLAIMED'
  | 'ITEM_RESOLVED'
  | 'SYSTEM_NOTIFICATION'
  | 'NEW_MESSAGE';

export interface User {
  id: number;
  fullName: string;
  email: string;
  studentEmployeeId: string;
  department: string;
  role: Role;
  avatarUrl?: string;
  createdAt?: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  iconName?: string;
  active: boolean;
}

export interface Location {
  id: number;
  name: string;
  description?: string;
  building?: string;
  active: boolean;
}

export interface Item {
  id: number;
  itemType: ItemType;
  name: string;
  category: Category;
  location: Location;
  locationDetails?: string;
  description: string;
  eventDate: string;
  eventTime?: string;
  color?: string;
  brand?: string;
  identifyingCharacteristics?: string;
  contactPreference?: string;
  imageUrl?: string;
  status: ItemStatus;
  reporter: User;
  moderationStatus?: ModerationStatus;
  moderationNotes?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt?: string;
  matchCount?: number;
}

export interface Match {
  id: number;
  lostItem: Item;
  foundItem: Item;
  matchScore: number;
  matchLevel: MatchLevel;
  matchingFactors: string[];
  differentFactors: string[];
  status: MatchStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface MatchMessage {
  id: number;
  matchId: number;
  senderId: number;
  senderName: string;
  recipientId: number;
  recipientName: string;
  content: string;
  sentAt: string;
  isRead: boolean;
}

export interface Claim {
  id: number;
  itemId: number;
  itemName: string;
  itemImageUrl?: string;
  claimant: User;
  proofDescription: string;
  verificationDetails?: string;
  status: ClaimStatus;
  reviewedByName?: string;
  reviewNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  relatedItemId?: number;
  relatedMatchId?: number;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPreference {
  emailNotifications: boolean;
  websocketNotifications: boolean;
  matchAlerts: boolean;
  claimUpdates: boolean;
}

export interface DashboardStats {
  totalReports: number;
  lostItems: number;
  foundItems: number;
  potentialMatches: number;
  resolvedItems: number;
  unreadNotifications: number;
  pendingClaims: number;
}

export interface AdminStats {
  totalUsers: number;
  studentCount: number;
  staffCount: number;
  adminCount: number;
  totalItems: number;
  lostItems: number;
  foundItems: number;
  activeItems: number;
  resolvedItems: number;
  pendingModerationCount: number;
  totalMatches: number;
  acceptedMatches: number;
  pendingClaims: number;
}

export interface AuditLog {
  id: number;
  userId?: number;
  userEmail?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface ModerationReport {
  id: number;
  reporter: User;
  reportedItem: Item;
  reason: string;
  details?: string;
  status: 'PENDING' | 'REVIEWED' | 'DISMISSED';
  reviewedByName?: string;
  moderationNotes?: string;
  createdAt: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}
