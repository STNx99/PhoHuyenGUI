"use client";

import { CheckCircle2, Clock, Check, CircleDashed } from "lucide-react";
import { ORDER_STATUS_CONFIG } from "@/lib/saas-store";

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "neutral", // "neutral" | "green" | "orange" | "red"
}) {
  const toneStyles = {
    neutral: "bg-slate-100 text-slate-700",
    green: "bg-emerald-50 text-emerald-700",
    orange: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${toneStyles[tone]}`}
          >
            <Icon className="size-5" />
          </div>
        )}
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const config = ORDER_STATUS_CONFIG[status] || {
    label: status,
    color: "orange",
  };

  const styles = {
    green: "border-emerald-200 bg-emerald-50 text-emerald-700",
    orange: "border-amber-200 bg-amber-50 text-amber-700",
    red: "border-red-200 bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[config.color]}`}
    >
      {config.label}
    </span>
  );
}

export function PaymentStatus({
  isPaid,
  onToggle,
  interactive = false,
  compact = false,
}) {
  const baseClass = isPaid
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : "border-slate-200 bg-slate-50 text-slate-600";

  const content = (
    <>
      {isPaid ? (
        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
      ) : (
        <Clock className="size-3.5 shrink-0 text-amber-600" />
      )}
      <span>{compact ? (isPaid ? "Đã TT" : "Chưa TT") : isPaid ? "Đã thanh toán" : "Chưa thanh toán"}</span>
    </>
  );

  if (interactive && onToggle) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer hover:opacity-90 ${baseClass}`}
        title="Nhấn để chuyển trạng thái thanh toán"
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${baseClass}`}
    >
      {content}
    </span>
  );
}

export function FoodPreparationStatus({
  isPrepared,
  onToggle,
  interactive = false,
}) {
  const baseClass = isPrepared
    ? "border-emerald-300 bg-emerald-600 text-white"
    : "border-slate-300 bg-slate-100 text-slate-600";

  const content = (
    <>
      {isPrepared ? (
        <Check className="size-3.5 shrink-0" />
      ) : (
        <CircleDashed className="size-3.5 shrink-0" />
      )}
      <span>{isPrepared ? "Đã làm món" : "Chưa làm"}</span>
    </>
  );

  if (interactive && onToggle) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${baseClass}`}
        title="Nhấn để xác nhận đã làm món"
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${baseClass}`}
    >
      {content}
    </span>
  );
}
