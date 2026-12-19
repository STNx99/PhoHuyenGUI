"use client";

import { useMemo, useState } from "react";
import { Ban, CalendarDays, CheckCircle2, Clock, Eye, Plus, RotateCcw, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { DatePicker } from "@/components/saas/Controls";
import { MenuCard } from "@/components/saas/MenuCard";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MENU_STATUS_CONFIG, useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export default function AdminDailyMenuPage() {
  const { toast } = useToast();
  const {
    today,
    foods,
    dailyMenus,
    saveDailyMenu,
    toggleFoodAvailability,
  } = useSaas();

  const [selectedDate, setSelectedDate] = useState(today);
  const [previewOpen, setPreviewOpen] = useState(false);

  const currentMenu = dailyMenus[selectedDate] || {
    date: selectedDate,
    status: selectedDate < today ? "expired" : "not_updated",
    updatedAt: null,
    itemIds: [],
  };

  const statusInfo = MENU_STATUS_CONFIG[currentMenu.status];

  const menuFoods = useMemo(
    () => foods.filter((f) => currentMenu.itemIds.includes(f.id)),
    [foods, currentMenu.itemIds]
  );

  const availableToAdd = useMemo(
    () => foods.filter((f) => !currentMenu.itemIds.includes(f.id)),
    [foods, currentMenu.itemIds]
  );

  const handleAddDish = async (foodId) => {
    const existing = dailyMenus[selectedDate] || {
      date: selectedDate,
      status: "pending",
      updatedAt: null,
      itemIds: [],
    };
    await saveDailyMenu(selectedDate, {
      ...existing,
      itemIds: [...existing.itemIds, foodId],
    });
  };

  const handleRemoveDish = async (foodId) => {
    const existing = dailyMenus[selectedDate];
    if (!existing) return;
    await saveDailyMenu(selectedDate, {
      ...existing,
      itemIds: existing.itemIds.filter((id) => id !== foodId),
    });
  };

  const handlePublishMenu = async () => {
    const nowTime = new Date().toTimeString().slice(0, 8);
    const existing = dailyMenus[selectedDate] || { date: selectedDate, itemIds: [] };
    await saveDailyMenu(selectedDate, {
      ...existing,
      status: "updated",
      updatedAt: nowTime,
    });
    toast({
      type: "success",
      title: `Đã cập nhật menu ngày ${selectedDate}`,
      description: `Thời gian cập nhật: ${nowTime}. Customer đã có thể xem và đặt món.`,
    });
  };

  const handleSetStatus = async (status) => {
    const existing = dailyMenus[selectedDate] || { date: selectedDate, itemIds: [] };
    await saveDailyMenu(selectedDate, {
      ...existing,
      status,
    });
  };

  const toneClasses = {
    green: "border-emerald-200 bg-emerald-50 text-emerald-800",
    orange: "border-amber-200 bg-amber-50 text-amber-800",
    red: "border-red-200 bg-red-50 text-red-800",
  };

  return (
    <DashboardLayout
      role="admin"
      title="Quản lý Menu hàng ngày"
      subtitle="Menu thay đổi mỗi ngày (06:00 dọn menu cũ, 09:00–10:00 cập nhật menu mới)"
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye className="size-4" />
            Xem trước Customer
          </Button>
          <Button
            size="sm"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={handlePublishMenu}
          >
            <CheckCircle2 className="size-4" />
            Cập nhật menu
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Date & Status Banner */}
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <DatePicker
              label="Ngày áp dụng:"
              value={selectedDate}
              onChange={setSelectedDate}
            />
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                toneClasses[statusInfo.tone]
              }`}
            >
              <CalendarDays className="size-4" />
              <span>{statusInfo.label}</span>
            </div>
            {currentMenu.updatedAt && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="size-3.5" />
                Cập nhật lúc: <strong>{currentMenu.updatedAt}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Trạng thái UI:</span>
            {Object.entries(MENU_STATUS_CONFIG).map(([key, cfg]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSetStatus(key)}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  currentMenu.status === key
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Current Day Menu */}
          <div className="space-y-3 lg:col-span-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Món trong menu ngày {selectedDate} ({menuFoods.length})
            </h2>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Món ăn</th>
                    <th className="px-4 py-3">Giá bán</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {menuFoods.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-sm text-slate-400"
                      >
                        Chưa có món nào trong menu ngày {selectedDate}. Hãy thêm
                        món từ danh sách bên phải.
                      </td>
                    </tr>
                  ) : (
                    menuFoods.map((food) => {
                      const avail = food.isAvailable !== false;
                      return (
                        <tr key={food.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {food.name}
                            <span className="ml-2 text-xs text-slate-400">
                              ({food.category})
                            </span>
                          </td>
                          <td className="px-4 py-3 font-bold text-emerald-700">
                            {formatVND(food.price)}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => toggleFoodAvailability(food.id)}
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer ${
                                avail
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-red-200 bg-red-50 text-red-700"
                              }`}
                            >
                              {avail ? "Còn món" : "ĐÃ HẾT"}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className={
                                  avail
                                    ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                    : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                }
                                onClick={async () => {
                                  await toggleFoodAvailability(food.id);
                                  toast({
                                    type: avail ? "info" : "success",
                                    title: avail
                                      ? `Đã đánh dấu hết món: ${food.name}`
                                      : `Đã mở lại món: ${food.name}`,
                                    description: avail
                                      ? "Khách hàng sẽ không thể đặt món này nữa."
                                      : "Khách hàng đã có thể đặt lại món này.",
                                  });
                                }}
                              >
                                {avail ? (
                                  <>
                                    <Ban className="size-3.5" />
                                    Hết món
                                  </>
                                ) : (
                                  <>
                                    <RotateCcw className="size-3.5" />
                                    Mở lại
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 hover:bg-red-50"
                                onClick={() => handleRemoveDish(food.id)}
                              >
                                <Trash2 className="size-3.5" />
                                Bỏ khỏi menu
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Available Dishes Pool */}
          <div className="space-y-3 lg:col-span-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Thêm món vào menu ({availableToAdd.length})
            </h2>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              {availableToAdd.length === 0 ? (
                <p className="p-4 text-center text-xs text-slate-400">
                  Tất cả món ăn đã nằm trong menu ngày này.
                </p>
              ) : (
                availableToAdd.map((food) => (
                  <div
                    key={food.id}
                    className="flex items-center justify-between gap-2 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {food.name}
                      </p>
                      <p className="text-xs font-semibold text-emerald-700">
                        {formatVND(food.price)}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddDish(food.id)}
                    >
                      <Plus className="size-3.5" />
                      Thêm
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Customer Menu Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent
          onClose={() => setPreviewOpen(false)}
          className="max-w-4xl max-h-[85vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle>
              Xem trước Menu Customer ({selectedDate})
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {menuFoods.map((food) => (
              <MenuCard key={food.id} food={food} onOrder={() => {}} />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
