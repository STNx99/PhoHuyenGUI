"use client";

import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import {
  FilterDropdown,
  FloorSelector,
  LocationSelector,
  SearchInput,
} from "@/components/saas/Controls";
import {
  MonthlyReportTable,
  MonthlySummaryCard,
} from "@/components/saas/MonthlyReport";
import { useSaas } from "@/lib/saas-store";

export default function AdminMonthlyReportPage() {
  const { orders, locations, today } = useSaas();

  const [nowYear, nowMonth] = today.split("-").map(Number);
  const [month, setMonth] = useState(nowMonth);
  const [year, setYear] = useState(nowYear);
  const [addressFilter, setAddressFilter] = useState("all");
  const [floorFilter, setFloorFilter] = useState("all");
  const [searchCustomer, setSearchCustomer] = useState("");
  const [showZeroAsBlank, setShowZeroAsBlank] = useState(true);

  const allFloors = useMemo(() => {
    const set = new Set(["Lầu 7", "Lầu 6", "Lầu 5", "Lầu 4", "Lầu 3", "Lầu 2"]);
    locations.forEach((l) => l.floors.forEach((f) => set.add(f)));
    return Array.from(set);
  }, [locations]);

  // Days in selected month
  const days = useMemo(() => {
    const numDays = new Date(year, month, 0).getDate();
    const list = [];
    for (let d = 1; d <= numDays; d++) {
      const dd = String(d).padStart(2, "0");
      const mm = String(month).padStart(2, "0");
      list.push({
        iso: `${year}-${mm}-${dd}`,
        label: `${dd}/${mm}`,
      });
    }
    return list;
  }, [month, year]);

  const monthPrefix = `${year}-${String(month).padStart(2, "0")}`;

  const filteredOrders = useMemo(() => {
    const term = searchCustomer.trim().toLowerCase();
    return orders.filter((o) => {
      if (!o.orderDate.startsWith(monthPrefix)) return false;
      if (o.status === "cancelled") return false;
      if (addressFilter !== "all" && o.addressId !== addressFilter) return false;
      if (floorFilter !== "all" && o.floor !== floorFilter) return false;
      if (term && !o.customerName.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [orders, monthPrefix, addressFilter, floorFilter, searchCustomer]);

  // Group by floor -> customer -> day
  const { groups, dayTotals, grandTotal, paidAmount, unpaidAmount, uniqueCustomers, floorTotals } =
    useMemo(() => {
      const floorOrder = ["Lầu 7", "Lầu 6", "Lầu 5", "Lầu 4", "Lầu 3", "Lầu 2", "Lầu 1"];
      const byFloor = {};
      const dayTotalsMap = {};
      let totalAll = 0;
      let paid = 0;
      let unpaid = 0;
      const custSet = new Set();

      filteredOrders.forEach((ord) => {
        const floor = ord.floor || "Khác";
        const cust = ord.customerName;
        custSet.add(cust);

        if (!byFloor[floor]) byFloor[floor] = {};
        if (!byFloor[floor][cust]) {
          byFloor[floor][cust] = {
            customerName: cust,
            byDay: {},
            total: 0,
          };
        }

        const cEntry = byFloor[floor][cust];
        if (!cEntry.byDay[ord.orderDate]) {
          cEntry.byDay[ord.orderDate] = {
            total: 0,
            allPaid: true,
            orders: [],
          };
        }

        const cell = cEntry.byDay[ord.orderDate];
        const amt = Number(ord.totalPrice || 0);
        cell.total += amt;
        if (!ord.isPaid) cell.allPaid = false;
        cell.orders.push(ord);

        cEntry.total += amt;
        dayTotalsMap[ord.orderDate] = (dayTotalsMap[ord.orderDate] || 0) + amt;
        totalAll += amt;
        if (ord.isPaid) paid += amt;
        else unpaid += amt;
      });

      const sortedFloors = Object.keys(byFloor).sort((a, b) => {
        const ia = floorOrder.indexOf(a);
        const ib = floorOrder.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });

      const groupList = sortedFloors.map((floor) => ({
        floor,
        customers: Object.values(byFloor[floor]),
      }));

      const fTotals = groupList.map((g) => ({
        floor: g.floor,
        total: g.customers.reduce((s, c) => s + c.total, 0),
      }));

      return {
        groups: groupList,
        dayTotals: dayTotalsMap,
        grandTotal: totalAll,
        paidAmount: paid,
        unpaidAmount: unpaid,
        uniqueCustomers: custSet.size,
        floorTotals: fTotals,
      };
    }, [filteredOrders]);

  return (
    <DashboardLayout
      role="admin"
      title="Thống kê hàng tháng (Monthly Report)"
      subtitle="Đối soát tiền cơm theo tầng, khách hàng và trạng thái thanh toán (thay thế Google Sheets)"
    >
      <div className="space-y-5">
        {/* Filter Bar */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              label="Tháng"
              value={String(month)}
              onChange={(v) => setMonth(Number(v))}
              options={Array.from({ length: 12 }, (_, i) => ({
                value: String(i + 1),
                label: `Tháng ${i + 1}`,
              }))}
            />
            <FilterDropdown
              label="Năm"
              value={String(year)}
              onChange={(v) => setYear(Number(v))}
              options={[nowYear - 1, nowYear, nowYear + 1].map((y) => ({
                value: String(y),
                label: `Năm ${y}`,
              }))}
            />
            <LocationSelector
              locations={locations}
              value={addressFilter}
              onChange={setAddressFilter}
              includeAll
            />
            <FloorSelector
              floors={allFloors}
              value={floorFilter}
              onChange={setFloorFilter}
              includeAll
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={searchCustomer}
              onChange={setSearchCustomer}
              placeholder="Tìm tên khách hàng..."
              className="w-full sm:w-56"
            />
            <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showZeroAsBlank}
                onChange={(e) => setShowZeroAsBlank(e.target.checked)}
                className="size-3.5 rounded border-slate-300 text-emerald-600"
              />
              Ẩn ô trống (= 0)
            </label>
          </div>
        </div>

        {/* Summary Cards */}
        <MonthlySummaryCard
          totalAmount={grandTotal}
          paidAmount={paidAmount}
          unpaidAmount={unpaidAmount}
          totalOrders={filteredOrders.length}
          totalCustomers={uniqueCustomers}
          floorTotals={floorTotals}
        />

        {/* Excel-style Monthly Report Table */}
        <MonthlyReportTable
          days={days}
          groups={groups}
          dayTotals={dayTotals}
          grandTotal={grandTotal}
          month={month}
          year={year}
          showZeroAsBlank={showZeroAsBlank}
        />
      </div>
    </DashboardLayout>
  );
}
