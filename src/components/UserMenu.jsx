"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSaas } from "@/lib/saas-store";
import { useToast } from "@/components/saas/ToastProvider";

export function UserMenu({
  signInVariant = "outline",
  signUpVariant = "secondary",
  signInClassName = "",
  showRoleBadge = false,
}) {
  const { toast } = useToast();
  const { currentUser, userRole, openAuthModal, logout } = useSaas();
  const [open, setOpen] = useState(false);

  if (!currentUser.isSignedIn) {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant={signInVariant}
          size="sm"
          className={signInClassName}
          onClick={() => openAuthModal("login")}
        >
          Đăng nhập
        </Button>
        <Button
          variant={signUpVariant}
          size="sm"
          className="hidden sm:inline-flex"
          onClick={() => openAuthModal("register")}
        >
          Đăng ký
        </Button>
      </div>
    );
  }

  const dashboardHref =
    userRole === "admin"
      ? "/admin"
      : userRole === "seller"
        ? "/seller"
        : "/customer";

  const roleLabel =
    userRole === "admin"
      ? "Quản trị viên"
      : userRole === "seller"
        ? "Người bán"
        : "Khách hàng";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left transition-colors hover:bg-slate-100 cursor-pointer"
      >
        {currentUser.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.name}
            className="size-7 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
            {currentUser.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="hidden sm:block leading-tight">
          <p className="text-xs font-semibold text-slate-800 max-w-28 truncate">
            {currentUser.name}
          </p>
          {showRoleBadge && (
            <p className="text-[10px] font-medium text-emerald-700">
              {roleLabel}
            </p>
          )}
        </div>
        <ChevronDown className="size-3.5 text-slate-500" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
            <div className="border-b border-slate-100 px-3 py-2">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {currentUser.email || currentUser.username}
              </p>
              <span className="mt-1 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                {roleLabel}
              </span>
            </div>

            <Link
              href={dashboardHref}
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <LayoutDashboard className="size-3.5 text-slate-500" />
              Bảng điều khiển ({roleLabel})
            </Link>

            {userRole === "admin" && (
              <Link
                href="/admin/users"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <ShieldCheck className="size-3.5 text-emerald-600" />
                Phân quyền người dùng
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
                toast({ type: "info", title: "Đã đăng xuất" });
              }}
              className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="size-3.5" />
              Đăng xuất
            </button>
          </div>
        </>
      )}
    </div>
  );
}
