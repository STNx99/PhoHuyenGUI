"use client";

import { useMemo, useState } from "react";
import { Edit3, Plus, Trash2, Upload, X } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import {
  ConfirmModal,
  FilterDropdown,
  SearchInput,
} from "@/components/saas/Controls";
import { useToast } from "@/components/saas/ToastProvider";
import { FoodVisual } from "@/components/FoodVisual";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DEFAULT_CATEGORIES, formatVND } from "@/lib/api";
import { useSaas } from "@/lib/saas-store";

export default function AdminFoodsPage() {
  const { toast } = useToast();
  const {
    foods,
    addFoodItem,
    editFoodItem,
    removeFoodItem,
    toggleFoodAvailability,
  } = useSaas();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Form fields
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Cơm Trưa");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 640;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/jpeg", 0.8);
        setImageUrl(compressed);
        toast({
          type: "success",
          title: "Đã tải ảnh từ máy tính",
          description: "Nhấn Lưu món ăn để lưu lại hình ảnh.",
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const categories = useMemo(
    () =>
      Array.from(
        new Set([
          "Cơm Trưa",
          ...DEFAULT_CATEGORIES,
          ...foods.map((f) => f.category).filter(Boolean),
        ])
      ),
    [foods]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return foods.filter((f) => {
      const matchSearch =
        !term ||
        f.name.toLowerCase().includes(term) ||
        (f.description && f.description.toLowerCase().includes(term));
      const matchCat =
        categoryFilter === "all" || f.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [foods, search, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setPrice("");
    setCategory("Cơm Trưa");
    setImageUrl("");
    setDescription("");
    setIsAvailable(true);
    setFormOpen(true);
  };

  const openEdit = (food) => {
    setEditing(food);
    setName(food.name);
    setPrice(String(food.price));
    setCategory(food.category);
    setImageUrl(food.imageUrl || "");
    setDescription(food.description || "");
    setIsAvailable(food.isAvailable !== false);
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || price === "") return;
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        price: Number(price),
        category: category.trim() || "Cơm Trưa",
        description: description.trim() || null,
        imageUrl: imageUrl.trim(),
        isAvailable,
      };
      if (editing) {
        await editFoodItem(editing.id, payload);
        toast({ type: "success", title: `Đã cập nhật món ${payload.name}` });
      } else {
        await addFoodItem(payload);
        toast({ type: "success", title: `Đã thêm món ${payload.name}` });
      }
      setFormOpen(false);
    } catch (err) {
      toast({
        type: "error",
        title: "Lỗi lưu món ăn",
        description: err?.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeFoodItem(deleteTarget.id);
      toast({ type: "info", title: `Đã xóa món ${deleteTarget.name}` });
      setDeleteTarget(null);
    } catch (err) {
      toast({
        type: "error",
        title: "Không thể xóa món",
        description: err?.message,
      });
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="Quản lý món ăn"
      subtitle="Đồng bộ trực tiếp với API .NET (/api/foods) và trạng thái còn/hết món"
      actions={
        <Button
          size="sm"
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          onClick={openCreate}
        >
          <Plus className="size-4" />
          Thêm món ăn
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm món ăn..."
            className="w-full sm:max-w-xs"
          />
          <FilterDropdown
            label="Danh mục"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: "all", label: "Tất cả danh mục" },
              ...categories.map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Món ăn</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Giá tiền</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((food) => {
                  const avail = food.isAvailable !== false;
                  return (
                    <tr key={food.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {food.imageUrl ? (
                            <img
                              src={food.imageUrl}
                              alt={food.name}
                              className="size-11 rounded-lg object-cover border border-slate-200"
                            />
                          ) : (
                            <FoodVisual
                              category={food.category}
                              className="size-11 rounded-lg shrink-0"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-slate-900">
                              {food.name}
                            </p>
                            <p className="max-w-xs truncate text-xs text-slate-500">
                              {food.description || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {food.category}
                      </td>
                      <td className="px-4 py-3 font-bold text-emerald-700">
                        {formatVND(food.price)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            toggleFoodAvailability(food.id);
                            toast({
                              type: "info",
                              title: avail
                                ? `Đã đánh dấu ĐÃ HẾT: ${food.name}`
                                : `Đã mở bán lại: ${food.name}`,
                            });
                          }}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            avail
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-red-200 bg-red-50 text-red-700"
                          }`}
                        >
                          {avail ? "Còn món" : "Đã hết"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(food)}
                          >
                            <Edit3 className="size-3.5" />
                            Sửa
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => setDeleteTarget(food)}
                          >
                            <Trash2 className="size-3.5" />
                            Xóa
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent onClose={() => setFormOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Chỉnh sửa món ăn" : "Thêm món ăn mới"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="mt-4 space-y-3.5">
            <div className="space-y-1">
              <Label>Tên món *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={100}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Giá tiền (VNĐ) *</Label>
                <Input
                  type="number"
                  min={0}
                  max={100000000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Danh mục *</Label>
                <Input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Hình ảnh món ăn (từ máy tính hoặc URL)</Label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer">
                  <Upload className="size-3.5 text-emerald-600" />
                  <span>Chọn ảnh từ máy tính</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {imageUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setImageUrl("")}
                  >
                    <X className="size-3.5" />
                    Xóa ảnh
                  </Button>
                )}
              </div>
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Hoặc dán URL hình ảnh (https://...)"
              />
              {imageUrl && (
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                  <img
                    src={imageUrl}
                    alt="Xem trước món ăn"
                    className="h-32 w-full object-cover"
                  />
                </div>
              )}
            </div>
            <div className="space-y-1">
              <Label>Mô tả</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={500}
                rows={3}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="size-4 rounded border-slate-300 text-emerald-600"
              />
              Đang còn món
            </label>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                {saving ? "Đang lưu..." : "Lưu món ăn"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Xác nhận xóa món ăn"
        description={`Bạn có chắc muốn xóa món "${deleteTarget?.name}"?`}
        variant="destructive"
        confirmLabel="Xóa"
        onConfirm={handleConfirmDelete}
      />
    </DashboardLayout>
  );
}
