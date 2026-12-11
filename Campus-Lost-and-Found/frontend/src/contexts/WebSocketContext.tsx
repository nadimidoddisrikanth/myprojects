import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from './AuthContext';
import { ApiResponse, Notification } from '../types';
import apiClient from '../api/client';

interface WebSocketContextType {
  unreadCount: number;
  latestNotification: Notification | null;
  notifications: Notification[];
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  dismissToast: () => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [latestNotification, setLatestNotification] = useState<Notification | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await apiClient.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count');
      if (res.data.success && res.data.data) {
        setUnreadCount(res.data.data.unreadCount);
      }
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  }, [isAuthenticated]);

  const fetchRecentNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await apiClient.get<ApiResponse<Notification[]>>('/notifications/recent');
      if (res.data.success && res.data.data) {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch recent notifications:', err);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUnreadCount();
      fetchRecentNotifications();
    }
  }, [isAuthenticated, fetchUnreadCount, fetchRecentNotifications]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

    const stompClient = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: (str) => {
        // console.debug('[STOMP]', str);
      },
    });

    stompClient.onConnect = () => {
      // console.log('Connected to WebSocket STOMP for user:', user.id);

      // Subscribe to user notifications topic
      stompClient.subscribe(`/topic/notifications/${user.id}`, (message) => {
        try {
          const notification: Notification = JSON.parse(message.body);
          setLatestNotification(notification);
          setNotifications((prev) => [notification, ...prev]);
          setUnreadCount((prev) => prev + 1);
        } catch (e) {
          console.error('Error parsing notification message:', e);
        }
      });

      // Subscribe to user unread count updates
      stompClient.subscribe(`/topic/notifications/${user.id}/count`, (message) => {
        try {
          const payload = JSON.parse(message.body);
          if (typeof payload.unreadCount === 'number') {
            setUnreadCount(payload.unreadCount);
          }
        } catch (e) {
          console.error('Error parsing count message:', e);
        }
      });
    };

    stompClient.onStompError = (frame) => {
      console.error('STOMP Broker error: ' + frame.headers['message']);
    };

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [isAuthenticated, user]);

  const markAsRead = async (id: number) => {
    try {
      await apiClient.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiClient.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const dismissToast = () => {
    setLatestNotification(null);
  };

  return (
    <WebSocketContext.Provider
      value={{
        unreadCount,
        latestNotification,
        notifications,
        markAsRead,
        markAllAsRead,
        fetchUnreadCount,
        dismissToast,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};
