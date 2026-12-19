"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, MapPin, Minus, Plus, Utensils } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { ConfirmModal } from "@/components/saas/Controls";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FOOD_ADDONS,
  QUICK_NOTE_CHIPS,
  useSaas,
} from "@/lib/saas-store";
import { createMoMoPaymentApi, formatVND } from "@/lib/api";

function CustomerOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const {
    foods,
    currentUser,
    locations,
    defaultDeliveryProfile,
    placeOrder,
  } = useSaas();

  const availableFoods = useMemo(
    () => foods.filter((f) => f.isAvailable !== false),
    [foods]
  );

  const initialFoodId = Number(searchParams.get("foodId"));
  const [selectedFoodId, setSelectedFoodId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [selectedNotes, setSelectedNotes] = useState([]);
  const [customNote, setCustomNote] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (availableFoods.length === 0) return;
    if (
      initialFoodId &&
      availableFoods.some((f) => Number(f.id) === initialFoodId)
    ) {
      setSelectedFoodId(String(initialFoodId));
    } else if (!selectedFoodId) {
      setSelectedFoodId(String(availableFoods[0].id));
    }
  }, [availableFoods, initialFoodId, selectedFoodId]);

  const selectedFood = useMemo(
    () => availableFoods.find((f) => String(f.id) === selectedFoodId) || null,
    [availableFoods, selectedFoodId]
  );

  const selectedAddons = useMemo(
    () => FOOD_ADDONS.filter((a) => selectedAddonIds.includes(a.id)),
    [selectedAddonIds]
  );

  const allNotes = useMemo(() => {
    const list = [...selectedNotes];
    if (customNote.trim()) list.push(customNote.trim());
    return list;
  }, [selectedNotes, customNote]);

  const totalPrice = useMemo(() => {
    if (!selectedFood) return 0;
    const addonsPrice = selectedAddons.reduce((s, a) => s + a.price, 0);
    return (Number(selectedFood.price) + addonsPrice) * quantity;
  }, [selectedFood, selectedAddons, quantity]);

  const deliveryAddress = locations.find(
    (l) => l.id === defaultDeliveryProfile?.addressId
  );

  const toggleAddon = (id) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleNote = (note) => {
    setSelectedNotes((prev) =>
      prev.includes(note) ? prev.filter((x) => x !== note) : [...prev, note]
    );
  };

  const handleConfirmOrder = async () => {
    if (!selectedFood) return;
    try {
      const created = await placeOrder({
        food: selectedFood,
        quantity,
        addons: selectedAddons,
        notes: allNotes,
        recipientName: defaultDeliveryProfile?.recipientName || currentUser.name,
        addressId: defaultDeliveryProfile?.addressId || "",
        floor: defaultDeliveryProfile?.floor || "",
      });

      setConfirmOpen(false);
      toast({
        type: "info",
        title: `Đã tạo đơn ${created.id}`,
        description: "Đang chuyển sang cổng thanh toán MoMo...",
      });

      const momo = await createMoMoPaymentApi([created.id]);
      if (momo?.payUrl) {
        window.location.href = momo.payUrl;
        return;
      }
      router.push("/customer/orders");
    } catch (err) {
      toast({
        type: "error",
        title: "Không thể khởi tạo thanh toán MoMo",
        description: err?.message,
      });
    }
  };

  return (
    <DashboardLayout
      role="customer"
      title="Đặt cơm trưa"
      subtitle="Chọn món, ghi chú khẩu vị và xác nhận vị trí nhận cơm"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Form */}
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-8">
          <div className="space-y-2">
            <Label htmlFor="order-food">Món ăn *</Label>
            <select
              id="order-food"
              value={selectedFoodId}
              onChange={(e) => setSelectedFoodId(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
            >
              {availableFoods.map((food) => (
                <option key={food.id} value={String(food.id)}>
                  {food.name} — {formatVND(food.price)} ({food.category})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Số lượng</Label>
            <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 bg-white"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Giảm số lượng"
              >
                <Minus className="size-3.5" />
              </Button>
              <span className="w-8 text-center text-sm font-bold text-slate-900">
                {quantity}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 bg-white"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Tăng số lượng"
              >
                <Plus className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Tùy chọn thêm</Label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FOOD_ADDONS.map((addon) => {
                const active = selectedAddonIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                      active
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="font-medium">{addon.label}</span>
                    <span className="text-xs font-semibold">
                      +{formatVND(addon.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <Label>Ghi chú nhanh cho bếp</Label>
            <div className="flex flex-wrap gap-2">
              {QUICK_NOTE_CHIPS.map((note) => {
                const active = selectedNotes.includes(note);
                return (
                  <button
                    key={note}
                    type="button"
                    onClick={() => toggleNote(note)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {note}
                  </button>
                );
              })}
            </div>
            <Textarea
              placeholder="Ghi chú tự do thêm (ví dụ: không hành, để riêng nước mắm)..."
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              rows={2}
              className="border-slate-200 bg-white focus-visible:ring-emerald-500/30"
            />
          </div>
        </div>

        {/* Right Summary */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Utensils className="size-4 text-emerald-600" />
              Tóm tắt đơn hàng
            </h2>

            <div className="space-y-2.5 border-y border-slate-100 py-3 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Người đặt:</span>
                <span className="font-semibold text-slate-900">
                  {currentUser.name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Món ăn:</span>
                <span className="font-semibold text-slate-900 text-right">
                  {selectedFood?.name || "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Số lượng:</span>
                <span className="font-semibold text-slate-900">{quantity}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tên nhận cơm:</span>
                <span className="font-semibold text-emerald-700">
                  {defaultDeliveryProfile?.recipientName || currentUser.name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Vị trí nhận cơm:</span>
                <span className="text-right font-medium text-slate-800">
                  {deliveryAddress?.name || "Tòa nhà A"} •{" "}
                  <strong>{defaultDeliveryProfile?.floor || "Lầu 7"}</strong>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">
                Tổng tiền
              </span>
              <span className="text-2xl font-bold text-emerald-700">
                {formatVND(totalPrice)}
              </span>
            </div>

            <Button
              size="lg"
              className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
              disabled={!selectedFood}
              onClick={() => setConfirmOpen(true)}
            >
              <CheckCircle2 className="size-4" />
              Xác nhận đặt cơm
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => router.push("/customer/profile")}
            >
              <MapPin className="size-3.5" />
              Đổi vị trí nhận cơm
            </Button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Xác nhận thông tin đặt cơm"
        description={`Bạn đang đặt ${quantity}x ${selectedFood?.name} (${formatVND(
          totalPrice
        )}) giao đến ${
          defaultDeliveryProfile?.recipientName || currentUser.name
        } — ${defaultDeliveryProfile?.floor || "Lầu 7"}.`}
        confirmLabel="Đặt cơm ngay"
        onConfirm={handleConfirmOrder}
      />
    </DashboardLayout>
  );
}

export default function CustomerOrderPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Đang tải...</div>}>
      <CustomerOrderContent />
    </Suspense>
  );
}
