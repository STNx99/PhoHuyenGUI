"use client";

import { useEffect, useState } from "react";
import { Palette } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSaas } from "@/lib/saas-store";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const { settings, updateSettings } = useSaas();
  const [brandName, setBrandName] = useState(settings.brandName || "Phở Huyền Enterprise");
  const [cutoffTime, setCutoffTime] = useState(settings.cutoffTime || "10:45");
  const [menuCleanupTime, setMenuCleanupTime] = useState(settings.menuCleanupTime || "06:00");

  useEffect(() => {
    setBrandName(settings.brandName || "Phở Huyền Enterprise");
    setCutoffTime(settings.cutoffTime || "10:45");
    setMenuCleanupTime(settings.menuCleanupTime || "06:00");
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    await updateSettings({ brandName, cutoffTime, menuCleanupTime });
    toast({
      type: "success",
      title: "Đã lưu cài đặt giao diện",
      description: `${brandName} • Giờ chốt đơn: ${cutoffTime}`,
    });
  };

  return (
    <DashboardLayout
      role="admin"
      title="Cài đặt giao diện & vận hành"
      subtitle="Cấu hình hiển thị giờ chốt đơn và thông tin doanh nghiệp"
    >
      <form
        onSubmit={handleSave}
        className="max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Palette className="size-4 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">
            Thông số hiển thị
          </h2>
        </div>

        <div className="space-y-1.5">
          <Label>Tên hệ thống hiển thị</Label>
          <Input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Giờ dọn menu cũ (UI)</Label>
            <Input
              type="time"
              value={menuCleanupTime}
              onChange={(e) => setMenuCleanupTime(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Giờ chốt đơn (UI)</Label>
            <Input
              type="time"
              value={cutoffTime}
              onChange={(e) => setCutoffTime(e.target.value)}
            />
          </div>
        </div>

        <Button
          type="submit"
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          Lưu cài đặt
        </Button>
      </form>
    </DashboardLayout>
  );
}
