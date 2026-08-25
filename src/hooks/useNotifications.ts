'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Notification } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/notifications?limit=10');
      setNotifications(data.data);
      setUnreadCount(data.unreadCount);
    } catch {}
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('refreshToken');
    if (!token) return;

    // SSE connection for real-time notifications
    const url = `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'}/notifications/stream`;
    const eventSource = new EventSource(url, { withCredentials: true });

    eventSource.addEventListener('notification', (e) => {
      const notif: Notification = JSON.parse(e.data);
      setNotifications((prev) => [notif, ...prev].slice(0, 10));
      setUnreadCount((c) => c + 1);
    });

    return () => eventSource.close();
  }, [user]);

  const markRead = useCallback(async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  }, []);

  const markAllRead = useCallback(async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  return { notifications, unreadCount, markRead, markAllRead, refetch: fetchNotifications };
}
