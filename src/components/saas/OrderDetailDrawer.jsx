"use client";

import { Calendar, Clock, MapPin, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FoodPreparationStatus,
  PaymentStatus,
  StatusBadge,
} from "@/components/saas/StatusComponents";
import { ORDER_STATUS_CONFIG } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export function OrderDetailDrawer({
  order,
  open,
  onClose,
  canManage = false,
  onTogglePrepared,
  onTogglePaid,
  onChangeStatus,
}) {
  if (!open || !order) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={onClose}
      />
      <aside className="relative z-50 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <p className="font-mono text-xs text-slate-500">{order.id}</p>
            <h2 className="text-base font-semibold text-slate-900">
              Chi tiết đơn hàng
            </h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Đóng chi tiết đơn hàng"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <StatusBadge status={order.status} />
            <div className="flex items-center gap-2">
              <FoodPreparationStatus
                isPrepared={order.isPrepared}
                interactive={canManage && order.status !== "cancelled"}
                onToggle={() => onTogglePrepared?.(order.id)}
              />
              <PaymentStatus
                isPaid={order.isPaid}
                interactive={canManage && order.status !== "cancelled"}
                onToggle={() => onTogglePaid?.(order.id)}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Thông tin món ăn
            </h3>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{order.foodName}</p>
                <p className="text-xs text-slate-500">
                  Số lượng: {order.quantity} × {formatVND(order.unitPrice)}
                </p>
              </div>
              <p className="font-bold text-emerald-700">
                {formatVND(order.totalPrice)}
              </p>
            </div>
            {order.addons?.length > 0 && (
              <div className="border-t border-slate-100 pt-2 text-xs text-slate-600">
                <span className="font-medium">Tùy chọn thêm: </span>
                {order.addons
                  .map((a) => `${a.label} (+${formatVND(a.price)})`)
                  .join(", ")}
              </div>
            )}
            {order.notes?.length > 0 && (
              <div className="border-t border-slate-100 pt-2 text-xs text-slate-600">
                <span className="font-medium">Ghi chú: </span>
                {order.notes.join(", ")}
              </div>
            )}
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-200 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Thông tin nhận cơm
            </h3>
            <div className="flex items-center gap-2 text-slate-700">
              <User className="size-4 text-slate-400" />
              <span>
                Người đặt: <strong>{order.customerName}</strong> • Nhận cơm:{" "}
                <strong>{order.recipientName}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="size-4 text-slate-400" />
              <span>
                {order.addressName} — <strong>{order.floor}</strong>
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5" />
                {order.orderDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" />
                {order.orderTime}
              </span>
            </div>
          </div>

          {canManage && onChangeStatus && (
            <div className="space-y-2 rounded-xl border border-slate-200 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Cập nhật trạng thái đơn
              </h3>
              <select
                value={order.status}
                onChange={(e) => onChangeStatus(order, e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
              >
                {Object.entries(ORDER_STATUS_CONFIG).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
