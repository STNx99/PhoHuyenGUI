"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_CATEGORIES } from "@/lib/api";

export function FoodFormDialog({
  open,
  onOpenChange,
  initialFood,
  onSubmit,
  existingCategories = [],
}) {
  const isEditing = Boolean(initialFood?.id);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const categorySuggestions = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories])
  );

  useEffect(() => {
    if (!open) return;
    setName(initialFood?.name || "");
    setPrice(
      initialFood?.price !== undefined && initialFood?.price !== null
        ? String(initialFood.price)
        : ""
    );
    setCategory(initialFood?.category || DEFAULT_CATEGORIES[0]);
    setDescription(initialFood?.description || "");
    setError("");
    setSaving(false);
  }, [open, initialFood]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedCategory = category.trim();
    const trimmedDesc = description.trim();
    const numericPrice = Number(price);

    if (!trimmedName) {
      setError("Tên món ăn không được để trống.");
      return;
    }
    if (trimmedName.length > 100) {
      setError("Tên món ăn không được vượt quá 100 ký tự.");
      return;
    }
    if (price === "" || Number.isNaN(numericPrice)) {
      setError("Vui lòng nhập giá hợp lệ.");
      return;
    }
    if (numericPrice < 0 || numericPrice > 100000000) {
      setError("Giá món ăn phải từ 0 đến 100.000.000 ₫.");
      return;
    }
    if (!trimmedCategory) {
      setError("Vui lòng nhập hoặc chọn danh mục.");
      return;
    }
    if (trimmedDesc.length > 500) {
      setError("Mô tả món ăn không được vượt quá 500 ký tự.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        name: trimmedName,
        price: numericPrice,
        category: trimmedCategory,
        description: trimmedDesc || null,
      });
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || "Không thể lưu món ăn. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            {isEditing ? "Chỉnh sửa món ăn" : "Thêm món ăn mới"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Cập nhật thông tin món ăn trong thực đơn Phở Huyền."
              : "Điền thông tin món ăn mới để thêm vào thực đơn."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="food-name">Tên món ăn *</Label>
              <span className="text-xs text-muted-foreground">
                {name.length}/100
              </span>
            </div>
            <Input
              id="food-name"
              placeholder="Ví dụ: Phở Bò Tái Nạm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="food-price">Giá bán (VNĐ) *</Label>
              <Input
                id="food-price"
                type="number"
                min={0}
                max={100000000}
                step={1000}
                placeholder="55000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="food-category">Danh mục *</Label>
              <Input
                id="food-category"
                placeholder="Phở Bò"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categorySuggestions.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary/60 text-secondary-foreground hover:bg-secondary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="food-description">Mô tả món ăn</Label>
              <span className="text-xs text-muted-foreground">
                {description.length}/500
              </span>
            </div>
            <Textarea
              id="food-description"
              placeholder="Thành phần, hương vị đặc trưng, cách thưởng thức..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              rows={3}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              {isEditing ? "Lưu thay đổi" : "Thêm vào thực đơn"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
