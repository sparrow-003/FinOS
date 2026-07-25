import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAdminDb } from "./db";

const db = () => getAdminDb().then(d => d as any);

export const listNotifications = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  // No DB: the client generates alerts from live transactions instead of
  // returning a canned list (see useRemoteNotifications).
  if (!supabase) return [];
  const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false });
  return data ?? [];
});

export const markNotificationRead = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    if (!supabase) return { success: true };
    const { error } = await supabase.from("notifications").update({ read: true }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" }).handler(async () => {
  const supabase = await db();
  if (!supabase) return { success: true };
  const { error } = await supabase.from("notifications").update({ read: true });
  if (error) throw new Error(error.message);
  return { success: true };
});

export const deleteNotification = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    if (!supabase) return { success: true };
    const { error } = await supabase.from("notifications").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });
