import { Outlet, useNavigate, useLocation } from "react-router";
import { CalendarDays, BookOpen, User } from "lucide-react";
import { useApp } from "../AppContext";
import { useEffect } from "react";
import { clsx } from "clsx";

export default function Root() {
  const { isAuthenticated } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated && location.pathname !== "/auth") {
      navigate("/auth", { replace: true });
    }
    if (isAuthenticated && location.pathname === "/auth") {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, location.pathname]);

  const showNav = isAuthenticated && !["/auth", "/booking/confirmation"].includes(location.pathname)
    && !location.pathname.startsWith("/class/")
    && !location.pathname.startsWith("/bookings/");

  const navItems = [
    { path: "/", icon: CalendarDays, label: "Расписание" },
    { path: "/bookings", icon: BookOpen, label: "Записи" },
    { path: "/profile", icon: User, label: "Профиль" },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-4">
      <div
        className="relative bg-background overflow-hidden shadow-2xl"
        style={{
          width: "390px",
          height: "844px",
          borderRadius: "44px",
          boxShadow: "0 40px 80px rgba(28,16,7,0.25), 0 0 0 1px rgba(28,16,7,0.08)",
          fontFamily: "var(--font-body)",
        }}
      >
        {/* Status bar */}
        <div className="flex items-center justify-between px-8 pt-3 pb-1 text-xs font-semibold" style={{ color: "var(--foreground)" }}>
          <span>9:41</span>
          <div className="flex gap-1.5 items-center">
            <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor">
              <rect x="0" y="4" width="3" height="7" rx="1" opacity="0.3"/>
              <rect x="4" y="2.5" width="3" height="8.5" rx="1" opacity="0.5"/>
              <rect x="8" y="1" width="3" height="10" rx="1" opacity="0.7"/>
              <rect x="12" y="0" width="3" height="11" rx="1"/>
            </svg>
            <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
              <path d="M7.5 2.5C9.8 2.5 11.8 3.5 13.2 5.1L14.5 3.7C12.7 1.8 10.2.5 7.5.5S2.3 1.8.5 3.7l1.3 1.4C3.2 3.5 5.2 2.5 7.5 2.5z" opacity="0.4"/>
              <path d="M7.5 5C9 5 10.3 5.6 11.3 6.6L12.6 5.2C11.3 3.8 9.5 3 7.5 3S3.7 3.8 2.4 5.2l1.3 1.4C4.7 5.6 6 5 7.5 5z" opacity="0.7"/>
              <circle cx="7.5" cy="9" r="1.5"/>
            </svg>
            <div className="flex items-center gap-0.5">
              <div className="w-6 h-3 rounded-sm border border-current flex items-center p-0.5">
                <div className="w-4 h-full rounded-xs bg-current"/>
              </div>
            </div>
          </div>
        </div>

        {/* Screen content */}
        <div
          className="overflow-y-auto"
          style={{
            height: showNav ? "calc(844px - 44px - 72px)" : "calc(844px - 44px)",
            scrollbarWidth: "none",
          }}
        >
          <Outlet />
        </div>

        {/* Bottom nav */}
        {showNav && (
          <div
            className="absolute bottom-0 left-0 right-0 bg-card border-t border-border"
            style={{ height: "72px", borderRadius: "0 0 44px 44px" }}
          >
            <div className="flex h-full items-center justify-around px-6">
              {navItems.map(({ path, icon: Icon, label }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className={clsx(
                    "flex flex-col items-center gap-0.5 transition-colors min-w-[60px] py-1",
                    isActive(path) ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  <Icon size={22} strokeWidth={isActive(path) ? 2.5 : 1.8} />
                  <span className="text-[10px] font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
