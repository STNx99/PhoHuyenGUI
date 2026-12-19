import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/saas/ToastProvider";
import { SaasProvider } from "@/lib/saas-store";
import { AuthModal } from "@/components/AuthModal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Phở Huyền — Tinh Hoa Ẩm Thực Việt",
  description:
    "Khám phá thực đơn phở truyền thống, bún, món phụ và đồ uống tại Phở Huyền. Kết nối trực tiếp với hệ thống quản lý món ăn .NET.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ToastProvider>
          <SaasProvider>
            {children}
            <AuthModal />
          </SaasProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
