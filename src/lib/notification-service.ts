import { createClient } from "@supabase/supabase-js";
import { useEffect, useState, useCallback } from "react";

export type Notification = {
  id: string;
  kind: "danger" | "warn" | "success" | "info";
  title: string;
  body: string;
  time: string;
  read: boolean;
};

function getSupabaseChannel() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const client = createClient(url, key);
  return client.channel("notifications");
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setUnreadCount(notifications.filter((n) => !n.read).length);
  }, [notifications]);

  useEffect(() => {
    const channel = getSupabaseChannel();
    if (!channel) return;

    channel.on("broadcast", { event: "notification" }, (payload) => {
      const n = payload.payload as Notification;
      setNotifications((prev) => [n, ...prev]);
    });

    channel.subscribe();
    return () => {
      channel.unsubscribe();
    };
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  return { notifications, unreadCount, markRead, markAllRead };
}
