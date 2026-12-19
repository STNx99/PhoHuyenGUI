"use client";

import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { SearchInput } from "@/components/saas/Controls";
import { DataTable } from "@/components/saas/DataTable";
import { EmptyState } from "@/components/saas/States";
import { useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export default function AdminCustomersPage() {
  const { orders } = useSaas();
  const [search, setSearch] = useState("");

  const customers = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      if (o.status === "cancelled") return;
      if (!map[o.customerName]) {
        map[o.customerName] = {
          name: o.customerName,
          recipientName: o.recipientName || o.customerName,
          floor: o.floor,
          addressName: o.addressName,
          totalOrders: 0,
          totalSpent: 0,
          unpaidAmount: 0,
        };
      }
      map[o.customerName].totalOrders += 1;
      map[o.customerName].totalSpent += Number(o.totalPrice || 0);
      if (!o.isPaid) {
        map[o.customerName].unpaidAmount += Number(o.totalPrice || 0);
      }
    });
    const term = search.trim().toLowerCase();
    return Object.values(map).filter(
      (c) =>
        !term ||
        c.name.toLowerCase().includes(term) ||
        c.floor.toLowerCase().includes(term)
    );
  }, [orders, search]);

  return (
    <DashboardLayout
      role="admin"
      title="Quản lý khách hàng"
      subtitle="Tổng hợp nhân viên đặt cơm, tầng làm việc và công nợ thanh toán"
    >
      <div className="space-y-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm theo tên nhân viên hoặc tầng..."
          className="max-w-sm"
        />

        {customers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Không tìm thấy khách hàng"
            description="Thử thay đổi từ khóa tìm kiếm."
          />
        ) : (
          <DataTable
            rowKey="name"
            data={customers}
            columns={[
              {
                key: "name",
                label: "Khách hàng",
                render: (row) => (
                  <div>
                    <span className="font-semibold text-slate-900">
                      {row.recipientName}
                    </span>
                    {row.recipientName !== row.name && (
                      <p className="text-[11px] text-slate-500">
                        Tài khoản: {row.name}
                      </p>
                    )}
                  </div>
                ),
              },
              { key: "floor", label: "Tầng" },
              { key: "addressName", label: "Địa chỉ" },
              { key: "totalOrders", label: "Tổng đơn" },
              {
                key: "totalSpent",
                label: "Tổng chi tiêu",
                render: (row) => (
                  <span className="font-semibold text-emerald-700">
                    {formatVND(row.totalSpent)}
                  </span>
                ),
              },
              {
                key: "unpaidAmount",
                label: "Chưa thanh toán",
                render: (row) => (
                  <span
                    className={`font-semibold ${
                      row.unpaidAmount > 0 ? "text-amber-700" : "text-slate-400"
                    }`}
                  >
                    {formatVND(row.unpaidAmount)}
                  </span>
                ),
              },
            ]}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
