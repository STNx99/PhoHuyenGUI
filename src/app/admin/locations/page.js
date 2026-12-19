"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { ConfirmModal } from "@/components/saas/Controls";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSaas } from "@/lib/saas-store";

export default function AdminLocationsPage() {
  const { toast } = useToast();
  const { locations, addLocation, updateLocation, deleteLocation } = useSaas();

  const [newName, setNewName] = useState("");
  const [newDetail, setNewDetail] = useState("");
  const [newFloorsText, setNewFloorsText] = useState("Lầu 2, Lầu 3, Lầu 4");
  const [floorInputs, setFloorInputs] = useState({});
  const [editingLocId, setEditingLocId] = useState(null);
  const [editLocName, setEditLocName] = useState("");
  const [deleteLocId, setDeleteLocId] = useState(null);

  const handleAddLocation = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const floors = newFloorsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    await addLocation({
      name: newName.trim(),
      addressDetail: newDetail.trim(),
      enabled: true,
      hidden: false,
      floors: floors.length > 0 ? floors : ["Lầu 1"],
    });
    setNewName("");
    setNewDetail("");
    toast({ type: "success", title: "Đã thêm địa chỉ mới" });
  };

  const toggleEnabled = async (id) => {
    const loc = locations.find((l) => l.id === id);
    if (!loc) return;
    await updateLocation(id, { ...loc, enabled: !loc.enabled });
  };

  const toggleHidden = async (id) => {
    const loc = locations.find((l) => l.id === id);
    if (!loc) return;
    await updateLocation(id, { ...loc, hidden: !loc.hidden });
  };

  const handleAddFloor = async (locId) => {
    const val = (floorInputs[locId] || "").trim();
    if (!val) return;
    const loc = locations.find((l) => l.id === locId);
    if (!loc || loc.floors.includes(val)) return;
    await updateLocation(locId, { ...loc, floors: [...loc.floors, val] });
    setFloorInputs((prev) => ({ ...prev, [locId]: "" }));
  };

  const moveFloor = async (locId, index, direction) => {
    const loc = locations.find((l) => l.id === locId);
    if (!loc) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= loc.floors.length) return;
    const copy = [...loc.floors];
    [copy[index], copy[targetIdx]] = [copy[targetIdx], copy[index]];
    await updateLocation(locId, { ...loc, floors: copy });
  };

  const removeFloor = async (locId, floorName) => {
    const loc = locations.find((l) => l.id === locId);
    if (!loc) return;
    await updateLocation(locId, {
      ...loc,
      floors: loc.floors.filter((f) => f !== floorName),
    });
  };

  const saveEditLocName = async (locId) => {
    if (!editLocName.trim()) return;
    const loc = locations.find((l) => l.id === locId);
    if (!loc) return;
    await updateLocation(locId, { ...loc, name: editLocName.trim() });
    setEditingLocId(null);
    toast({ type: "success", title: "Đã cập nhật tên địa chỉ" });
  };

  return (
    <DashboardLayout
      role="admin"
      title="Quản lý địa chỉ & tầng"
      subtitle="Cấu hình tòa nhà và danh sách tầng hiển thị cho Customer"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Add Location Form */}
        <form
          onSubmit={handleAddLocation}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-4 h-fit"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Building2 className="size-4 text-emerald-600" />
            Thêm địa chỉ đặt cơm
          </h2>
          <div className="space-y-1.5">
            <Label>Tên tòa nhà / Văn phòng *</Label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ví dụ: Tòa nhà C"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Địa chỉ chi tiết</Label>
            <Input
              value={newDetail}
              onChange={(e) => setNewDetail(e.target.value)}
              placeholder="Số nhà, đường, quận..."
            />
          </div>
          <div className="space-y-1.5">
            <Label>Danh sách tầng (cách nhau bằng dấu phẩy)</Label>
            <Input
              value={newFloorsText}
              onChange={(e) => setNewFloorsText(e.target.value)}
              placeholder="Lầu 2, Lầu 3, Lầu 4"
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <Plus className="size-4" />
            Thêm địa chỉ
          </Button>
        </form>

        {/* Locations List */}
        <div className="space-y-4 lg:col-span-8">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className={`rounded-xl border bg-white p-5 shadow-2xs ${
                loc.hidden ? "border-slate-200 opacity-60" : "border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="space-y-1">
                  {editingLocId === loc.id ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={editLocName}
                        onChange={(e) => setEditLocName(e.target.value)}
                        className="h-8 w-64"
                      />
                      <Button
                        size="sm"
                        onClick={() => saveEditLocName(loc.id)}
                      >
                        Lưu
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {loc.name}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          loc.enabled
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {loc.enabled ? "Đang bật" : "Đang tắt"}
                      </span>
                    </div>
                  )}
                  {loc.addressDetail && (
                    <p className="text-xs text-slate-500">{loc.addressDetail}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleEnabled(loc.id)}
                  >
                    {loc.enabled ? "Tắt lựa chọn" : "Bật lựa chọn"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingLocId(loc.id);
                      setEditLocName(loc.name);
                    }}
                  >
                    <Edit3 className="size-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleHidden(loc.id)}
                    title={loc.hidden ? "Hiện địa chỉ" : "Ẩn địa chỉ"}
                  >
                    {loc.hidden ? (
                      <Eye className="size-3.5" />
                    ) : (
                      <EyeOff className="size-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteLocId(loc.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>

              {/* Floors */}
              <div className="mt-3 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Danh sách tầng ({loc.floors.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {loc.floors.map((floor, idx) => (
                    <div
                      key={floor}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                    >
                      <span>{floor}</span>
                      <button
                        type="button"
                        onClick={() => moveFloor(loc.id, idx, -1)}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer"
                        title="Di chuyển lên"
                      >
                        <ArrowUp className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveFloor(loc.id, idx, 1)}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer"
                        title="Di chuyển xuống"
                      >
                        <ArrowDown className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFloor(loc.id, floor)}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Xóa tầng"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Input
                    value={floorInputs[loc.id] || ""}
                    onChange={(e) =>
                      setFloorInputs((prev) => ({
                        ...prev,
                        [loc.id]: e.target.value,
                      }))
                    }
                    placeholder="Thêm tầng mới (VD: Lầu 8)"
                    className="h-8 max-w-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddFloor(loc.id)}
                  >
                    <Plus className="size-3.5" />
                    Thêm tầng
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteLocId)}
        onOpenChange={(open) => !open && setDeleteLocId(null)}
        title="Xóa địa chỉ"
        description="Bạn có chắc chắn muốn xóa địa chỉ này khỏi hệ thống?"
        variant="destructive"
        confirmLabel="Xóa"
        onConfirm={async () => {
          await deleteLocation(deleteLocId);
          setDeleteLocId(null);
          toast({ type: "info", title: "Đã xóa địa chỉ" });
        }}
      />
    </DashboardLayout>
  );
}
