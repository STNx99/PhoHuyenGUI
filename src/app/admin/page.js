"use client";

import { useMemo, useState } from "react";
import {
  Ban,
  CheckCircle2,
  ClipboardList,
  Clock,
  TrendingUp,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { DatePicker } from "@/components/saas/Controls";
import {
  FoodPreparationStatus,
  PaymentStatus,
  StatCard,
  StatusBadge,
} from "@/components/saas/StatusComponents";
import { useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export default function AdminDashboardPage() {
  const { orders, foods, dailyMenus, today } = useSaas();
  const [selectedDate, setSelectedDate] = useState(today);

  const dateOrders = useMemo(
    () => orders.filter((o) => o.orderDate === selectedDate && o.status !== "cancelled"),
    [orders, selectedDate]
  );

  const revenueToday = useMemo(
    () => dateOrders.reduce((s, o) => s + Number(o.totalPrice || 0), 0),
    [dateOrders]
  );

  const uniqueCustomers = useMemo(
    () => new Set(dateOrders.map((o) => o.customerName)).size,
    [dateOrders]
  );

  const paidCount = dateOrders.filter((o) => o.isPaid).length;
  const unpaidCount = dateOrders.filter((o) => !o.isPaid).length;
  const menuCount = dailyMenus[selectedDate]?.itemIds?.length || foods.length;
  const soldOutCount = foods.filter((f) => f.isAvailable === false).length;

  // Group by date for simple clean bar charts (last 7 days with data)
  const dailySeries = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      if (o.status === "cancelled") return;
      if (!map[o.orderDate]) {
        map[o.orderDate] = { date: o.orderDate, revenue: 0, count: 0 };
      }
      map[o.orderDate].revenue += Number(o.totalPrice || 0);
      map[o.orderDate].count += 1;
    });
    return Object.values(map)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7);
  }, [orders]);

  const maxRevenue = Math.max(1, ...dailySeries.map((d) => d.revenue));
  const maxCount = Math.max(1, ...dailySeries.map((d) => d.count));

  return (
    <DashboardLayout
      role="admin"
      title="Tổng quan Quản trị viên"
      subtitle="Kiểm soát hoạt động đặt cơm, doanh thu và thực đơn doanh nghiệp"
      actions={
        <DatePicker
          label="Ngày:"
          value={selectedDate}
          onChange={setSelectedDate}
        />
      }
    >
      <div className="space-y-6">
        {/* 7 Stat Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <StatCard
            title="Tổng đơn hôm nay"
            value={dateOrders.length}
            icon={ClipboardList}
            tone="neutral"
          />
          <StatCard
            title="Tổng doanh thu hôm nay"
            value={formatVND(revenueToday)}
            icon={TrendingUp}
            tone="green"
          />
          <StatCard
            title="Tổng số khách đặt cơm"
            value={uniqueCustomers}
            icon={Users}
            tone="neutral"
          />
          <StatCard
            title="Số đơn đã thanh toán"
            value={paidCount}
            icon={CheckCircle2}
            tone="green"
          />
          <StatCard
            title="Số đơn chưa thanh toán"
            value={unpaidCount}
            icon={Clock}
            tone="orange"
          />
          <StatCard
            title="Tổng số món trong menu"
            value={menuCount}
            icon={Utensils}
            tone="neutral"
          />
          <StatCard
            title="Món ăn đang hết"
            value={soldOutCount}
            icon={Ban}
            tone="red"
          />
          <StatCard
            title="Tỷ lệ thu tiền"
            value={
              dateOrders.length
                ? `${Math.round((paidCount / dateOrders.length) * 100)}%`
                : "0%"
            }
            icon={Wallet}
            tone="green"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Biểu đồ doanh thu theo ngày
            </h2>
            <p className="text-xs text-slate-500">
              Thống kê các ngày gần đây (VNĐ)
            </p>
            <div className="mt-5 flex h-44 items-end gap-3">
              {dailySeries.map((item) => {
                const heightPct = Math.max(
                  10,
                  Math.round((item.revenue / maxRevenue) * 100)
                );
                return (
                  <div
                    key={item.date}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <span className="text-[10px] font-semibold text-emerald-700">
                      {Math.round(item.revenue / 1000)}k
                    </span>
                    <div className="flex h-28 w-full items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-[36px] rounded-t-md bg-emerald-600 transition-all"
                        title={`${item.date}: ${formatVND(item.revenue)}`}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">
                      {item.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Biểu đồ số lượng đơn theo ngày
            </h2>
            <p className="text-xs text-slate-500">
              Tổng số suất cơm được đặt mỗi ngày
            </p>
            <div className="mt-5 flex h-44 items-end gap-3">
              {dailySeries.map((item) => {
                const heightPct = Math.max(
                  10,
                  Math.round((item.count / maxCount) * 100)
                );
                return (
                  <div
                    key={item.date}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <span className="text-[10px] font-semibold text-slate-700">
                      {item.count} đơn
                    </span>
                    <div className="flex h-28 w-full items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-[36px] rounded-t-md bg-slate-700 transition-all"
                        title={`${item.date}: ${item.count} đơn`}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">
                      {item.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">
              Đơn hàng gần đây ({dateOrders.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Mã đơn</th>
                  <th className="px-4 py-2.5">Khách hàng</th>
                  <th className="px-4 py-2.5">Món ăn</th>
                  <th className="px-4 py-2.5">Vị trí</th>
                  <th className="px-4 py-2.5">Làm món</th>
                  <th className="px-4 py-2.5">Thanh toán</th>
                  <th className="px-4 py-2.5">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dateOrders.slice(0, 6).map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                      {ord.id}
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-slate-900">
                        {ord.recipientName || ord.customerName}
                      </p>
                      {ord.recipientName &&
                        ord.recipientName !== ord.customerName && (
                          <p className="text-[11px] text-slate-500">
                            Người đặt: {ord.customerName}
                          </p>
                        )}
                    </td>
                    <td className="px-4 py-2.5">
                      {ord.quantity}x {ord.foodName} (
                      <span className="font-semibold text-emerald-700">
                        {formatVND(ord.totalPrice)}
                      </span>
                      )
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{ord.floor}</td>
                    <td className="px-4 py-2.5">
                      <FoodPreparationStatus isPrepared={ord.isPrepared} />
                    </td>
                    <td className="px-4 py-2.5">
                      <PaymentStatus isPaid={ord.isPaid} compact />
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={ord.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
