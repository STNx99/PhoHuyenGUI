"use client";

import { useMemo, useState } from "react";
import { Building2, MapPin } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { CompanySelectDialog } from "@/components/saas/CompanySelectDialog";
import { FilterDropdown, SearchInput } from "@/components/saas/Controls";
import {
  FoodPreparationStatus,
  PaymentStatus,
} from "@/components/saas/StatusComponents";
import { Button } from "@/components/ui/button";
import { useSaas } from "@/lib/saas-store";

export default function AdminDispatchPage() {
  const { orders, locations, today, toggleOrderPrepared, toggleOrderPaid } = useSaas();
  const [search, setSearch] = useState("");
  const [floorFilter, setFloorFilter] = useState("all");
  const [dishFilter, setDishFilter] = useState("all");
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [companyModalOpen, setCompanyModalOpen] = useState(true);

  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === selectedLocationId) || null,
    [locations, selectedLocationId]
  );

  const allTodayOrders = useMemo(
    () => orders.filter((o) => o.orderDate === today),
    [orders, today]
  );

  const todayOrders = useMemo(() => {
    if (!selectedLocationId || selectedLocationId === "all") return allTodayOrders;
    return allTodayOrders.filter((o) => o.addressId === selectedLocationId);
  }, [allTodayOrders, selectedLocationId]);

  const floors = useMemo(() => {
    if (selectedLocation?.floors?.length) return selectedLocation.floors;
    const fromLocations = locations.flatMap((l) => l.floors || []);
    const fromOrders = todayOrders.map((o) => o.floor).filter(Boolean);
    const merged = Array.from(new Set([...fromLocations, ...fromOrders]));
    return merged.length > 0
      ? merged
      : ["Lầu 2", "Lầu 3", "Lầu 4", "Lầu 5", "Lầu 6", "Lầu 7"];
  }, [selectedLocation, locations, todayOrders]);

  const dishes = useMemo(
    () => Array.from(new Set(todayOrders.map((o) => o.foodName))),
    [todayOrders]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return todayOrders.filter((o) => {
      const matchFloor = floorFilter === "all" || o.floor === floorFilter;
      const matchDish = dishFilter === "all" || o.foodName === dishFilter;
      const matchSearch =
        !term ||
        o.customerName.toLowerCase().includes(term) ||
        (o.recipientName && o.recipientName.toLowerCase().includes(term)) ||
        o.foodName.toLowerCase().includes(term);
      return matchFloor && matchDish && matchSearch;
    });
  }, [todayOrders, floorFilter, dishFilter, search]);

  return (
    <DashboardLayout
      role="admin"
      title="Điều phối món ăn theo tầng"
      subtitle={
        selectedLocation
          ? `Đang xem: ${selectedLocation.name}`
          : "Nắm chính xác số lượng phần ăn theo từng lầu"
      }
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCompanyModalOpen(true)}
        >
          <Building2 className="size-4 text-emerald-600" />
          {selectedLocation ? selectedLocation.name : "Đổi công ty"}
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm khách hàng hoặc món ăn..."
            className="w-full lg:max-w-xs"
          />
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              label="Tầng"
              value={floorFilter}
              onChange={setFloorFilter}
              options={[
                { value: "all", label: "Tất cả tầng" },
                ...floors.map((f) => ({ value: f, label: f })),
              ]}
            />
            <FilterDropdown
              label="Món ăn"
              value={dishFilter}
              onChange={setDishFilter}
              options={[
                { value: "all", label: "Tất cả món" },
                ...dishes.map((d) => ({ value: d, label: d })),
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {floors
            .filter((f) => floorFilter === "all" || f === floorFilter)
            .map((floor) => {
              const items = filtered.filter((o) => o.floor === floor);
              const totalPortions = items.reduce(
                (s, o) => s + Number(o.quantity || 1),
                0
              );
              return (
                <div
                  key={floor}
                  className="rounded-xl border border-slate-200 bg-white shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <MapPin className="size-4 text-emerald-600" />
                      {floor}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {totalPortions} phần
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 p-3">
                    {items.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">
                        Không có đơn tại {floor}.
                      </p>
                    ) : (
                      items.map((ord) => (
                        <div key={ord.id} className="py-2.5 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {ord.recipientName || ord.customerName}
                              </p>
                              {ord.recipientName &&
                                ord.recipientName !== ord.customerName && (
                                  <p className="text-[11px] text-slate-500">
                                    Người đặt: {ord.customerName}
                                  </p>
                                )}
                              <p className="text-xs text-slate-600">
                                {ord.quantity}x {ord.foodName}
                              </p>
                              {ord.notes?.length > 0 && (
                                <p className="text-[11px] text-amber-700">
                                  Ghi chú: {ord.notes.join(", ")}
                                </p>
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-slate-400">
                              {ord.orderTime}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <FoodPreparationStatus
                              isPrepared={ord.isPrepared}
                              interactive={ord.status !== "cancelled"}
                              onToggle={() => toggleOrderPrepared(ord.id)}
                            />
                            <PaymentStatus
                              isPaid={ord.isPaid}
                              interactive={ord.status !== "cancelled"}
                              compact
                              onToggle={() => toggleOrderPaid(ord.id)}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      <CompanySelectDialog
        open={companyModalOpen}
        onOpenChange={setCompanyModalOpen}
        locations={locations}
        todayOrders={allTodayOrders}
        selectedLocationId={selectedLocationId}
        onSelect={(locId) => {
          setSelectedLocationId(locId);
          setFloorFilter("all");
          setCompanyModalOpen(false);
        }}
      />
    </DashboardLayout>
  );
}
