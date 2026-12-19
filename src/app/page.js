"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  Check,
  Clock,
  ExternalLink,
  Flame,
  MapPin,
  Navigation,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Soup,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FoodVisual } from "@/components/FoodVisual";
import { CartDrawer } from "@/components/CartDrawer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { StreakVoucherModal } from "@/components/StreakVoucherModal";
import { UserMenu } from "@/components/UserMenu";
import { formatVND } from "@/lib/api";
import { calculateWeekdayStreak, useSaas } from "@/lib/saas-store";

const RESTAURANT_MAPS_URL = "https://maps.app.goo.gl/TrUFF73qpuDiS3q66";
const RESTAURANT_EMBED_URL =
  "https://maps.google.com/maps?q=10.8027635,106.7192986&z=17&output=embed";

const FAQ_ITEMS = [
  {
    q: "Mấy giờ quán chốt đơn cơm trưa mỗi ngày?",
    a: "Bếp tổng hợp đơn và chốt đơn cơm trưa lúc 10:45 sáng từ Thứ 2 đến Thứ 6 để kịp chuẩn bị và giao nóng trước giờ nghỉ trưa.",
  },
  {
    q: "Quán có mở cửa Thứ 7 và Chủ nhật không?",
    a: "Phở Huyền phục vụ từ Thứ 2 đến Thứ 6 (06:30 – 22:00) và nghỉ Thứ 7, Chủ nhật hằng tuần.",
  },
  {
    q: "Làm sao để tích lũy đủ 10 ngày nhận Voucher?",
    a: "Mỗi ngày Thứ 2 – Thứ 6 bạn đặt cơm và hoàn tất thanh toán thành công sẽ được tính 1 tích. Đủ 10 tích liên tiếp có thể đổi ngay Voucher giảm giá hoặc nước uống trong mục Tích lũy.",
  },
  {
    q: "Tôi có thể ghi chú ít cơm, nhiều rau hoặc không lấy canh không?",
    a: "Có. Trong trang Đặt cơm, bạn có thể chọn nhanh các ghi chú có sẵn như Ít cơm, Không cơm, Nhiều rau, Không lấy canh, Cắt sẵn hoặc tự nhập yêu cầu riêng cho bếp.",
  },
  {
    q: "Địa chỉ quán Phở Huyền ở đâu nếu muốn ghé ăn trực tiếp?",
    a: "Quán tọa lạc tại 1/19 Võ Oanh, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh. Bạn có thể bấm Chỉ đường trên Google Maps ngay bên dưới.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const {
    today,
    foods,
    foodsLoading,
    refreshFoods,
    dailyMenus,
    orders,
    locations,
    currentUser,
    userRole,
    redeemedVouchers,
    settings,
  } = useSaas();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [openFaq, setOpenFaq] = useState(0);

  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [streakOpen, setStreakOpen] = useState(false);

  // Dispatch after login: Customer stays on /, Seller -> /seller, Admin -> /admin
  useEffect(() => {
    if (!currentUser.isSignedIn) return;
    if (userRole === "seller") {
      router.replace("/seller");
    } else if (userRole === "admin") {
      router.replace("/admin");
    }
  }, [currentUser.isSignedIn, userRole, router]);

  const todayMenu = dailyMenus[today];
  const displayFoods = useMemo(() => {
    if (todayMenu?.itemIds?.length > 0) {
      const list = foods.filter((f) => todayMenu.itemIds.includes(f.id));
      if (list.length > 0) return list;
    }
    return foods;
  }, [foods, todayMenu]);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(displayFoods.map((f) => f.category).filter(Boolean))
      ),
    [displayFoods]
  );

  const filteredFoods = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const list = displayFoods.filter((food) => {
      const matchCategory =
        selectedCategory === "all" || food.category === selectedCategory;
      const matchSearch =
        !term ||
        food.name.toLowerCase().includes(term) ||
        (food.description && food.description.toLowerCase().includes(term)) ||
        food.category.toLowerCase().includes(term);
      return matchCategory && matchSearch;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return [...list].sort((a, b) => Number(b.id) - Number(a.id));
  }, [displayFoods, selectedCategory, searchQuery, sortBy]);

  const totalRedeemedTicks = useMemo(
    () => redeemedVouchers.reduce((s, r) => s + (r.ticksUsed || 10), 0),
    [redeemedVouchers]
  );

  const streakInfo = useMemo(
    () => calculateWeekdayStreak(orders, currentUser.name, totalRedeemedTicks),
    [orders, currentUser.name, totalRedeemedTicks]
  );

  const handleAddToCart = (food) => {
    if (food.isAvailable === false) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.food.id === food.id);
      if (existing) {
        return prev.map((item) =>
          item.food.id === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { food, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (foodId, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.food.id !== foodId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.food.id === foodId ? { ...item, quantity: nextQty } : item
      )
    );
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const heroDishes = displayFoods.slice(0, 3);
  const activeLocations = locations.filter((l) => !l.hidden && l.enabled);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF7EA] text-[#3A2418]">
      {/* Floating Centered Pill Navbar (crowd.vn style) */}
      <div className="sticky top-3 z-40 mx-auto w-full max-w-6xl px-3 sm:px-6">
        <header className="flex items-center justify-between gap-3 rounded-full border border-white/15 bg-[#331B0B]/88 px-3.5 py-2 text-white shadow-xl backdrop-blur-md sm:px-5">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#D95F28] text-white shadow-xs">
              <Soup className="size-4" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-white">
              {settings?.brandName || "Phở Huyền"}
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-xs font-medium text-white/85 lg:flex">
            <a href="#quy-trinh" className="hover:text-[#F5D076] transition-colors">
              Quy trình
            </a>
            <a href="#thuc-don" className="hover:text-[#F5D076] transition-colors">
              Thực đơn
            </a>
            <a href="#cam-ket" className="hover:text-[#F5D076] transition-colors">
              Cam kết
            </a>
            <a href="#dia-chi" className="hover:text-[#F5D076] transition-colors">
              Địa chỉ
            </a>
            <a href="#faq" className="hover:text-[#F5D076] transition-colors">
              Hỏi đáp
            </a>
            <Link href="/customer" className="hover:text-[#F5D076] transition-colors">
              Trang cá nhân
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStreakOpen(true)}
              className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#F5D076] hover:bg-white/20 sm:inline-flex cursor-pointer"
            >
              <Flame className="size-3.5" />
              <span>{streakInfo.availableTicks}/10</span>
            </button>

            <UserMenu
              signInVariant="ghost"
              signUpVariant="secondary"
              signInClassName="rounded-full text-white hover:bg-white/15 hover:text-white"
            />

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#C84B1E] shadow-xs transition-transform hover:scale-[1.02] cursor-pointer"
            >
              <ShoppingBag className="size-3.5" />
              <span className="hidden sm:inline">Giỏ hàng</span>
              {cartCount > 0 && (
                <span className="flex size-4 items-center justify-center rounded-full bg-[#C84B1E] text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </header>
      </div>

      <main className="flex-1 -mt-14">
        {/* 1. HERO — Burnt-Orange Gradient + Asymmetric Split + Tilted Collage */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#B83B14] via-[#D45522] to-[#E58A3C] pt-28 pb-16 text-white sm:pt-32 sm:pb-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            {/* Left Column */}
            <ScrollReveal variant="up" duration={700} className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-medium text-white/95 backdrop-blur-xs">
                <MapPin className="size-3.5 text-[#F5D076]" />
                <span>Cơm • Bún • Phở Ngon · 1/19 Võ Oanh, Bình Thạnh</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight leading-[1.08] sm:text-5xl lg:text-[54px]">
                Bữa trưa ngon hơn,{" "}
                <span className="text-[#F5D076]">chuẩn vị nhà nấu,</span>{" "}
                nhờ đặt trước.
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
                Nước dùng xương ống hầm 12 giờ cùng thực đơn cơm trưa đổi món
                mỗi ngày. Đặt trước {settings?.cutoffTime || "10:45"} để bếp
                chuẩn bị vừa đủ, nóng hổi và giao tận nơi khu vực Bình Thạnh.
              </p>

              {/* CTA Row */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#thuc-don"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#C84B1E] shadow-md transition-transform hover:scale-[1.02]"
                >
                  <UtensilsCrossed className="size-4" />
                  Đặt món hôm nay
                </a>
                <a
                  href={RESTAURANT_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20"
                >
                  <Navigation className="size-4 text-[#F5D076]" />
                  Chỉ đường tới quán
                </a>
              </div>

              {/* 2x2 Frosted-Orange Glass KPI Grid */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-2xl border border-white/20 bg-white/12 p-4 backdrop-blur-xs">
                  <p className="text-2xl font-extrabold text-[#F5D076]">12 giờ</p>
                  <p className="mt-0.5 text-xs text-white/85">
                    Ninh xương nước dùng thanh ngọt
                  </p>
                </div>
                <div className="rounded-2xl border border-white/20 bg-white/12 p-4 backdrop-blur-xs">
                  <p className="text-2xl font-extrabold text-[#F5D076]">
                    {displayFoods.length > 0 ? `${displayFoods.length}+` : "Mỗi ngày"}
                  </p>
                  <p className="mt-0.5 text-xs text-white/85">
                    Món phở, bún, cơm đổi mới liên tục
                  </p>
                </div>
                <div className="rounded-2xl border border-white/20 bg-white/12 p-4 backdrop-blur-xs">
                  <p className="text-2xl font-extrabold text-[#F5D076]">
                    {settings?.cutoffTime || "10:45"}
                  </p>
                  <p className="mt-0.5 text-xs text-white/85">
                    Chốt đơn cơm trưa Thứ 2 – Thứ 6
                  </p>
                </div>
                <div className="rounded-2xl border border-white/20 bg-white/12 p-4 backdrop-blur-xs">
                  <p className="text-2xl font-extrabold text-[#F5D076]">
                    10 tích
                  </p>
                  <p className="mt-0.5 text-xs text-white/85">
                    Đặt liên tiếp nhận ngay Voucher
                  </p>
                </div>
              </div>
            </ScrollReveal>

            {/* Right Column — Tilted Dish Collage + Floating Espresso Caption */}
            <ScrollReveal variant="pop" delay={140} duration={750} className="relative lg:col-span-6">
              <div className="relative mx-auto max-w-md py-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="-rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                    <div className="aspect-square w-full overflow-hidden">
                      {heroDishes[0]?.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={heroDishes[0].imageUrl}
                          alt={heroDishes[0].name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FoodVisual
                          category={heroDishes[0]?.category || "Phở Bò"}
                          className="h-full w-full"
                        />
                      )}
                    </div>
                    <div className="px-3 py-2 text-xs font-bold text-[#3A2418] truncate">
                      {heroDishes[0]?.name || "Phở Bò Tái Lăn"}
                    </div>
                  </div>

                  <div className="mt-8 rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                    <div className="aspect-square w-full overflow-hidden">
                      {heroDishes[1]?.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={heroDishes[1].imageUrl}
                          alt={heroDishes[1].name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FoodVisual
                          category={heroDishes[1]?.category || "Cơm Trưa"}
                          className="h-full w-full"
                        />
                      )}
                    </div>
                    <div className="px-3 py-2 text-xs font-bold text-[#3A2418] truncate">
                      {heroDishes[1]?.name || "Cơm Trưa Văn Phòng"}
                    </div>
                  </div>
                </div>

                {/* Floating Dark Espresso Caption Card */}
                <div className="relative z-10 -mt-6 ml-2 max-w-xs rounded-2xl border border-white/15 bg-[#331B0B]/92 p-4 text-white shadow-2xl backdrop-blur-md">
                  <p className="text-xs font-bold text-[#F5D076]">
                    Đặt một lần, giao đúng tầng
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-white/85">
                    Cơm trưa, phở bò, bún nóng hổi — nấu mới mỗi sáng tại 1/19
                    Võ Oanh, Bình Thạnh.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* 2. HOW IT WORKS — Warm Cream (#FFF7EA) */}
        <section id="quy-trinh" className="bg-[#FFF7EA] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <ScrollReveal variant="up">
              <div className="text-center space-y-3">
                <span className="inline-block rounded-full bg-[#FDE4BD] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#B83B14]">
                  Quy trình
                </span>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#3A2418] sm:text-4xl">
                  Bốn bước, từ đặt trước đến khi thưởng thức
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "1",
                  title: "Chọn món hôm nay",
                  desc: "Xem thực đơn mới được bếp cập nhật mỗi sáng và chọn món hợp khẩu vị.",
                },
                {
                  step: "2",
                  title: "Ghi chú & đặt trước",
                  desc: `Chọn thêm topping, ghi chú ít cơm/nhiều rau và chốt đơn trước ${settings?.cutoffTime || "10:45"}.`,
                },
                {
                  step: "3",
                  title: "Bếp nấu vừa đủ",
                  desc: "Món ăn được nấu nóng theo đúng số lượng đặt, đóng gói sạch sẽ từng phần.",
                },
                {
                  step: "4",
                  title: "Giao tận tầng / tại quán",
                  desc: "Nhận phần ăn ngay tại sảnh/tầng văn phòng hoặc ghé trực tiếp 1/19 Võ Oanh.",
                },
              ].map((item, idx) => (
                <ScrollReveal key={item.step} variant="pop" delay={idx * 90}>
                  <div className="h-full rounded-2xl border border-[#F0DFC8] bg-white p-6 shadow-2xs transition-transform hover:-translate-y-1">
                    <span className="flex size-9 items-center justify-center rounded-full bg-[#C84B1E] text-sm font-extrabold text-white">
                      {item.step}
                    </span>
                    <h3 className="mt-4 text-base font-bold text-[#3A2418]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#6B5748]">
                      {item.desc}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 3. TODAY'S MENU — Burnt-Orange Section (#C84B1E) */}
        <section
          id="thuc-don"
          className="bg-gradient-to-b from-[#C84B1E] to-[#B83B14] py-16 text-white sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="space-y-2">
                <span className="inline-block rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#F5D076]">
                  Thực đơn hôm nay
                </span>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Món ngon tại bếp Phở Huyền
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/70" />
                  <Input
                    placeholder="Tìm phở, cơm, bún..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="rounded-full border-white/25 bg-white/15 pl-9 text-white placeholder:text-white/70"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 rounded-full border border-white/25 bg-white/15 px-3.5 text-xs font-semibold text-white outline-none"
                  aria-label="Sắp xếp món ăn"
                >
                  <option value="newest" className="text-[#3A2418]">
                    Mới cập nhật
                  </option>
                  <option value="price-asc" className="text-[#3A2418]">
                    Giá: Thấp đến cao
                  </option>
                  <option value="price-desc" className="text-[#3A2418]">
                    Giá: Cao đến thấp
                  </option>
                </select>

                <button
                  type="button"
                  onClick={refreshFoods}
                  className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                  title="Làm mới thực đơn"
                >
                  <RefreshCw
                    className={`size-4 ${foodsLoading ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-white text-[#C84B1E]"
                    : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                Tất cả ({displayFoods.length})
              </button>
              {categories.map((cat) => {
                const count = displayFoods.filter(
                  (f) => f.category === cat
                ).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-white text-[#C84B1E]"
                        : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            {/* Menu Grid */}
            {foodsLoading && displayFoods.length === 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-80 animate-pulse rounded-2xl bg-white/15"
                  />
                ))}
              </div>
            ) : filteredFoods.length === 0 ? (
              <div className="rounded-2xl border border-white/20 bg-white/10 p-12 text-center backdrop-blur-xs">
                <UtensilsCrossed className="mx-auto size-8 text-[#F5D076]" />
                <h3 className="mt-3 text-lg font-bold">
                  Chưa có món ăn nào phù hợp
                </h3>
                <p className="mt-1 text-sm text-white/80">
                  Admin có thể thêm món mới hoặc cập nhật thực đơn hôm nay trong
                  trang quản trị.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredFoods.map((food, idx) => {
                  const isAvailable = food.isAvailable !== false;
                  return (
                    <ScrollReveal
                      key={food.id}
                      variant="pop"
                      delay={(idx % 3) * 90}
                    >
                      <div
                        className={`flex h-full flex-col overflow-hidden rounded-2xl bg-white text-[#3A2418] shadow-lg transition-transform ${
                          isAvailable ? "hover:-translate-y-1" : "opacity-70"
                        }`}
                      >
                      <div className="relative h-48 w-full overflow-hidden bg-[#FDE4BD]">
                        {food.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={food.imageUrl}
                            alt={food.name}
                            className={`h-full w-full object-cover ${
                              !isAvailable ? "grayscale" : ""
                            }`}
                          />
                        ) : (
                          <FoodVisual
                            category={food.category}
                            className="h-full w-full"
                          />
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-[#331B0B]/85 px-3 py-1 text-[11px] font-semibold text-[#F5D076] backdrop-blur-xs">
                          {food.category}
                        </span>
                        {!isAvailable && (
                          <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white">
                            ĐÃ HẾT
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-bold text-[#3A2418] line-clamp-1">
                          {food.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#6B5748] line-clamp-2 min-h-[2.25rem]">
                          {food.description ||
                            "Món ngon nấu mới mỗi sáng tại bếp Phở Huyền."}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-[#F2E4D1] pt-4">
                          <div>
                            <p className="text-[11px] text-[#8C7564]">Giá phần</p>
                            <p className="text-lg font-extrabold text-[#C84B1E]">
                              {formatVND(food.price)}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            disabled={!isAvailable}
                            onClick={() => handleAddToCart(food)}
                            className="rounded-full bg-[#C84B1E] px-4 text-white hover:bg-[#A63A14]"
                          >
                            {isAvailable ? (
                              <>
                                <Plus className="size-4" />
                                Đặt món
                              </>
                            ) : (
                              <>
                                <Ban className="size-3.5" />
                                Đã hết
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 4. TRUST & COMMITMENT — Warm Apricot (#FDE4BD) + Dark Espresso Bar */}
        <section id="cam-ket" className="bg-[#FDE4BD] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <ScrollReveal variant="up">
              <div className="text-center space-y-3">
                <span className="inline-block rounded-full bg-white/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#B83B14]">
                  Cam kết
                </span>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#3A2418] sm:text-4xl">
                  Minh bạch từ nồi nước dùng đến phần cơm trưa
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Nước dùng ninh 12 giờ",
                  desc: "Xương ống hầm kỹ cùng hoa hồi, quế chi, gừng nướng — không phụ gia tạo ngọt.",
                },
                {
                  title: "Nguyên liệu tươi mỗi sáng",
                  desc: "Thịt bò, gà ta, rau sống được nhập mới hằng ngày trước 06:00 sáng.",
                },
                {
                  title: "Tùy chỉnh theo khẩu vị",
                  desc: "Dặn dò ít cơm, không cơm, nhiều rau hay cắt sẵn đều được bếp ghi chú rõ.",
                },
                {
                  title: "Tích lũy 10 ngày tặng quà",
                  desc: "Đặt và thanh toán 10 ngày Thứ 2–Thứ 6 liên tiếp để đổi Voucher ưu đãi.",
                },
              ].map((card, idx) => (
                <ScrollReveal key={card.title} variant="pop" delay={idx * 80}>
                  <div className="h-full rounded-2xl bg-white p-5 shadow-2xs transition-transform hover:-translate-y-1">
                    <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#C84B1E] text-white">
                      <Check className="size-4" />
                    </span>
                    <h3 className="mt-3 text-sm font-bold text-[#3A2418]">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6B5748]">
                      {card.desc}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>

            {/* Dark Espresso-Taupe Trust Bar */}
            <ScrollReveal variant="up" delay={120}>
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#695340] px-6 py-5 text-white sm:flex-row sm:items-center">
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-bold text-[#F5D076]">
                    Phở Huyền — Cơm Bún Phở Ngon Bình Thạnh
                  </p>
                  <p className="text-white/90">
                    1/19 Võ Oanh, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh •
                    Thứ 2 – Thứ 6 (06:30 – 22:00)
                  </p>
                </div>
                <a
                  href={RESTAURANT_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full bg-[#FFF7EA] px-4 py-2 text-xs font-bold text-[#3A2418] hover:bg-white"
                >
                  Xem trên Google Maps
                </a>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* 5. LOCATION & DELIVERY ZONES — Warm Cream (#FFF7EA) */}
        <section id="dia-chi" className="bg-[#FFF7EA] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <ScrollReveal variant="left" className="space-y-5 lg:col-span-5">
                <span className="inline-block rounded-full bg-[#FDE4BD] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#B83B14]">
                  Địa chỉ &amp; Khu vực giao
                </span>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#3A2418]">
                  Ghé quán tại Bình Thạnh hoặc nhận cơm tận tầng
                </h2>
                <div className="space-y-2.5 text-sm text-[#5C4433]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-[#C84B1E]" />
                    <span>
                      <strong>1/19 Võ Oanh, Phường 25, Bình Thạnh, TP.HCM</strong>
                    </span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 size-4 shrink-0 text-[#C84B1E]" />
                    <span>
                      Thứ 2 – Thứ 6 (06:30 – 22:00) • Chốt đơn cơm trưa{" "}
                      {settings?.cutoffTime || "10:45"}
                    </span>
                  </p>
                </div>

                {activeLocations.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#8C7564]">
                      Điểm giao cơm văn phòng đang mở
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeLocations.map((loc) => (
                        <span
                          key={loc.id}
                          className="rounded-full border border-[#E8D5BC] bg-white px-3.5 py-1 text-xs font-semibold text-[#3A2418]"
                        >
                          {loc.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={RESTAURANT_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#C84B1E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#A63A14]"
                  >
                    <Navigation className="size-3.5" />
                    Chỉ đường Google Maps
                    <ExternalLink className="size-3" />
                  </a>
                  <Link
                    href="/customer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#D8C1A5] bg-white px-5 py-2.5 text-xs font-bold text-[#3A2418] hover:bg-[#FDE4BD]/40"
                  >
                    Trang cá nhân của tôi
                  </Link>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="right" delay={120} className="lg:col-span-7">
                <div className="overflow-hidden rounded-2xl border border-[#E8D5BC] bg-white shadow-sm">
                  <iframe
                    title="Bản đồ Phở Huyền - 1/19 Võ Oanh, Bình Thạnh"
                    src={RESTAURANT_EMBED_URL}
                    className="h-[340px] w-full border-0 sm:h-[380px]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* 6. FAQ — Warm Apricot (#FDE4BD) */}
        <section id="faq" className="bg-[#FDE4BD] py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
            <ScrollReveal variant="up">
              <div className="text-center space-y-2">
                <span className="inline-block rounded-full bg-white/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#B83B14]">
                  Câu hỏi thường gặp
                </span>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#3A2418]">
                  Giải đáp nhanh
                </h2>
              </div>
            </ScrollReveal>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <ScrollReveal key={item.q} variant="up" delay={idx * 60}>
                    <div className="overflow-hidden rounded-2xl bg-white shadow-2xs">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                      >
                        <span className="text-sm font-bold text-[#3A2418]">
                          {item.q}
                        </span>
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-full bg-[#FDE4BD] text-[#C84B1E] transition-transform ${
                            isOpen ? "rotate-45" : ""
                          }`}
                        >
                          <Plus className="size-4" />
                        </span>
                      </button>
                      {isOpen && (
                        <div className="border-t border-[#F5E8D5] px-5 py-3.5 text-xs leading-relaxed text-[#6B5748]">
                          {item.a}
                        </div>
                      )}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Deep Roasted Espresso Footer (#331B0B) */}
      <footer className="bg-[#331B0B] py-12 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-[#D95F28] text-white">
                  <Soup className="size-4" />
                </span>
                <span className="text-lg font-extrabold tracking-tight">
                  Phở Huyền
                </span>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-white/75">
                Cơm, bún, phở ngon Bình Thạnh — nước dùng ninh xương 12 giờ và
                thực đơn cơm trưa đổi mới mỗi ngày.
              </p>
              <p className="text-xs text-[#F5D076]">
                1/19 Võ Oanh, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh
              </p>
            </div>

            <div className="space-y-2.5 md:col-span-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#F5D076]">
                Khám phá
              </p>
              <ul className="space-y-1.5 text-xs text-white/80">
                <li>
                  <a href="#thuc-don" className="hover:text-white">
                    Thực đơn hôm nay
                  </a>
                </li>
                <li>
                  <a href="#quy-trinh" className="hover:text-white">
                    Quy trình đặt món
                  </a>
                </li>
                <li>
                  <a href="#cam-ket" className="hover:text-white">
                    Cam kết chất lượng
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 md:col-span-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#F5D076]">
                Khách hàng
              </p>
              <ul className="space-y-1.5 text-xs text-white/80">
                <li>
                  <Link href="/customer" className="hover:text-white">
                    Trang cá nhân
                  </Link>
                </li>
                <li>
                  <Link href="/customer/orders" className="hover:text-white">
                    Đơn hàng của tôi
                  </Link>
                </li>
                <li>
                  <Link href="/customer/profile" className="hover:text-white">
                    Thông tin nhận cơm
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 md:col-span-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#F5D076]">
                Liên hệ &amp; Bản đồ
              </p>
              <ul className="space-y-1.5 text-xs text-white/80">
                <li>Thứ 2 – Thứ 6: 06:30 – 22:00</li>
                <li>
                  <a
                    href={RESTAURANT_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-[#F5D076]"
                  >
                    Chỉ đường trên Google Maps
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
            <p>
              © {today ? today.slice(0, 4) : "2026"} Phở Huyền — Bình Thạnh,
              TP.HCM
            </p>
            <p>Hương vị truyền thống • Phục vụ tận tâm</p>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={(id) =>
          setCartItems((prev) => prev.filter((item) => item.food.id !== id))
        }
        onClearCart={() => setCartItems([])}
      />

      <StreakVoucherModal open={streakOpen} onOpenChange={setStreakOpen} />
    </div>
  );
}
