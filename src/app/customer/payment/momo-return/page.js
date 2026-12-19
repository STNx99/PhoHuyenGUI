"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { Button } from "@/components/ui/button";
import { verifyMoMoPaymentApi } from "@/lib/api";
import { useSaas } from "@/lib/saas-store";

function MoMoReturnContent() {
  const searchParams = useSearchParams();
  const { refreshAll } = useSaas();

  const [status, setStatus] = useState("verifying"); // "verifying" | "success" | "failed"
  const [message, setMessage] = useState("Đang xác nhận giao dịch MoMo...");

  useEffect(() => {
    const orderId = searchParams.get("orderId") || "";
    const resultCode = Number(searchParams.get("resultCode") ?? -1);
    const extraData = searchParams.get("extraData") || "";

    verifyMoMoPaymentApi({
      partnerCode: searchParams.get("partnerCode") || "",
      orderId,
      requestId: searchParams.get("requestId") || "",
      amount: Number(searchParams.get("amount") || 0),
      orderInfo: searchParams.get("orderInfo") || "",
      orderType: searchParams.get("orderType") || "",
      transId: Number(searchParams.get("transId") || 0),
      resultCode,
      message: searchParams.get("message") || "",
      payType: searchParams.get("payType") || "",
      responseTime: Number(searchParams.get("responseTime") || 0),
      extraData,
      signature: searchParams.get("signature") || "",
    })
      .then(async (res) => {
        await refreshAll();
        if (res?.success) {
          setStatus("success");
          setMessage(
            res.message ||
              "Thanh toán MoMo thành công! Đơn hàng đã chuyển sang trạng thái Đang chuẩn bị."
          );
        } else {
          setStatus("failed");
          setMessage(
            res?.message || "Thanh toán MoMo chưa hoàn tất hoặc đã bị hủy."
          );
        }
      })
      .catch((err) => {
        setStatus("failed");
        setMessage(err?.message || "Không thể xác minh giao dịch MoMo.");
      });
  }, [searchParams, refreshAll]);

  return (
    <DashboardLayout
      role="customer"
      title="Kết quả thanh toán MoMo"
      subtitle="Cập nhật trạng thái đơn hàng sau khi thanh toán"
    >
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs space-y-4">
        {status === "verifying" && (
          <>
            <Loader2 className="mx-auto size-12 animate-spin text-[#a50064]" />
            <h2 className="text-lg font-bold text-slate-900">
              Đang xác nhận thanh toán...
            </h2>
            <p className="text-sm text-slate-500">{message}</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Thanh toán MoMo thành công!
            </h2>
            <p className="text-sm text-slate-600">{message}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href="/customer/orders">
                <Button className="bg-emerald-600 text-white hover:bg-emerald-700">
                  Xem đơn hàng đang làm
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline">Về trang chủ</Button>
              </Link>
            </div>
          </>
        )}

        {status === "failed" && (
          <>
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <XCircle className="size-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Thanh toán chưa thành công
            </h2>
            <p className="text-sm text-slate-600">{message}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href="/customer/orders">
                <Button variant="outline">Xem đơn hàng của tôi</Button>
              </Link>
              <Link href="/customer/order">
                <Button className="bg-[#a50064] text-white hover:bg-[#870052]">
                  Đặt lại món
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function MoMoReturnPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500">
          Đang xử lý kết quả MoMo...
        </div>
      }
    >
      <MoMoReturnContent />
    </Suspense>
  );
}
