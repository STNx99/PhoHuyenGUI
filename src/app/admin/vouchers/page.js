"use client";

import { useState } from "react";
import { Edit3, Plus, Ticket, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { ConfirmModal } from "@/components/saas/Controls";
import { EmptyState } from "@/components/saas/States";
import { useToast } from "@/components/saas/ToastProvider";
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
import { formatVND } from "@/lib/api";
import { useSaas } from "@/lib/saas-store";

export default function AdminVouchersPage() {
  const { toast } = useToast();
  const { vouchers, addVoucher, updateVoucher, toggleVoucherActive, deleteVoucher } = useSaas();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountAmount, setDiscountAmount] = useState("20000");
  const [requiredTicks, setRequiredTicks] = useState("10");
  const [active, setActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setCode("");
    setTitle("");
    setDescription("");
    setDiscountAmount("20000");
    setRequiredTicks("10");
    setActive(true);
    setFormOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setCode(v.code);
    setTitle(v.title);
    setDescription(v.description || "");
    setDiscountAmount(String(v.discountAmount));
    setRequiredTicks(String(v.requiredTicks || 10));
    setActive(v.active !== false);
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;

    const payload = {
      code: code.trim().toUpperCase(),
      title: title.trim(),
      description: description.trim(),
      discountAmount: Number(discountAmount) || 0,
      requiredTicks: Math.max(1, Number(requiredTicks) || 10),
      active,
    };

    if (editing) {
      await updateVoucher(editing.id, payload);
      toast({ type: "success", title: `Đã cập nhật voucher ${payload.code}` });
    } else {
      await addVoucher(payload);
      toast({ type: "success", title: `Đã tạo voucher ${payload.code}` });
    }
    setFormOpen(false);
  };

  const toggleActive = async (id) => {
    await toggleVoucherActive(id);
  };

  return (
    <DashboardLayout
      role="admin"
      title="Thiết lập Voucher tích lũy"
      subtitle="Cấu hình voucher đổi thưởng khi Customer đặt cơm liên tiếp 10 ngày (Thứ 2 – Thứ 6)"
      actions={
        <Button
          size="sm"
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          onClick={openCreate}
        >
          <Plus className="size-4" />
          Thêm Voucher
        </Button>
      }
    >
      {vouchers.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="Chưa có voucher nào"
          description="Tạo voucher đầu tiên để khách hàng đổi khi tích lũy đủ 10 lần đặt cơm."
          action={
            <Button
              onClick={openCreate}
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <Plus className="size-4" />
              Thêm Voucher
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {vouchers.map((v) => (
            <div
              key={v.id}
              className={`rounded-xl border bg-white p-5 shadow-2xs space-y-3 ${
                v.active ? "border-slate-200" : "border-slate-200 opacity-65"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700">
                      <Ticket className="size-3.5" />
                      {v.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleActive(v.id)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                        v.active
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {v.active ? "Đang bật" : "Đang tắt"}
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {v.title}
                  </h3>
                </div>
                <span className="text-base font-bold text-emerald-700">
                  {formatVND(v.discountAmount)}
                </span>
              </div>

              <p className="text-xs text-slate-600">
                {v.description || "Không có mô tả thêm."}
              </p>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-medium text-slate-500">
                  Điều kiện: <strong>{v.requiredTicks || 10} tích</strong>{" "}
                  (Thứ 2 – Thứ 6)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(v)}
                  >
                    <Edit3 className="size-3.5" />
                    Sửa
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteTarget(v)}
                  >
                    <Trash2 className="size-3.5" />
                    Xóa
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent onClose={() => setFormOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Chỉnh sửa Voucher" : "Tạo Voucher mới"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Mã Voucher *</Label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="PHOHUYEN-20K"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Giá trị giảm (VNĐ) *</Label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Tên Voucher *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Giảm 20.000₫ suất cơm trưa"
                required
              />
            </div>

            <div className="space-y-1">
              <Label>Số tích yêu cầu (mặc định 10)</Label>
              <Input
                type="number"
                min={1}
                max={30}
                value={requiredTicks}
                onChange={(e) => setRequiredTicks(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label>Mô tả</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="size-4 rounded border-slate-300 text-emerald-600"
              />
              Kích hoạt Voucher cho khách đổi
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
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Lưu Voucher
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Xóa Voucher"
        description={`Bạn có chắc muốn xóa voucher ${deleteTarget?.code}?`}
        variant="destructive"
        confirmLabel="Xóa"
        onConfirm={async () => {
          await deleteVoucher(deleteTarget.id);
          setDeleteTarget(null);
          toast({ type: "info", title: "Đã xóa voucher" });
        }}
      />
    </DashboardLayout>
  );
}
