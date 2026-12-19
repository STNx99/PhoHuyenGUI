"use client";

import { Plus, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FoodVisual } from "@/components/FoodVisual";
import { formatVND } from "@/lib/api";

export function MenuCard({ food, onOrder, actionLabel = "Đặt món" }) {
  const isAvailable = food.isAvailable !== false;

  return (
    <div
      className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition-all ${
        isAvailable
          ? "border-slate-200 shadow-2xs hover:border-emerald-300 hover:shadow-sm"
          : "border-slate-200 bg-slate-50/70 opacity-65"
      }`}
    >
      <div className="relative h-36 w-full overflow-hidden">
        {food.imageUrl ? (
          <img
            src={food.imageUrl}
            alt={food.name}
            className={`h-full w-full object-cover ${
              !isAvailable ? "grayscale" : ""
            }`}
          />
        ) : (
          <FoodVisual category={food.category} className="h-full w-full" />
        )}

        <span className="absolute left-3 top-3 rounded-full border border-slate-200/80 bg-white/95 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
          {food.category}
        </span>

        {!isAvailable ? (
          <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
            ĐÃ HẾT
          </span>
        ) : (
          <span className="absolute right-3 top-3 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
            Còn món
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-slate-900">
          {food.name}
        </h3>
        <p className="mt-1 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-slate-500">
          {food.description || "Món ăn trưa nóng hổi, chuẩn vị doanh nghiệp."}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div>
            <p className="text-[11px] text-slate-400">Đơn giá</p>
            <p className="text-base font-bold text-emerald-700">
              {formatVND(food.price)}
            </p>
          </div>
          <Button
            size="sm"
            disabled={!isAvailable}
            onClick={() => onOrder?.(food)}
            className={
              isAvailable
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-slate-200 text-slate-500"
            }
          >
            {isAvailable ? (
              <>
                <Plus className="size-4" />
                {actionLabel}
              </>
            ) : (
              <>
                <Ban className="size-3.5" />
                Đã hết
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
