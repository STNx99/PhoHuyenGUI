"use client";

import { useMemo, useState } from "react";
import { ChefHat, Clock, MapPin, Users } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import {
  FoodPreparationStatus,
  PaymentStatus,
} from "@/components/saas/StatusComponents";
import { EmptyState } from "@/components/saas/States";
import { FoodVisual } from "@/components/FoodVisual";
import { useToast } from "@/components/saas/ToastProvider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatVND } from "@/lib/api";
import { useSaas } from "@/lib/saas-store";

export default function SellerTodayMenuPage() {
  const { toast } = useToast();
  const { today, foods, dailyMenus, orders, toggleOrderPrepared } = useSaas();
  const [selectedFood, setSelectedFood] = useState(null);

  const todayMenu = dailyMenus[today];
  const todayFoods = useMemo(() => {
    if (todayMenu?.itemIds?.length > 0) {
      const list = foods.filter((f) => todayMenu.itemIds.includes(f.id));
      if (list.length > 0) return list;
    }
    return foods;
  }, [foods, todayMenu]);

  const todayOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.orderDate === today && o.status !== "cancelled"
      ),
    [orders, today]
  );

  // Compute order stats per dish
  const dishSummaries = useMemo(() => {
    return todayFoods.map((food) => {
      const dishOrders = todayOrders.filter(
        (o) => o.foodId === food.id || o.foodName === food.name
      );
      const totalPortions = dishOrders.reduce(
        (s, o) => s + Number(o.quantity || 1),
        0
      );
      const preparedPortions = dishOrders
        .filter((o) => o.isPrepared)
        .reduce((s, o) => s + Number(o.quantity || 1), 0);

      return {
        food,
        dishOrders,
        totalPortions,
        preparedPortions,
        pendingPortions: totalPortions - preparedPortions,
      };
    });
  }, [todayFoods, todayOrders]);

  const activeDishOrders = useMemo(() => {
    if (!selectedFood) return [];
    return todayOrders.filter(
      (o) => o.foodId === selectedFood.id || o.foodName === selectedFood.name
    );
  }, [selectedFood, todayOrders]);

  return (
    <DashboardLayout
      role="seller"
      title="Menu hôm nay"
      subtitle={`Danh sách món Admin đã cập nhật (${today}) — Nhấn vào món để xem người đặt và tích đã làm món`}
    >
      {dishSummaries.length === 0 ? (
        <EmptyState
          icon={ChefHat}
          title="Chưa có món nào trong menu hôm nay"
          description="Admin chưa thêm món ăn cho ngày hôm nay."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dishSummaries.map(
            ({ food, totalPortions, preparedPortions, pendingPortions }) => (
              <button
                key={food.id}
                type="button"
                onClick={() => setSelectedFood(food)}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-2xs transition-all hover:border-emerald-300 hover:shadow-sm cursor-pointer"
              >
                <div className="relative h-32 w-full overflow-hidden">
                  {food.imageUrl ? (
                    <img
                      src={food.imageUrl}
                      alt={food.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FoodVisual
                      category={food.category}
                      className="h-full w-full"
                    />
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                    {food.category}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white shadow-xs">
                    {totalPortions} phần hôm nay
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700">
                    {food.name}
                  </h3>
                  <p className="mt-0.5 text-sm font-semibold text-emerald-700">
                    {formatVND(food.price)}
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="text-emerald-700 font-medium">
                      Đã làm: <strong>{preparedPortions}</strong>
                    </span>
                    <span
                      className={`font-medium ${
                        pendingPortions > 0 ? "text-amber-700" : "text-slate-400"
                      }`}
                    >
                      Chờ làm: <strong>{pendingPortions}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Users className="size-3.5" />
                      Xem người đặt
                    </span>
                  </div>
                </div>
              </button>
            )
          )}
        </div>
      )}

      {/* Customers who ordered this dish */}
      <Dialog
        open={Boolean(selectedFood)}
        onOpenChange={(open) => !open && setSelectedFood(null)}
      >
        <DialogContent
          onClose={() => setSelectedFood(null)}
          className="max-w-2xl max-h-[85vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle>{selectedFood?.name}</DialogTitle>
            <DialogDescription>
              Danh sách khách đặt món này hôm nay ({activeDishOrders.length}{" "}
              đơn) — Nhấn vào nút trạng thái để tích Đã làm món.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-2.5">
            {activeDishOrders.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                Chưa có ai đặt món này hôm nay.
              </p>
            ) : (
              activeDishOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {ord.recipientName || ord.customerName}
                      </span>
                      {ord.recipientName &&
                        ord.recipientName !== ord.customerName && (
                          <span className="text-xs text-slate-500">
                            (Đặt bởi: {ord.customerName})
                          </span>
                        )}
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                        SL: {ord.quantity}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" />
                        {ord.floor}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" />
                        {ord.orderTime}
                      </span>
                      {ord.notes?.length > 0 && (
                        <span className="font-medium text-amber-700">
                          Ghi chú: {ord.notes.join(", ")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <FoodPreparationStatus
                      isPrepared={ord.isPrepared}
                      interactive={ord.status !== "cancelled"}
                      onToggle={() => {
                        if (ord.status === "cancelled") return;
                        toggleOrderPrepared(ord.id);
                        toast({
                          type: "success",
                          title: ord.isPrepared
                            ? `Đã bỏ đánh dấu làm món (${ord.customerName})`
                            : `Đã làm xong cho ${ord.customerName}`,
                        });
                      }}
                    />
                    <PaymentStatus isPaid={ord.isPaid} compact />
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
