"use client";

import { AlertTriangle, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ConfirmModal({
  open,
  onOpenChange,
  title = "Xác nhận thao tác",
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  variant = "default", // "default" | "destructive"
  loading = false,
  onConfirm,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            {variant === "destructive" && (
              <AlertTriangle className="size-5 text-red-600" />
            )}
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-slate-600">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant === "destructive" ? "destructive" : "default"}
            className={
              variant === "default"
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : ""
            }
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Đang xử lý..." : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Tìm kiếm...",
  className = "",
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="border-slate-200 bg-white pl-9 text-slate-900 focus-visible:ring-emerald-500/30"
      />
    </div>
  );
}

export function FilterDropdown({
  label,
  value,
  onChange,
  options,
  className = "",
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 ${className}`}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function DatePicker({ label, value, onChange, className = "" }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {label && (
        <span className="text-xs font-medium text-slate-600 shrink-0">
          {label}
        </span>
      )}
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
      />
    </div>
  );
}

export function LocationSelector({
  locations,
  value,
  onChange,
  includeAll = false,
  className = "",
}) {
  const activeLocations = locations.filter((l) => !l.hidden && l.enabled);
  return (
    <select
      aria-label="Chọn địa chỉ"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 ${className}`}
    >
      {includeAll && <option value="all">Tất cả địa chỉ</option>}
      {activeLocations.map((loc) => (
        <option key={loc.id} value={loc.id}>
          {loc.name}
        </option>
      ))}
    </select>
  );
}

export function FloorSelector({
  floors = [],
  value,
  onChange,
  includeAll = false,
  className = "",
}) {
  return (
    <select
      aria-label="Chọn tầng"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 ${className}`}
    >
      {includeAll && <option value="all">Tất cả các tầng</option>}
      {floors.map((floor) => (
        <option key={floor} value={floor}>
          {floor}
        </option>
      ))}
    </select>
  );
}
