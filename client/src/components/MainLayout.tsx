import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  Hash,
  CalendarDays,
  Users,
  Puzzle,
  Search,
  Settings,
  Bell,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";

interface MainLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: "Dashboard",  path: "/dashboard", icon: LayoutDashboard },
  { label: "Tasks",      path: "/tasks",     icon: CheckSquare },
  { label: "Channels",   path: "/channels",  icon: Hash },
  { label: "Planner",    path: "/planner",   icon: CalendarDays },
  { label: "Team",       path: "/team",      icon: Users },
  { label: "Addons",     path: "/addons",    icon: Puzzle },
  { label: "Search",     path: "/search",    icon: Search },
  { label: "Settings",   path: "/settings",  icon: Settings },
];

function NotificationDropdown({ onClose }: { onClose: () => void }) {
  const { data: notifications = [] } = trpc.notification.list.useQuery({ limit: 10 });
  const markAsReadMutation = trpc.notification.markAsRead.useMutation();
  const markAllReadMutation = trpc.notification.markAllRead.useMutation();

  return (
    <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-border bg-popover shadow-lg z-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <p className="text-sm font-semibold">Notifications</p>
        <div className="flex items-center gap-2">
          {notifications.some((n) => !n.isRead) && (
            <button
              onClick={() => markAllReadMutation.mutate()}
              className="text-xs text-primary hover:underline font-medium"
            >
              Mark all read
            </button>
          )}
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="max-h-72 overflow-y-auto divide-y divide-border">
        {notifications.length === 0 ? (
          <p className="px-4 py-8 text-sm text-muted-foreground text-center">No notifications</p>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`px-4 py-3 flex items-start justify-between gap-3 ${!notif.isRead ? "bg-accent/40" : ""}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  {!notif.isRead && <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
                  <p className="text-sm font-medium truncate">{notif.title}</p>
                </div>
                {notif.content && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{notif.content}</p>
                )}
              </div>
              {!notif.isRead && (
                <button
                  onClick={() => markAsReadMutation.mutate({ notificationId: notif.id })}
                  className="text-xs text-muted-foreground hover:text-foreground flex-shrink-0"
                >
                  ✓
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <div className="px-4 py-2 border-t border-border">
        <a href="/settings" className="text-xs text-primary hover:underline" onClick={onClose}>
          View all in settings →
        </a>
      </div>
    </div>
  );
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const { data: unreadNotifications = [] } = trpc.notification.unread.useQuery(undefined, {
    refetchInterval: 30000,
  });

  const isActive = (path: string) => location === path;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* ── Sidebar ────────────────────────────────────── */}
      <aside
        className={`${
          collapsed ? "w-16" : "w-60"
        } flex flex-col flex-shrink-0 border-r border-border bg-sidebar transition-all duration-200`}
      >
        {/* Brand */}
        <div className={`h-14 flex items-center border-b border-border flex-shrink-0 ${collapsed ? "justify-center px-0" : "px-4 gap-2"}`}>
          {!collapsed && (
            <>
              <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
                <LayoutDashboard className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
              <span className="text-sm font-semibold tracking-tight truncate">WorkManager</span>
            </>
          )}
          {collapsed && (
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <LayoutDashboard className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <button
              key={path}
              onClick={() => setLocation(path)}
              title={collapsed ? label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive(path)
                  ? "bg-accent text-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-accent/60 hover:text-foreground"
              } ${collapsed ? "justify-center" : ""}`}
            >
              <Icon className={`flex-shrink-0 ${isActive(path) ? "text-primary" : ""}`} size={16} />
              {!collapsed && <span>{label}</span>}
            </button>
          ))}
        </nav>

        {/* User Footer */}
        <div className={`p-2 border-t border-border flex-shrink-0`}>
          {!collapsed ? (
            <div className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent/60 transition-colors group">
              <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0 text-primary text-xs font-semibold">
                {user?.name?.charAt(0).toUpperCase() || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{user?.name || user?.email}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              <button
                onClick={() => logout()}
                title="Sign out"
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-all"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => logout()}
              title="Sign out"
              className="w-full flex items-center justify-center p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* ── Main Content ───────────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 border-b border-border bg-background/95 backdrop-blur px-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-30">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          <div className="flex items-center gap-1">
            {/* Search */}
            <button
              onClick={() => setLocation("/search")}
              className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              title="Search"
            >
              <Search size={17} />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors relative"
                title="Notifications"
              >
                <Bell size={17} />
                {unreadNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
                )}
              </button>
              {showNotifications && (
                <NotificationDropdown onClose={() => setShowNotifications(false)} />
              )}
            </div>
          </div>
        </header>

        {/* Page */}
        <div className="flex-1 overflow-auto">{children}</div>
      </main>

      {showNotifications && (
        <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
      )}
    </div>
  );
}
