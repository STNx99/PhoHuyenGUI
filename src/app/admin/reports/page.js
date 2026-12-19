"use client";

import Link from "next/link";
import { FileSpreadsheet, TrendingUp } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { StatCard } from "@/components/saas/StatusComponents";
import { Button } from "@/components/ui/button";
import { useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export default function AdminReportsPage() {
  const { orders } = useSaas();

  const activeOrders = orders.filter((o) => o.status !== "cancelled");

  const totalRevenue = activeOrders.reduce(
    (s, o) => s + Number(o.totalPrice || 0),
    0
  );
  const paidRevenue = activeOrders
    .filter((o) => o.isPaid)
    .reduce((s, o) => s + Number(o.totalPrice || 0), 0);

  return (
    <DashboardLayout
      role="admin"
      title="Báo cáo tổng hợp"
      subtitle="Tổng quan doanh thu và đối soát thanh toán toàn hệ thống"
      actions={
        <Link href="/admin/monthly-report">
          <Button
            size="sm"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <FileSpreadsheet className="size-4" />
            Mở bảng Thống kê hàng tháng
          </Button>
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Tổng doanh thu ghi nhận"
          value={formatVND(totalRevenue)}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          title="Đã thu tiền"
          value={formatVND(paidRevenue)}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          title="Chưa thanh toán"
          value={formatVND(totalRevenue - paidRevenue)}
          icon={TrendingUp}
          tone="orange"
        />
      </div>
    </DashboardLayout>
  );
}
