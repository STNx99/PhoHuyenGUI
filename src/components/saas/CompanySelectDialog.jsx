"use client";

import { Building2, CheckCircle2, Layers } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function CompanySelectDialog({
  open,
  onOpenChange,
  locations = [],
  todayOrders = [],
  selectedLocationId,
  onSelect,
}) {
  const activeLocations = locations.filter((l) => !l.hidden && l.enabled);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !selectedLocationId) return;
        onOpenChange?.(nextOpen);
      }}
    >
      <DialogContent
        onClose={
          selectedLocationId ? () => onOpenChange?.(false) : undefined
        }
        className="max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="size-5 text-emerald-600" />
            Chọn công ty / tòa nhà điều phối
          </DialogTitle>
          <DialogDescription>
            Vui lòng chọn công ty trước khi vào màn hình điều phối món ăn theo
            tầng.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
          {activeLocations.map((loc) => {
            const count = todayOrders.filter(
              (o) => o.addressId === loc.id && o.status !== "cancelled"
            ).length;
            const isSelected = selectedLocationId === loc.id;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelect(loc.id)}
                className={`flex w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500"
                    : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {loc.name}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="size-4 text-emerald-600" />
                    )}
                  </div>
                  {loc.addressDetail && (
                    <p className="text-xs text-slate-500">{loc.addressDetail}</p>
                  )}
                  <p className="text-[11px] font-medium text-slate-400">
                    {(loc.floors || []).length} tầng:{" "}
                    {(loc.floors || []).join(", ")}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                  {count} đơn hôm nay
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onSelect("all")}
            className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
              selectedLocationId === "all"
                ? "border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500"
                : "border-dashed border-slate-300 bg-slate-50/60 hover:border-emerald-300 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Layers className="size-4 text-slate-600" />
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Tất cả công ty
                </p>
                <p className="text-xs text-slate-500">
                  Xem gộp toàn bộ các tòa nhà đang hoạt động
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {todayOrders.filter((o) => o.status !== "cancelled").length} đơn
            </span>
          </button>
        </div>

        {selectedLocationId && (
          <div className="mt-3 flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange?.(false)}
            >
              Đóng
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
