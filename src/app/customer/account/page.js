"use client";

import Link from "next/link";
import { Building2, Mail, MapPin, User } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useSaas } from "@/lib/saas-store";

export default function CustomerAccountPage() {
  const { currentUser, defaultDeliveryProfile, locations } = useSaas();
  const loc = locations.find((l) => l.id === defaultDeliveryProfile?.addressId);

  return (
    <DashboardLayout
      role="customer"
      title="Tài khoản cá nhân"
      subtitle="Thông tin nhân viên và cấu hình nhận cơm mặc định"
    >
      <div className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
          <div className="flex size-14 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold text-white">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {currentUser.name}
            </h2>
            <p className="text-sm text-slate-500">
              Phòng ban: {currentUser.department}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3 text-slate-700">
            <User className="size-4 text-slate-400" />
            <span>Họ tên: <strong>{currentUser.name}</strong></span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Mail className="size-4 text-slate-400" />
            <span>Email nội bộ: <strong>{currentUser.email}</strong></span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Building2 className="size-4 text-slate-400" />
            <span>
              Văn phòng:{" "}
              <strong>{loc?.name || "Tòa nhà A (Văn phòng chính)"}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <MapPin className="size-4 text-slate-400" />
            <span>
              Nhận cơm mặc định:{" "}
              <strong>
                {defaultDeliveryProfile?.recipientName} —{" "}
                {defaultDeliveryProfile?.floor}
              </strong>
            </span>
          </div>
        </div>

        <div className="pt-2">
          <Link href="/customer/profile">
            <Button variant="outline">Quản lý thông tin nhận cơm</Button>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
