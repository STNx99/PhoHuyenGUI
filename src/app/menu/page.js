"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, Soup, UtensilsCrossed } from "lucide-react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FoodVisual } from "@/components/FoodVisual";
import { useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export default function ExploreMenuPage() {
  const { foods, foodsLoading } = useSaas();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(
    () => Array.from(new Set(foods.map((f) => f.category).filter(Boolean))),
    [foods]
  );

  const filteredFoods = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return foods.filter((f) => {
      const matchCat =
        selectedCategory === "all" || f.category === selectedCategory;
      const matchSearch =
        !term ||
        f.name.toLowerCase().includes(term) ||
        (f.description && f.description.toLowerCase().includes(term)) ||
        f.category.toLowerCase().includes(term);
      return matchCat && matchSearch;
    });
  }, [foods, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <Soup className="size-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">
                Thực đơn Phở Huyền
              </span>
              <p className="text-xs text-muted-foreground">
                Toàn bộ món ăn có trong quán
              </p>
            </div>
          </div>

          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="size-4" />
              Quay lại trang chính
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Tìm món ăn trong thực đơn..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              Tất cả ({foods.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-secondary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {foodsLoading && foods.length === 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-xl border border-border bg-card/60"
              />
            ))}
          </div>
        ) : filteredFoods.length === 0 ? (
          <Card className="py-12 text-center">
            <div className="flex flex-col items-center space-y-2">
              <UtensilsCrossed className="size-8 text-muted-foreground" />
              <p className="text-base font-semibold">
                Không tìm thấy món ăn phù hợp
              </p>
            </div>
          </Card>
        ) : (
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFoods.map((food) => (
              <Card
                key={food.id}
                className="flex flex-col overflow-hidden transition-shadow hover:shadow-md"
              >
                <div className="relative h-40 w-full overflow-hidden">
                  {food.imageUrl ? (
                    <img
                      src={food.imageUrl}
                      alt={food.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FoodVisual
                      category={food.category}
                      className="h-full w-full"
                    />
                  )}
                  <Badge
                    variant="secondary"
                    className="absolute left-3 top-3 bg-card/90 backdrop-blur-xs"
                  >
                    {food.category}
                  </Badge>
                </div>

                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="line-clamp-1">{food.name}</CardTitle>
                    <span className="shrink-0 text-base font-bold text-primary">
                      {formatVND(food.price)}
                    </span>
                  </div>
                  <CardDescription className="line-clamp-3">
                    {food.description || "Món ăn đặc trưng tại Phở Huyền."}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
