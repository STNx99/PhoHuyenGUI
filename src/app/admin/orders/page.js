"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Plus, XCircle } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { ConfirmModal, DatePicker, SearchInput } from "@/components/saas/Controls";
import {
  FoodPreparationStatus,
  StatusBadge,
} from "@/components/saas/StatusComponents";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FOOD_ADDONS, QUICK_NOTE_CHIPS, useSaas } from "@/lib/saas-store";
import { fetchUsersApi, formatVND } from "@/lib/api";

export default function AdminDailyOrdersPage() {
  const { toast } = useToast();
  const {
    orders,
    foods,
    locations,
    deliveryProfiles,
    today,
    placeOrder,
    toggleOrderPrepared,
    toggleOrderPaid,
    cancelOrder,
  } = useSaas();
  const [selectedDate, setSelectedDate] = useState(today);
  const [search, setSearch] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);

  // Add order modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [systemUsers, setSystemUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [addressId, setAddressId] = useState("");
  const [floor, setFloor] = useState("");
  const [foodId, setFoodId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [selectedNotes, setSelectedNotes] = useState([]);
  const [customNote, setCustomNote] = useState("");
  const [orderDate, setOrderDate] = useState(today);
  const [savingOrder, setSavingOrder] = useState(false);

  const activeLocations = useMemo(
    () => locations.filter((l) => !l.hidden && l.enabled),
    [locations]
  );

  const availableFoods = useMemo(
    () => foods.filter((f) => f.isAvailable !== false),
    [foods]
  );

  useEffect(() => {
    if (!createOpen) return;
    const defaultLoc = activeLocations[0];
    setAddressId((prev) => prev || defaultLoc?.id || "");
    setFloor((prev) => prev || defaultLoc?.floors?.[0] || "");
    setFoodId((prev) => prev || String(availableFoods[0]?.id || ""));
    setOrderDate(selectedDate || today);

    fetchUsersApi()
      .then((list) => {
        if (!Array.isArray(list)) return;
        setSystemUsers(list);
        if (list.length > 0 && !selectedUserId) {
          const first = list[0];
          setSelectedUserId(first.id);
          setCustomerName(first.displayName || first.email || "");
          const profile = deliveryProfiles.find(
            (p) => p.userId === first.id && p.isDefault
          ) || deliveryProfiles.find((p) => p.userId === first.id);
          setRecipientName(
            profile?.recipientName || first.displayName || first.email || ""
          );
          if (profile?.addressId) setAddressId(profile.addressId);
          if (profile?.floor) setFloor(profile.floor);
        }
      })
      .catch(() => {});
  }, [createOpen, activeLocations, availableFoods, deliveryProfiles, selectedDate, today, selectedUserId]);

  const handleSelectUser = (userId) => {
    setSelectedUserId(userId);
    if (userId === "__custom__") {
      setCustomerName("");
      setRecipientName("");
      return;
    }
    const u = systemUsers.find((item) => item.id === userId);
    if (!u) return;
    setCustomerName(u.displayName || u.email || "");
    const profile =
      deliveryProfiles.find((p) => p.userId === u.id && p.isDefault) ||
      deliveryProfiles.find((p) => p.userId === u.id);
    setRecipientName(profile?.recipientName || u.displayName || u.email || "");
    if (profile?.addressId) setAddressId(profile.addressId);
    if (profile?.floor) setFloor(profile.floor);
  };

  const currentLoc = useMemo(
    () => activeLocations.find((l) => l.id === addressId) || activeLocations[0],
    [activeLocations, addressId]
  );

  const selectedFood = useMemo(
    () => availableFoods.find((f) => String(f.id) === String(foodId)) || null,
    [availableFoods, foodId]
  );

  const selectedAddons = useMemo(
    () => FOOD_ADDONS.filter((a) => selectedAddonIds.includes(a.id)),
    [selectedAddonIds]
  );

  const previewTotal = useMemo(() => {
    if (!selectedFood) return 0;
    const addonsPrice = selectedAddons.reduce((s, a) => s + a.price, 0);
    return (Number(selectedFood.price) + addonsPrice) * Math.max(1, Number(quantity) || 1);
  }, [selectedFood, selectedAddons, quantity]);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!selectedFood || !recipientName.trim()) return;

    const notes = [...selectedNotes];
    if (customNote.trim()) notes.push(customNote.trim());

    setSavingOrder(true);
    try {
      const created = await placeOrder({
        food: selectedFood,
        quantity: Math.max(1, Number(quantity) || 1),
        addons: selectedAddons,
        notes,
        recipientName: recipientName.trim(),
        customerName: customerName.trim() || recipientName.trim(),
        addressId: currentLoc?.id || "",
        floor: floor || currentLoc?.floors?.[0] || "",
        orderDate: orderDate || today,
      });
      toast({
        type: "success",
        title: `Đã thêm đơn ${created.id}`,
        description: `${created.recipientName} • ${created.quantity}x ${created.foodName}`,
      });
      setCreateOpen(false);
      setRecipientName("");
      setQuantity(1);
      setSelectedAddonIds([]);
      setSelectedNotes([]);
      setCustomNote("");
    } catch (err) {
      toast({
        type: "error",
        title: "Không thể thêm đơn hàng",
        description: err?.message,
      });
    } finally {
      setSavingOrder(false);
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchDate = !selectedDate || o.orderDate === selectedDate;
      const matchSearch =
        !term ||
        o.customerName.toLowerCase().includes(term) ||
        (o.recipientName && o.recipientName.toLowerCase().includes(term)) ||
        o.foodName.toLowerCase().includes(term) ||
        o.floor.toLowerCase().includes(term);
      return matchDate && matchSearch;
    });
  }, [orders, selectedDate, search]);

  return (
    <DashboardLayout
      role="admin"
      title="Quản lý đơn hàng hằng ngày"
      subtitle="Theo dõi chi tiết đơn theo ngày với 2 trạng thái độc lập: Đã làm món & Đã thanh toán"
      actions={
        <Button
          size="sm"
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="size-4" />
          Thêm đơn hàng
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm tên khách, món ăn, tầng..."
            className="w-full sm:max-w-xs"
          />
          <DatePicker
            label="Ngày đặt:"
            value={selectedDate}
            onChange={setSelectedDate}
          />
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Tên khách</th>
                  <th className="px-4 py-3">Món</th>
                  <th className="px-4 py-3">Thời gian đặt</th>
                  <th className="px-4 py-3">Vị trí</th>
                  <th className="px-4 py-3">Đã làm món</th>
                  <th className="px-4 py-3">Đã thanh toán</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {ord.recipientName || ord.customerName}
                      </p>
                      {ord.recipientName &&
                        ord.recipientName !== ord.customerName && (
                          <p className="text-[11px] text-slate-500">
                            Người đặt: {ord.customerName}
                          </p>
                        )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-900">
                        {ord.foodName}
                      </span>{" "}
                      <span className="font-bold text-emerald-700">
                        {formatVND(ord.totalPrice)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {ord.orderTime}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {ord.floor}
                    </td>
                    <td className="px-4 py-3">
                      <FoodPreparationStatus
                        isPrepared={ord.isPrepared}
                        interactive={ord.status !== "cancelled"}
                        onToggle={() => {
                          if (ord.status === "cancelled") return;
                          toggleOrderPrepared(ord.id);
                          toast({
                            type: "success",
                            title: `Cập nhật làm món (${ord.customerName})`,
                          });
                        }}
                      />
                    </td>
                    <td
                      className={`px-4 py-3 ${
                        ord.isPaid ? "bg-emerald-50/80" : ""
                      }`}
                    >
                      <button
                        type="button"
                        disabled={ord.status === "cancelled"}
                        onClick={() => {
                          if (ord.status === "cancelled") return;
                          toggleOrderPaid(ord.id);
                          toast({
                            type: "success",
                            title: `Cập nhật thanh toán (${ord.customerName})`,
                          });
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          ord.status === "cancelled"
                            ? "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed"
                            : ord.isPaid
                              ? "border-emerald-300 bg-emerald-100 text-emerald-800 cursor-pointer"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
                        }`}
                      >
                        {ord.isPaid && (
                          <Check className="size-3.5 text-emerald-700" />
                        )}
                        <span>
                          {ord.isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={ord.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {ord.status !== "cancelled" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setCancelTarget(ord)}
                        >
                          <XCircle className="size-3.5" />
                          Hủy đơn
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-800">
                <tr>
                  <td colSpan={8} className="px-4 py-3 text-sm">
                    Tổng cộng (không tính đơn hủy):{" "}
                    <strong className="text-emerald-700">
                      {filtered.filter((o) => o.status !== "cancelled").length} đơn hàng
                    </strong>{" "}
                    • Tổng tiền:{" "}
                    <strong className="text-emerald-700">
                      {formatVND(
                        filtered
                          .filter((o) => o.status !== "cancelled")
                          .reduce(
                            (s, o) => s + Number(o.totalPrice || 0),
                            0
                          )
                      )}
                    </strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Admin hủy đơn hàng"
        description={`Xác nhận hủy đơn ${cancelTarget?.foodName} của ${cancelTarget?.customerName} (${cancelTarget?.id})? Admin có quyền hủy bất kỳ lúc nào.`}
        variant="destructive"
        confirmLabel="Xác nhận hủy"
        onConfirm={async () => {
          try {
            await cancelOrder(cancelTarget.id);
            toast({
              type: "info",
              title: "Admin đã hủy đơn hàng",
              description: `Đơn ${cancelTarget.id} đã chuyển sang trạng thái Đã hủy.`,
            });
          } catch (err) {
            toast({
              type: "error",
              title: "Không thể hủy đơn",
              description: err?.message,
            });
          } finally {
            setCancelTarget(null);
          }
        }}
      />

      {/* Admin Create Order Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          onClose={() => setCreateOpen(false)}
          className="max-w-lg max-h-[88vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle>Thêm đơn hàng mới</DialogTitle>
            <DialogDescription>
              Admin tạo đơn trực tiếp cho khách hàng hoặc đặt hộ nhân viên.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateOrder} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Chọn người trong hệ thống *</Label>
                <select
                  value={selectedUserId}
                  onChange={(e) => handleSelectUser(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  required
                >
                  {systemUsers.length === 0 && (
                    <option value="__custom__">Nhập tên nhận cơm...</option>
                  )}
                  {systemUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.displayName} ({u.email})
                    </option>
                  ))}
                  <option value="__custom__">+ Nhập tên khác...</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Ngày đặt</Label>
                <Input
                  type="date"
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                />
              </div>
            </div>

            {selectedUserId === "__custom__" && (
              <div className="space-y-1.5">
                <Label>Tên nhận cơm *</Label>
                <Input
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Nhập tên người nhận cơm..."
                  required
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Công ty / Tòa nhà</Label>
                <select
                  value={addressId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setAddressId(nextId);
                    const loc = activeLocations.find((l) => l.id === nextId);
                    setFloor(loc?.floors?.[0] || "");
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {activeLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Tầng</Label>
                <select
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {(currentLoc?.floors || []).map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Món ăn *</Label>
                <select
                  value={foodId}
                  onChange={(e) => setFoodId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  required
                >
                  {availableFoods.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({formatVND(f.price)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Số lượng</Label>
                <Input
                  type="number"
                  min={1}
                  max={50}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Món thêm (tuỳ chọn)</Label>
              <div className="flex flex-wrap gap-2">
                {FOOD_ADDONS.map((addon) => {
                  const active = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() =>
                        setSelectedAddonIds((prev) =>
                          prev.includes(addon.id)
                            ? prev.filter((x) => x !== addon.id)
                            : [...prev, addon.id]
                        )
                      }
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        active
                          ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      {addon.label} (+{formatVND(addon.price)})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Ghi chú nhanh</Label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_NOTE_CHIPS.map((note) => {
                  const active = selectedNotes.includes(note);
                  return (
                    <button
                      key={note}
                      type="button"
                      onClick={() =>
                        setSelectedNotes((prev) =>
                          prev.includes(note)
                            ? prev.filter((x) => x !== note)
                            : [...prev, note]
                        )
                      }
                      className={`rounded-full border px-2.5 py-0.5 text-xs cursor-pointer ${
                        active
                          ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-slate-50 text-slate-600"
                      }`}
                    >
                      {note}
                    </button>
                  );
                })}
              </div>
              <Input
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Ghi chú thêm (nếu có)..."
              />
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm">
              <span className="text-slate-600">Tổng tạm tính</span>
              <span className="font-bold text-emerald-700">
                {formatVND(previewTotal)}
              </span>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={savingOrder || !selectedFood}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Tạo đơn hàng
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
