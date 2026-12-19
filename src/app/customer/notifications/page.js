"use client";

import { Bell, CheckCheck } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { EmptyState } from "@/components/saas/States";
import { Button } from "@/components/ui/button";
import { useSaas } from "@/lib/saas-store";

export default function CustomerNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useSaas();

  const items = notifications.filter((n) => n.role === "customer");

  return (
    <DashboardLayout
      role="customer"
      title="Thông báo"
      subtitle="Cập nhật thực đơn hàng ngày và trạng thái đơn cơm của bạn"
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => markAllNotificationsRead("customer")}
        >
          <CheckCheck className="size-4" />
          Đánh dấu tất cả đã đọc
        </Button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Chưa có thông báo"
          description="Mọi thông báo về thực đơn và đơn hàng sẽ hiển thị tại đây."
        />
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => markNotificationRead(n.id)}
              className={`flex w-full items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-slate-50 cursor-pointer ${
                !n.read ? "bg-emerald-50/40" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 size-2.5 shrink-0 rounded-full ${
                    !n.read ? "bg-emerald-600" : "bg-slate-300"
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                </div>
              </div>
              <span className="shrink-0 text-xs text-slate-400">{n.time}</span>
            </button>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
