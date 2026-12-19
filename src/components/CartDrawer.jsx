"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FoodPreparationStatus,
  PaymentStatus,
  StatusBadge,
} from "@/components/saas/StatusComponents";
import { useSaas } from "@/lib/saas-store";
import { createMoMoPaymentApi, formatVND } from "@/lib/api";

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const { orders, currentUser, defaultDeliveryProfile, placeOrder, cancelOrder } = useSaas();
  const [activeTab, setActiveTab] = useState("cart"); // "cart" | "status"
  const [ordered, setOrdered] = useState(false);

  if (!open) return null;

  const myOrders = orders.filter((o) => o.customerName === currentUser.name);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + Number(item.food.price) * item.quantity,
    0
  );

  const handleCheckout = async () => {
    const createdIds = [];
    for (const { food, quantity } of items) {
      const created = await placeOrder({
        food,
        quantity,
        addons: [],
        notes: [],
        recipientName: defaultDeliveryProfile?.recipientName || currentUser.name,
        addressId: defaultDeliveryProfile?.addressId || "",
        floor: defaultDeliveryProfile?.floor || "",
      });
      if (created?.id) createdIds.push(created.id);
    }

    onClearCart();
    if (createdIds.length > 0) {
      try {
        const momo = await createMoMoPaymentApi(createdIds);
        if (momo?.payUrl) {
          window.location.href = momo.payUrl;
          return;
        }
      } catch {
        // Fallback to order status tab if MoMo creation fails
      }
    }

    setOrdered(true);
    setTimeout(() => {
      setOrdered(false);
      setActiveTab("status");
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={onClose}
      />
      <aside className="relative z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShoppingBag className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Giỏ hàng &amp; Đơn hàng</h2>
              <p className="text-xs text-muted-foreground">
                {totalCount} món trong giỏ • {myOrders.length} đơn đã đặt
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
          >
            <X className="size-4" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1 border-b border-border bg-muted/40 p-2">
          <button
            type="button"
            onClick={() => setActiveTab("cart")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "cart"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShoppingBag className="size-3.5" />
            Giỏ hàng ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("status")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "status"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ClipboardList className="size-3.5" />
            Trạng thái đơn ({myOrders.length})
          </button>
        </div>

        {activeTab === "cart" ? (
          <>
            <div className="flex-1 overflow-y-auto p-5">
              {ordered ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="size-8" />
                  </div>
                  <h3 className="text-lg font-semibold">Đặt món thành công!</h3>
                  <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                    Bếp Phở Huyền đã nhận đơn. Đang chuyển sang theo dõi trạng thái...
                  </p>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                    <ShoppingBag className="size-6" />
                  </div>
                  <h3 className="text-base font-medium">Giỏ hàng đang trống</h3>
                  <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                    Hãy chọn những món ngon từ thực đơn hôm nay nhé.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map(({ food, quantity }) => (
                    <div
                      key={food.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="truncate text-sm font-semibold">
                            {food.name}
                          </h4>
                          <Badge variant="secondary" className="shrink-0 text-[11px]">
                            {food.category}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm font-medium text-primary">
                          {formatVND(food.price)}
                        </p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-7"
                            onClick={() => onUpdateQty(food.id, quantity - 1)}
                            aria-label="Giảm số lượng"
                          >
                            <Minus className="size-3.5" />
                          </Button>
                          <span className="w-6 text-center text-sm font-medium">
                            {quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-7"
                            onClick={() => onUpdateQty(food.id, quantity + 1)}
                            aria-label="Tăng số lượng"
                          >
                            <Plus className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => onRemoveItem(food.id)}
                          className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                          aria-label="Xóa món"
                        >
                          <Trash2 className="size-4" />
                        </button>
                        <span className="text-sm font-semibold">
                          {formatVND(Number(food.price) * quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && !ordered && (
              <div className="border-t border-border bg-background/70 p-5 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Giao tới</span>
                  <span className="font-medium">
                    {defaultDeliveryProfile?.recipientName || currentUser.name} •{" "}
                    {defaultDeliveryProfile?.floor || "Lầu 7"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Tổng cộng</span>
                  <span className="text-lg text-primary">{formatVND(totalPrice)}</span>
                </div>
                <Button className="w-full" size="lg" onClick={handleCheckout}>
                  Xác nhận đặt món
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {myOrders.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <ClipboardList className="size-10 text-muted-foreground/50" />
                <p className="mt-2 text-sm font-medium">Chưa có đơn hàng nào</p>
                <p className="text-xs text-muted-foreground">
                  Đơn hàng sau khi đặt sẽ hiển thị trạng thái trực tiếp tại đây.
                </p>
              </div>
            ) : (
              myOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {ord.id} • {ord.orderDate} {ord.orderTime}
                      </span>
                      <h4 className="text-sm font-semibold">
                        {ord.quantity}x {ord.foodName}
                      </h4>
                    </div>
                    <span className="text-sm font-bold text-primary">
                      {formatVND(ord.totalPrice)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={ord.status} />
                      <FoodPreparationStatus isPrepared={ord.isPrepared} />
                      <PaymentStatus isPaid={ord.isPaid} compact />
                    </div>
                    {!ord.isPrepared &&
                      !ord.isPaid &&
                      ord.status !== "cancelled" &&
                      ord.status !== "completed" &&
                      ord.status !== "delivered" && (
                        <button
                          type="button"
                          onClick={() => cancelOrder(ord.id)}
                          className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-100 cursor-pointer"
                        >
                          Hủy đặt cơm
                        </button>
                      )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
