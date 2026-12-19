"use client";

import { Calendar, Clock, MapPin, User } from "lucide-react";
import {
  PaymentStatus,
  StatusBadge,
} from "@/components/saas/StatusComponents";
import { formatVND } from "@/lib/api";

export function OrderCard({ order, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors ${
        onClick ? "cursor-pointer hover:border-emerald-300" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="font-mono text-xs font-semibold text-slate-500">
            {order.id}
          </span>
          <h4 className="mt-0.5 text-sm font-semibold text-slate-900">
            {order.quantity}x {order.foodName}
          </h4>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={order.status} />
          <PaymentStatus isPaid={order.isPaid} compact />
        </div>
      </div>

      {order.notes?.length > 0 && (
        <p className="mt-2 text-xs text-slate-500">
          Ghi chú: {order.notes.join(", ")}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Calendar className="size-3.5" />
            {order.orderDate}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {order.orderTime}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {order.floor}
          </span>
          <span className="inline-flex items-center gap-1">
            <User className="size-3.5" />
            {order.recipientName}
          </span>
        </div>
        <span className="text-sm font-bold text-emerald-700">
          {formatVND(order.totalPrice)}
        </span>
      </div>
    </div>
  );
}
