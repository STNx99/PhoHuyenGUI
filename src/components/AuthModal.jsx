"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/saas/ToastProvider";
import { useSaas } from "@/lib/saas-store";

const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();

export function AuthModal() {
  const { toast } = useToast();
  const {
    authModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    login,
    register,
    loginWithGoogle,
  } = useSaas();

  const [identifier, setIdentifier] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (!authModalOpen) return;
    setError("");
    setSubmitting(false);
  }, [authModalOpen, authModalMode]);

  useEffect(() => {
    if (!authModalOpen || !GOOGLE_CLIENT_ID || !googleBtnRef.current) return;

    let cancelled = false;
    const renderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response?.credential) return;
          setError("");
          setSubmitting(true);
          try {
            const user = await loginWithGoogle(response.credential);
            toast({
              type: "success",
              title: "Đăng nhập Google thành công",
              description: `Chào mừng ${user.displayName}!`,
            });
            closeAuthModal();
          } catch (err) {
            setError(err?.message || "Đăng nhập Google thất bại.");
          } finally {
            setSubmitting(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 360,
        text: authModalMode === "register" ? "signup_with" : "signin_with",
        locale: "vi",
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://accounts.google.com/gsi/client"]'
      );
      if (existingScript) {
        existingScript.addEventListener("load", renderGoogleButton);
      } else {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = renderGoogleButton;
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [authModalOpen, authModalMode, loginWithGoogle, closeAuthModal, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (authModalMode === "register") {
      if (!fullName.trim()) {
        setError("Vui lòng nhập họ tên.");
        return;
      }
      if (!email.trim()) {
        setError("Vui lòng nhập email.");
        return;
      }
      if (password.length < 6) {
        setError("Mật khẩu phải có ít nhất 6 ký tự.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Mật khẩu xác nhận không khớp.");
        return;
      }
    } else {
      if (!identifier.trim() || !password) {
        setError("Vui lòng nhập tài khoản và mật khẩu.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (authModalMode === "register") {
        const user = await register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        });
        toast({
          type: "success",
          title: "Đăng ký thành công",
          description: `Chào mừng ${user.displayName} đến với Phở Huyền!`,
        });
      } else {
        const user = await login({
          identifier: identifier.trim(),
          password,
        });
        toast({
          type: "success",
          title: "Đăng nhập thành công",
          description: `Xin chào ${user.displayName} (${user.role})`,
        });
      }
      setPassword("");
      setConfirmPassword("");
      closeAuthModal();
    } catch (err) {
      setError(err?.message || "Xác thực thất bại. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={authModalOpen} onOpenChange={(open) => !open && closeAuthModal()}>
      <DialogContent onClose={closeAuthModal} className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {authModalMode === "register" ? (
              <>
                <UserPlus className="size-5 text-emerald-600" />
                Đăng ký tài khoản Phở Huyền
              </>
            ) : (
              <>
                <LogIn className="size-5 text-emerald-600" />
                Đăng nhập Phở Huyền
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {authModalMode === "register"
              ? "Tạo tài khoản mới để đặt cơm trưa và tích lũy voucher."
              : "Đăng nhập bằng email, tên đăng nhập hoặc tài khoản Google."}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => openAuthModal("login")}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              authModalMode === "login"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => openAuthModal("register")}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              authModalMode === "register"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Đăng ký
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {authModalMode === "register" ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="auth-fullname">Họ và tên</Label>
                <Input
                  id="auth-fullname"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="auth-email">Email</Label>
                <Input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nhanvien@company.vn"
                  required
                />
              </div>
            </>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="auth-identifier">Email hoặc Tên đăng nhập</Label>
              <Input
                id="auth-identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="email@company.vn hoặc admin"
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="auth-password">Mật khẩu</Label>
            <Input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
            />
          </div>

          {authModalMode === "register" && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-confirm">Xác nhận mật khẩu</Label>
              <Input
                id="auth-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••"
                required
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {authModalMode === "register" ? "Tạo tài khoản" : "Đăng nhập"}
          </Button>
        </form>

        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-400">Hoặc</span>
          </div>
        </div>

        {GOOGLE_CLIENT_ID ? (
          <div ref={googleBtnRef} className="flex justify-center" />
        ) : (
          <Button
            type="button"
            variant="outline"
            className="w-full text-xs text-slate-600"
            onClick={() =>
              setError(
                "Chưa cấu hình NEXT_PUBLIC_GOOGLE_CLIENT_ID trong .env.local để bật Google Sign-In."
              )
            }
          >
            <svg className="size-4 mr-1.5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Tiếp tục với Google
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
