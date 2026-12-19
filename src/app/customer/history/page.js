"use client";

import { useMemo, useState } from "react";
import { History, ShoppingBag, Wallet } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { DatePicker, SearchInput } from "@/components/saas/Controls";
import { OrderCard } from "@/components/saas/OrderCard";
import { StatCard } from "@/components/saas/StatusComponents";
import { EmptyState } from "@/components/saas/States";
import { OrderDetailDrawer } from "@/components/saas/OrderDetailDrawer";
import { useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export default function CustomerHistoryPage() {
  const { orders, currentUser, today } = useSaas();
  const [range, setRange] = useState("month"); // "today" | "week" | "month" | "custom"
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const myOrders = useMemo(
    () => orders.filter((o) => o.customerName === currentUser.name),
    [orders, currentUser.name]
  );

  const filteredOrders = useMemo(() => {
    const [y, m, d] = today.split("-").map(Number);
    const weekAgo = new Date(y, m - 1, d);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = `${weekAgo.getFullYear()}-${String(
      weekAgo.getMonth() + 1
    ).padStart(2, "0")}-${String(weekAgo.getDate()).padStart(2, "0")}`;
    const todayStr = today;
    const monthPrefix = todayStr.slice(0, 7);

    const term = search.trim().toLowerCase();

    return myOrders.filter((ord) => {
      const matchSearch =
        !term ||
        ord.foodName.toLowerCase().includes(term) ||
        ord.id.toLowerCase().includes(term);

      if (!matchSearch) return false;

      if (range === "today") return ord.orderDate === todayStr;
      if (range === "week") return ord.orderDate >= weekAgoStr;
      if (range === "month") return ord.orderDate.startsWith(monthPrefix);
      if (range === "custom") {
        return (
          (!fromDate || ord.orderDate >= fromDate) &&
          (!toDate || ord.orderDate <= toDate)
        );
      }
      return true;
    });
  }, [myOrders, range, fromDate, toDate, search, today]);

  const totalSpent = useMemo(
    () =>
      filteredOrders
        .filter((o) => o.status !== "cancelled")
        .reduce((s, o) => s + Number(o.totalPrice || 0), 0),
    [filteredOrders]
  );

  return (
    <DashboardLayout
      role="customer"
      title="Lịch sử đặt cơm"
      subtitle="Tra cứu các đơn hàng đã đặt và tổng chi tiêu theo thời gian"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            title="Tổng số đơn"
            value={filteredOrders.length}
            subtitle="Theo bộ lọc hiện tại"
            icon={ShoppingBag}
            tone="green"
          />
          <StatCard
            title="Tổng chi tiêu"
            value={formatVND(totalSpent)}
            subtitle="Tổng giá trị các suất cơm"
            icon={Wallet}
            tone="neutral"
          />
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "today", label: "Hôm nay" },
              { key: "week", label: "Tuần này" },
              { key: "month", label: "Tháng này" },
              { key: "custom", label: "Khoảng thời gian tùy chọn" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRange(tab.key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  range === tab.key
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tìm theo tên món hoặc mã đơn hàng..."
              className="w-full md:max-w-sm"
            />
            {range === "custom" && (
              <div className="flex flex-wrap items-center gap-3">
                <DatePicker
                  label="Từ ngày"
                  value={fromDate}
                  onChange={setFromDate}
                />
                <DatePicker
                  label="Đến ngày"
                  value={toDate}
                  onChange={setToDate}
                />
              </div>
            )}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <EmptyState
            icon={History}
            title="Không có lịch sử phù hợp"
            description="Thử mở rộng khoảng thời gian hoặc thay đổi từ khóa tìm kiếm."
          />
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((ord) => (
              <OrderCard
                key={ord.id}
                order={ord}
                onClick={() => setSelectedOrder(ord)}
              />
            ))}
          </div>
        )}
      </div>

      <OrderDetailDrawer
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </DashboardLayout>
  );
}
