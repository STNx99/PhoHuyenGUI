"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserMenu } from "@/components/UserMenu";
import { Lock, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/saas/ToastProvider";
import {
  Bell,
  Building2,
  CalendarDays,
  ChefHat,
  ClipboardList,
  Clock,
  FileSpreadsheet,
  History,
  Home,
  LayoutDashboard,
  MapPin,
  Menu,
  Palette,
  PackageCheck,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  Store,
  Ticket,
  TrendingUp,
  User,
  Users,
  Utensils,
  UtensilsCrossed,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useSaas } from "@/lib/saas-store";

const ROLE_CONFIG = {
  customer: {
    label: "Customer",
    viLabel: "Khách hàng",
    basePath: "/customer",
    nav: [
      { href: "/customer", label: "Tổng quan", icon: LayoutDashboard },
      { href: "/customer/menu", label: "Menu hôm nay", icon: Utensils },
      { href: "/customer/order", label: "Đặt cơm", icon: PlusCircle },
      { href: "/customer/orders", label: "Đơn hàng của tôi", icon: ShoppingBag },
      { href: "/customer/history", label: "Lịch sử đặt cơm", icon: History },
      { href: "/customer/profile", label: "Thông tin nhận cơm", icon: MapPin },
      { href: "/customer/notifications", label: "Thông báo", icon: Bell },
      { href: "/customer/account", label: "Tài khoản cá nhân", icon: User },
    ],
  },
  seller: {
    label: "Seller",
    viLabel: "Người bán / Bếp",
    basePath: "/seller",
    nav: [
      { href: "/seller", label: "Tổng quan", icon: LayoutDashboard },
      { href: "/seller/menu", label: "Menu hôm nay", icon: Utensils },
      { href: "/seller/orders/new", label: "Đơn hàng mới", icon: ClipboardList },
      {
        href: "/seller/orders/processing",
        label: "Đơn hàng đang xử lý",
        icon: Clock,
      },
      { href: "/seller/dispatch", label: "Điều phối món", icon: PackageCheck },
      { href: "/seller/history", label: "Lịch sử đơn hàng", icon: History },
      { href: "/seller/notifications", label: "Thông báo", icon: Bell },
    ],
  },
  admin: {
    label: "Admin",
    viLabel: "Quản trị viên",
    basePath: "/admin",
    nav: [
      { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
      { href: "/admin/foods", label: "Quản lý món ăn", icon: UtensilsCrossed },
      { href: "/admin/daily-menu", label: "Menu hàng ngày", icon: CalendarDays },
      { href: "/admin/orders", label: "Quản lý đơn hàng", icon: ClipboardList },
      { href: "/admin/dispatch", label: "Điều phối món", icon: PackageCheck },
      { href: "/admin/customers", label: "Quản lý khách hàng", icon: Users },
      { href: "/admin/users", label: "Phân quyền người dùng", icon: ShieldCheck },
      {
        href: "/admin/locations",
        label: "Quản lý địa chỉ / tầng",
        icon: Building2,
      },
      {
        href: "/admin/monthly-report",
        label: "Thống kê hàng tháng",
        icon: FileSpreadsheet,
      },
      { href: "/admin/vouchers", label: "Thiết lập Voucher", icon: Ticket },
      { href: "/admin/reports", label: "Báo cáo", icon: TrendingUp },
      { href: "/admin/settings", label: "Cài đặt giao diện", icon: Palette },
    ],
  },
};

export function NotificationBell({ role }) {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useSaas();
  const [open, setOpen] = useState(false);

  const roleNotifs = notifications.filter((n) => n.role === role);
  const unreadCount = roleNotifs.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
        aria-label="Thông báo"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <span className="text-sm font-semibold text-slate-900">
                Thông báo ({unreadCount} mới)
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead(role)}
                  className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
                >
                  Đánh dấu đã đọc
                </button>
              )}
            </div>
            <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
              {roleNotifs.length === 0 ? (
                <p className="p-4 text-center text-xs text-slate-500">
                  Không có thông báo nào.
                </p>
              ) : (
                roleNotifs.slice(0, 6).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer ${
                      !n.read ? "bg-emerald-50/40" : ""
                    }`}
                  >
                    <span
                      className={`mt-1.5 size-2 shrink-0 rounded-full ${
                        !n.read ? "bg-emerald-600" : "bg-slate-300"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                        {n.message}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {n.time}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function DashboardLayout({ role = "customer", title, subtitle, actions, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { backendConnected, currentUser, userRole, unlockAdmin, lockAdmin } = useSaas();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [adminError, setAdminError] = useState("");

  const config = ROLE_CONFIG[role] || ROLE_CONFIG.customer;
  const hasAccess =
    role === "customer" ||
    userRole === "admin" ||
    (role === "seller" && userRole === "seller");

  if (role === "customer") {
    const mobileCustomerNav = config.nav.slice(0, 4);
    return (
      <div className="min-h-screen bg-[#faf7f2] text-[#1f1916] pb-16 lg:pb-8">
        {/* Top Personal Bar */}
        <header className="sticky top-0 z-30 border-b border-[#e8dfd1] bg-[#fffcf7]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-[#9a3412] text-white shadow-xs">
                  <ChefHat className="size-5" />
                </div>
                <div>
                  <p className="text-base font-bold tracking-tight text-[#1f1916]">
                    Phở Huyền
                  </p>
                  <p className="text-[11px] text-[#786a5e]">
                    Trang cá nhân khách hàng
                  </p>
                </div>
              </Link>
              <Link
                href="/"
                className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#5c4f44] hover:bg-[#f2ebe1] sm:inline-flex"
              >
                <Home className="size-3.5" />
                Trang chủ quán
              </Link>
            </div>

            <div className="flex items-center gap-2.5">
              <NotificationBell role="customer" />
              <UserMenu
                signInVariant="default"
                signUpVariant="outline"
                signInClassName="bg-[#9a3412] text-white hover:bg-[#7c2d12]"
              />
            </div>
          </div>
        </header>

        {/* Personal Profile Banner + Tabs */}
        <div className="border-b border-[#e8dfd1] bg-white">
          <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-5">
              <div className="flex items-center gap-4">
                {currentUser.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="size-14 rounded-full border-2 border-[#e8dfd1] object-cover"
                  />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-full bg-[#9a3412] text-xl font-bold text-white shadow-xs">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-bold text-[#1f1916]">
                    {title || currentUser.name}
                  </h1>
                  <p className="text-xs text-[#786a5e] mt-0.5">
                    {subtitle || currentUser.email || "Thành viên Phở Huyền"}
                  </p>
                </div>
              </div>
              {actions && <div className="flex items-center gap-2">{actions}</div>}
            </div>

            <nav className="flex gap-1 overflow-x-auto pb-0.5">
              {config.nav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[#9a3412] text-[#9a3412]"
                        : "border-transparent text-[#6e6054] hover:text-[#1f1916]"
                    }`}
                  >
                    <Icon className="size-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-[#e8dfd1] bg-white lg:hidden">
          {mobileCustomerNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium ${
                  active ? "text-[#9a3412]" : "text-[#6e6054]"
                }`}
              >
                <Icon className="size-4" />
                <span className="truncate max-w-[72px]">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    );
  }

  const handleAdminUnlock = async (e) => {
    e.preventDefault();
    setAdminError("");
    try {
      const ok = await unlockAdmin(adminUser, adminPass);
      if (ok) {
        toast({
          type: "success",
          title: "Đăng nhập Admin thành công",
          description: "Bạn đang truy cập với quyền Quản trị viên.",
        });
        setAdminUser("");
        setAdminPass("");
      } else {
        setAdminError("Tài khoản này không có quyền Quản trị viên.");
      }
    } catch (err) {
      setAdminError(err?.message || "Sai tên đăng nhập hoặc mật khẩu Admin.");
    }
  };

  const handleRoleSwitch = (nextRole) => {
    const target = ROLE_CONFIG[nextRole]?.basePath || "/customer";
    router.push(target);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
            <ChefHat className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900">
              Phở Huyền
            </p>
            <p className="text-[11px] font-medium text-emerald-700">
              Cổng {config.viLabel}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden cursor-pointer"
          aria-label="Đóng menu"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Role Switcher (Seller & Admin only) */}
      <div className="border-b border-slate-100 p-3">
        <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Chuyển vai trò
        </p>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          {["seller", "admin"].map((key) => {
            const item = ROLE_CONFIG[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleRoleSwitch(key)}
                className={`rounded-md py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  role === key
                    ? "bg-white text-emerald-700 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {config.nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`size-4 shrink-0 ${
                  active ? "text-emerald-600" : "text-slate-400"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Home className="size-3.5 text-slate-400" />
          Về Landing Page
        </Link>
        <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[11px]">
          <span className="text-slate-500">Backend .NET</span>
          {backendConnected ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <Wifi className="size-3" />
              Đã kết nối
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-medium text-amber-700">
              <WifiOff className="size-3" />
              Chế độ Mock
            </span>
          )}
        </div>
      </div>
    </div>
  );

  const mobileBottomNav = config.nav.slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 h-full w-72 bg-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden cursor-pointer"
                aria-label="Mở menu điều hướng"
              >
                <Menu className="size-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                  {title || config.viLabel}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-slate-500">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {actions}
              <NotificationBell role={role} />
              {userRole === "admin" && (
                <button
                  type="button"
                  onClick={() => {
                    lockAdmin();
                    router.push("/customer");
                  }}
                  className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:inline-flex cursor-pointer"
                  title="Thoát quyền Admin về Customer"
                >
                  <LogOut className="size-3.5" />
                  <span>Customer</span>
                </button>
              )}
              <UserMenu
                signInVariant="default"
                signUpVariant="outline"
                signInClassName="bg-emerald-600 text-white hover:bg-emerald-700"
                showRoleBadge
              />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-6 lg:pb-8">
          {hasAccess ? (
            children
          ) : (
            <div className="mx-auto mt-8 max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Lock className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Yêu cầu quyền {config.viLabel}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tài khoản mặc định sau đăng nhập là <strong>Customer</strong>.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAdminUnlock} className="mt-5 space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="admin-user">Tên đăng nhập Admin</Label>
                  <Input
                    id="admin-user"
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                    placeholder="admin"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="admin-pass">Mật khẩu</Label>
                  <Input
                    id="admin-pass"
                    type="password"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
                {adminError && (
                  <p className="text-xs font-medium text-red-600">{adminError}</p>
                )}
                <div className="flex flex-col gap-2 pt-1">
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <ShieldCheck className="size-4" />
                    Đăng nhập quyền Admin
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => router.push("/customer")}
                  >
                    Quay về trang Customer
                  </Button>
                </div>
              </form>
            </div>
          )}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white lg:hidden">
          {mobileBottomNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium ${
                  active ? "text-emerald-700" : "text-slate-500"
                }`}
              >
                <Icon className="size-4" />
                <span className="truncate max-w-[72px]">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
