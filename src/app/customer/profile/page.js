"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Edit3, MapPin, Plus, Star, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import {
  ConfirmModal,
  FloorSelector,
  LocationSelector,
} from "@/components/saas/Controls";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSaas } from "@/lib/saas-store";

const MAX_RECIPIENT_CHARS = 30;
const MAX_RECIPIENT_WORDS = 3;

function validateRecipientName(value) {
  const trimmed = value.trim();
  if (!trimmed) return "Vui lòng nhập tên nhận cơm.";
  if (trimmed.length > MAX_RECIPIENT_CHARS) {
    return `Tên nhận cơm không được vượt quá ${MAX_RECIPIENT_CHARS} ký tự.`;
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length > MAX_RECIPIENT_WORDS) {
    return `Tên nhận cơm không được vượt quá ${MAX_RECIPIENT_WORDS} từ (hiện tại: ${words.length} từ).`;
  }
  return "";
}

export default function CustomerProfilePage() {
  const { toast } = useToast();
  const {
    locations,
    deliveryProfiles,
    addDeliveryProfile,
    updateDeliveryProfile,
    deleteDeliveryProfile,
  } = useSaas();

  const activeLocations = useMemo(
    () => locations.filter((l) => !l.hidden && l.enabled),
    [locations]
  );

  const [editingId, setEditingId] = useState(null);
  const [addressId, setAddressId] = useState(activeLocations[0]?.id || "loc-1");
  const [floor, setFloor] = useState(
    activeLocations[0]?.floors?.[0] || "Lầu 7"
  );
  const [recipientName, setRecipientName] = useState("");
  const [isDefault, setIsDefault] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const selectedLocation = useMemo(
    () => activeLocations.find((l) => l.id === addressId) || activeLocations[0],
    [activeLocations, addressId]
  );

  const availableFloors = selectedLocation?.floors || [];
  const recipientError = validateRecipientName(recipientName);
  const wordCount = recipientName.trim()
    ? recipientName.trim().split(/\s+/).filter(Boolean).length
    : 0;

  const handleAddressChange = (nextId) => {
    setAddressId(nextId);
    const loc = activeLocations.find((l) => l.id === nextId);
    if (loc?.floors?.length > 0 && !loc.floors.includes(floor)) {
      setFloor(loc.floors[0]);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setAddressId(activeLocations[0]?.id || "loc-1");
    setFloor(activeLocations[0]?.floors?.[0] || "Lầu 7");
    setRecipientName("");
    setIsDefault(false);
  };

  const handleEdit = (profile) => {
    setEditingId(profile.id);
    setAddressId(profile.addressId);
    setFloor(profile.floor);
    setRecipientName(profile.recipientName);
    setIsDefault(profile.isDefault);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (recipientError) return;

    const cleanName = recipientName.trim();
    if (editingId) {
      await updateDeliveryProfile(editingId, {
        addressId,
        floor,
        recipientName: cleanName,
        isDefault,
      });
      toast({
        type: "success",
        title: "Đã cập nhật vị trí nhận cơm",
        description: `${cleanName} — ${selectedLocation?.name} (${floor})`,
      });
    } else {
      await addDeliveryProfile({
        addressId,
        floor,
        recipientName: cleanName,
        isDefault,
      });
      toast({
        type: "success",
        title: "Đã thêm vị trí nhận cơm mới",
        description: `${cleanName} — ${selectedLocation?.name} (${floor})`,
      });
    }
    resetForm();
  };

  const handleSetDefault = async (id) => {
    const target = deliveryProfiles.find((p) => p.id === id);
    if (!target) return;
    await updateDeliveryProfile(id, { ...target, isDefault: true });
    toast({
      type: "success",
      title: "Đã đặt làm vị trí nhận cơm mặc định",
    });
  };

  const handleConfirmDelete = async () => {
    await deleteDeliveryProfile(deleteId);
    setDeleteId(null);
    toast({
      type: "info",
      title: "Đã xóa vị trí nhận cơm",
    });
  };

  return (
    <DashboardLayout
      role="customer"
      title="Thông tin nhận cơm"
      subtitle="Quản lý địa chỉ, số tầng và tên nhận cơm cố định (tối đa 3 từ)"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Card */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {editingId ? "Chỉnh sửa vị trí nhận cơm" : "Thêm vị trí nhận cơm"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-500 hover:underline cursor-pointer"
              >
                Hủy sửa
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Địa chỉ (do Admin cấu hình) *</Label>
            <LocationSelector
              locations={activeLocations}
              value={addressId}
              onChange={handleAddressChange}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Số tầng *</Label>
            <FloorSelector
              floors={availableFloors}
              value={floor}
              onChange={setFloor}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="recipient-name">Tên nhận cơm *</Label>
              <span
                className={`text-xs ${
                  recipientError ? "font-semibold text-red-600" : "text-slate-400"
                }`}
              >
                {wordCount}/{MAX_RECIPIENT_WORDS} từ • {recipientName.length}/
                {MAX_RECIPIENT_CHARS} ký tự
              </span>
            </div>
            <Input
              id="recipient-name"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Ví dụ: Trường Sforum"
              className={
                recipientName && recipientError
                  ? "border-red-400 focus-visible:ring-red-500/30"
                  : "border-slate-200 focus-visible:ring-emerald-500/30"
              }
            />
            {recipientName && recipientError && (
              <p className="text-xs font-medium text-red-600">
                {recipientError}
              </p>
            )}
            <p className="text-[11px] text-slate-500">
              Quy định nội bộ: Tên nhận cơm không vượt quá 3 từ để bếp dễ dán
              nhãn hộp cơm.
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="size-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            Đặt làm vị trí nhận cơm mặc định
          </label>

          <Button
            type="submit"
            className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
            disabled={Boolean(recipientError)}
          >
            <Plus className="size-4" />
            {editingId ? "Lưu thay đổi" : "Lưu vị trí nhận cơm"}
          </Button>
        </form>

        {/* Saved Profiles List */}
        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Danh sách vị trí nhận cơm của bạn ({deliveryProfiles.length})
          </h2>

          <div className="grid grid-cols-1 gap-3">
            {deliveryProfiles.map((profile) => {
              const loc = locations.find((l) => l.id === profile.addressId);
              return (
                <div
                  key={profile.id}
                  className={`rounded-xl border bg-white p-4 shadow-2xs transition-colors ${
                    profile.isDefault
                      ? "border-emerald-300 bg-emerald-50/30"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-slate-900">
                          {profile.recipientName}
                        </span>
                        {profile.isDefault && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="size-3" />
                            Mặc định
                          </span>
                        )}
                      </div>
                      <p className="flex items-center gap-1.5 text-sm text-slate-600">
                        <MapPin className="size-4 text-emerald-600" />
                        <span>
                          {loc?.name || "Tòa nhà A"} —{" "}
                          <strong>{profile.floor}</strong>
                        </span>
                      </p>
                      {loc?.addressDetail && (
                        <p className="text-xs text-slate-400">
                          {loc.addressDetail}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {!profile.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSetDefault(profile.id)}
                        >
                          <Star className="size-3.5 text-amber-500" />
                          Chọn mặc định
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(profile)}
                      >
                        <Edit3 className="size-3.5" />
                        Sửa
                      </Button>
                      {!profile.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteId(profile.id)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Xóa vị trí nhận cơm"
        description="Bạn có chắc chắn muốn xóa vị trí nhận cơm này khỏi hồ sơ cá nhân?"
        confirmLabel="Xóa"
        variant="destructive"
        onConfirm={handleConfirmDelete}
      />
    </DashboardLayout>
  );
}
