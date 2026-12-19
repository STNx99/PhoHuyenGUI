"use client";

import { useMemo, useState } from "react";
import { Check, Download, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatVND } from "@/lib/api";

export function MonthlySummaryCard({
  totalAmount,
  paidAmount,
  unpaidAmount,
  totalOrders,
  totalCustomers,
  floorTotals = [],
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Tổng tiền trong tháng
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {formatVND(totalAmount)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-xs font-medium text-emerald-700">
            Tổng tiền đã thanh toán
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-700">
            {formatVND(paidAmount)}
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-medium text-amber-700">
            Tổng tiền chưa thanh toán
          </p>
          <p className="mt-1 text-xl font-bold text-amber-700">
            {formatVND(unpaidAmount)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Tổng số đơn</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{totalOrders}</p>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-1">
          <p className="text-xs font-medium text-slate-500">
            Tổng số khách hàng
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {totalCustomers}
          </p>
        </div>
      </div>

      {floorTotals.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Tổng theo tầng:
          </span>
          {floorTotals.map((ft) => (
            <span
              key={ft.floor}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs"
            >
              <span className="font-semibold text-slate-700">{ft.floor}:</span>
              <span className="font-bold text-emerald-700">
                {formatVND(ft.total)}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function MonthlyReportTable({
  days,
  groups,
  dayTotals,
  grandTotal,
  month,
  year,
  showZeroAsBlank = true,
}) {
  const [selectedCell, setSelectedCell] = useState(null);

  const formatCellAmount = (val) => {
    if (!val) return showZeroAsBlank ? "" : "0";
    // Compact k format like 40, 45, 102 or full thousand separator
    return Math.round(val / 1000).toLocaleString("vi-VN");
  };

  const handleExportCSV = () => {
    const headers = [
      "Khu vực",
      "Khách hàng",
      ...days.map((d) => d.label),
      "Tổng (VNĐ)",
    ];
    const rows = [];
    groups.forEach((g) => {
      g.customers.forEach((c, idx) => {
        const line = [
          idx === 0 ? g.floor : "",
          c.customerName,
          ...days.map((d) => {
            const cell = c.byDay[d.iso];
            return cell ? cell.total : "";
          }),
          c.total,
        ];
        rows.push(line.join(","));
      });
    });
    const footerRow = [
      "",
      "TỔNG NGÀY",
      ...days.map((d) => dayTotals[d.iso] || 0),
      grandTotal,
    ].join(",");

    const csv = "\uFEFF" + [headers.join(","), ...rows, footerRow].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thong-ke-com-${month}-${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    const tableRows = groups
      .flatMap((g) =>
        g.customers.map(
          (c, idx) => `
          <tr>
            <td>${idx === 0 ? g.floor : ""}</td>
            <td>${c.customerName}</td>
            ${days
              .map((d) => {
                const cell = c.byDay[d.iso];
                if (!cell) return "<td></td>";
                const bg = cell.allPaid ? "#dcfce7" : "#ffffff";
                return `<td style="background:${bg};text-align:right">${cell.total}</td>`;
              })
              .join("")}
            <td style="font-weight:bold;text-align:right">${c.total}</td>
          </tr>`
        )
      )
      .join("");

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8" /></head>
      <body>
        <table border="1">
          <thead>
            <tr>
              <th>Khu vực</th>
              <th>Khách hàng</th>
              ${days.map((d) => `<th>${d.label}</th>`).join("")}
              <th>Tổng</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
            <tr style="font-weight:bold;background:#f1f5f9">
              <td></td>
              <td>TỔNG NGÀY</td>
              ${days.map((d) => `<td style="text-align:right">${dayTotals[d.iso] || 0}</td>`).join("")}
              <td style="text-align:right">${grandTotal}</td>
            </tr>
          </tbody>
        </table>
      </body></html>`;

    const blob = new Blob([html], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thong-ke-com-${month}-${year}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const dayRangeTotalCols = useMemo(() => days.length, [days.length]);

  return (
    <div className="space-y-3">
      {/* Legend + Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="font-semibold text-slate-700">Chú thích (đơn vị: nghìn đồng):</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-4 items-center justify-center rounded border border-emerald-300 bg-emerald-100 text-emerald-700">
              <Check className="size-3" />
            </span>
            <span className="font-medium text-slate-700">Đã thanh toán</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-4 rounded border border-slate-300 bg-white" />
            <span className="font-medium text-slate-700">Chưa thanh toán</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportExcel}>
            <FileSpreadsheet className="size-4 text-emerald-700" />
            Xuất Excel
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="size-4" />
            Xuất CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="size-4" />
            In báo cáo
          </Button>
        </div>
      </div>

      {/* Scrollable Sticky Excel Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="max-h-[65vh] overflow-auto">
          <table className="w-full border-collapse text-xs">
            <thead className="sticky top-0 z-20 bg-slate-100 text-slate-700">
              <tr>
                <th className="sticky left-0 z-30 min-w-[92px] border-b border-r border-slate-200 bg-slate-100 px-3 py-2.5 text-left font-bold uppercase">
                  Khu vực
                </th>
                <th className="sticky left-[92px] z-30 min-w-[156px] border-b border-r border-slate-200 bg-slate-100 px-3 py-2.5 text-left font-bold uppercase shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]">
                  Ngày / Khách hàng
                </th>
                {days.map((d) => (
                  <th
                    key={d.iso}
                    className="min-w-[68px] border-b border-r border-slate-200 px-2 py-2.5 text-center font-semibold"
                  >
                    {d.label}
                  </th>
                ))}
                <th className="sticky right-0 z-30 min-w-[100px] border-b border-l border-slate-200 bg-slate-100 px-3 py-2.5 text-right font-bold uppercase">
                  Tổng
                </th>
              </tr>
            </thead>
            <tbody>
              {groups.length === 0 ? (
                <tr>
                  <td
                    colSpan={dayRangeTotalCols + 3}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    Không có dữ liệu đơn hàng trong tháng đã chọn.
                  </td>
                </tr>
              ) : (
                groups.map((group) =>
                  group.customers.map((cust, cIdx) => (
                    <tr
                      key={`${group.floor}-${cust.customerName}`}
                      className="group border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="sticky left-0 z-10 border-r border-slate-200 bg-slate-50/95 px-3 py-2 font-bold text-slate-700 group-hover:bg-slate-100">
                        {cIdx === 0 ? group.floor.toUpperCase() : ""}
                      </td>
                      <td className="sticky left-[92px] z-10 border-r border-slate-200 bg-white px-3 py-2 font-medium text-slate-900 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)] group-hover:bg-slate-50">
                        {cust.customerName}
                      </td>
                      {days.map((d) => {
                        const cell = cust.byDay[d.iso];
                        if (!cell) {
                          return (
                            <td
                              key={d.iso}
                              className="border-r border-slate-100 px-2 py-2 text-center text-slate-300"
                            />
                          );
                        }
                        const isPaid = cell.allPaid;
                        return (
                          <td
                            key={d.iso}
                            onClick={() =>
                              setSelectedCell({
                                customerName: cust.customerName,
                                floor: group.floor,
                                dateLabel: d.label,
                                cell,
                              })
                            }
                            title={`${d.label} • ${cust.customerName}: ${formatVND(
                              cell.total
                            )} (${isPaid ? "Đã thanh toán" : "Chưa thanh toán"})`}
                            className={`cursor-pointer border-r border-slate-100 px-2 py-2 text-right font-mono transition-colors ${
                              isPaid
                                ? "bg-emerald-100/80 text-emerald-900 hover:bg-emerald-200/80"
                                : "bg-white text-slate-800 hover:bg-amber-50"
                            }`}
                          >
                            <span className="inline-flex items-center justify-end gap-1">
                              {isPaid && (
                                <Check className="size-3 shrink-0 text-emerald-700" />
                              )}
                              <span>{formatCellAmount(cell.total)}</span>
                            </span>
                          </td>
                        );
                      })}
                      <td className="sticky right-0 z-10 border-l border-slate-200 bg-slate-50 px-3 py-2 text-right font-mono font-bold text-emerald-700">
                        {formatCellAmount(cust.total)}
                      </td>
                    </tr>
                  ))
                )
              )}
            </tbody>
            {groups.length > 0 && (
              <tfoot className="sticky bottom-0 z-20 border-t-2 border-slate-300 bg-slate-100 font-bold text-slate-900">
                <tr>
                  <td className="sticky left-0 z-30 border-r border-slate-200 bg-slate-100 px-3 py-2.5" />
                  <td className="sticky left-[92px] z-30 border-r border-slate-200 bg-slate-100 px-3 py-2.5 uppercase shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]">
                    Tổng ngày
                  </td>
                  {days.map((d) => (
                    <td
                      key={d.iso}
                      className="border-r border-slate-200 px-2 py-2.5 text-right font-mono"
                    >
                      {dayTotals[d.iso] ? formatCellAmount(dayTotals[d.iso]) : ""}
                    </td>
                  ))}
                  <td className="sticky right-0 z-30 border-l border-slate-200 bg-emerald-100 px-3 py-2.5 text-right font-mono text-emerald-900">
                    {formatCellAmount(grandTotal)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Cell Detail Modal */}
      <Dialog
        open={Boolean(selectedCell)}
        onOpenChange={(open) => !open && setSelectedCell(null)}
      >
        <DialogContent onClose={() => setSelectedCell(null)}>
          <DialogHeader>
            <DialogTitle>
              Chi tiết đơn ngày {selectedCell?.dateLabel}
            </DialogTitle>
            <DialogDescription>
              {selectedCell?.customerName} — {selectedCell?.floor}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-3 space-y-2.5">
            {selectedCell?.cell?.orders?.map((ord) => (
              <div
                key={ord.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {ord.quantity}x {ord.foodName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {ord.id} • {ord.orderTime}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-700">
                    {formatVND(ord.totalPrice)}
                  </p>
                  <p
                    className={`text-xs font-medium ${
                      ord.isPaid ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    {ord.isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
