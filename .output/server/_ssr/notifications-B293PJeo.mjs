import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { C as useRemoteNotifications, d as useDeleteNotification, v as useMarkAllNotificationsRead, y as useMarkNotificationRead } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Dt as CircleCheck, E as ShieldAlert, Vt as Bell, d as TriangleAlert, m as Trash2, ut as Info } from "../_libs/lucide-react.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notifications-B293PJeo.js
var import_jsx_runtime = require_jsx_runtime();
var ICON = {
	danger: ShieldAlert,
	warn: TriangleAlert,
	success: CircleCheck,
	info: Info
};
var TONE = {
	danger: "bg-destructive/10 text-destructive border-destructive/20",
	warn: "bg-accent/10 text-accent-foreground border-accent/20",
	success: "bg-success/10 text-success border-success/20",
	info: "bg-primary/10 text-primary border-primary/20"
};
function Notes() {
	const { data: notifications = [] } = useRemoteNotifications();
	const markRead = useMarkNotificationRead();
	const markAllRead = useMarkAllNotificationsRead();
	const deleteNotification = useDeleteNotification();
	const { confirm, ConfirmDialog } = useConfirm();
	const unreadCount = notifications.filter((n) => !n.read).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Alerts",
				title: "Notifications",
				description: `${unreadCount} unread · Everything worth knowing — surfaced the moment it matters.`,
				right: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => markAllRead.mutate(),
						className: "text-xs text-primary hover:underline",
						children: "Mark all as read"
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [notifications.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-12 text-center text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-8 mx-auto mb-2 opacity-40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "No notifications. You're all caught up!"
					})]
				}), notifications.map((n) => {
					const Icon = ICON[n.kind] ?? Bell;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						onClick: () => {
							if (!n.read) markRead.mutate(n.id);
						},
						className: cn("p-5 rounded-xl border cursor-pointer transition-all hover:shadow-sm", TONE[n.kind] ?? TONE.info, !n.read && "ring-1 ring-primary/30"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-10 rounded-lg bg-background/60 grid place-items-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold flex items-center gap-2",
											children: [n.title, !n.read && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-primary animate-pulse" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground shrink-0",
											children: n.time
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm mt-1 text-muted-foreground",
										children: n.body
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: async (e) => {
										e.stopPropagation();
										if (!await confirm("Dismiss notification?", `Remove "${n.title}"?`)) return;
										deleteNotification.mutate(n.id);
									},
									className: "size-8 rounded-lg hover:bg-background/60 grid place-items-center opacity-0 hover:opacity-100 transition-opacity shrink-0",
									"aria-label": "Dismiss",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5 text-muted-foreground" })
								})
							]
						})
					}, n.id);
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-widest text-primary font-semibold",
					children: "Real-time alerts"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: [
						"Notifications update in real time via ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold",
							children: "Supabase Realtime"
						}),
						". When the bank detects unusual activity, bills due, or milestones reached — you'll know instantly."
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
		]
	});
}
//#endregion
export { Notes as component };
