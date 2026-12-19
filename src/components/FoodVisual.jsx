import {
  Soup,
  Utensils,
  Coffee,
  Salad,
  Cookie,
  Flame,
  UtensilsCrossed,
} from "lucide-react";

const CATEGORY_THEMES = {
  "Phở Bò": {
    icon: Soup,
    bg: "from-amber-100 via-orange-50 to-rose-100",
    iconBg: "bg-primary/15 text-primary",
    accent: "text-primary",
  },
  "Phở Gà": {
    icon: Flame,
    bg: "from-yellow-100 via-amber-50 to-orange-100",
    iconBg: "bg-amber-500/15 text-amber-700",
    accent: "text-amber-700",
  },
  "Bún & Miến": {
    icon: Utensils,
    bg: "from-emerald-100 via-teal-50 to-lime-100",
    iconBg: "bg-emerald-600/15 text-emerald-700",
    accent: "text-emerald-700",
  },
  "Món Phụ": {
    icon: Salad,
    bg: "from-orange-100 via-amber-50 to-yellow-100",
    iconBg: "bg-orange-500/15 text-orange-700",
    accent: "text-orange-700",
  },
  "Đồ Uống": {
    icon: Coffee,
    bg: "from-sky-100 via-cyan-50 to-teal-100",
    iconBg: "bg-sky-600/15 text-sky-700",
    accent: "text-sky-700",
  },
  "Tráng Miệng": {
    icon: Cookie,
    bg: "from-rose-100 via-pink-50 to-amber-100",
    iconBg: "bg-rose-500/15 text-rose-700",
    accent: "text-rose-700",
  },
};

export function getCategoryTheme(category) {
  return (
    CATEGORY_THEMES[category] || {
      icon: UtensilsCrossed,
      bg: "from-stone-100 via-amber-50/60 to-orange-100/70",
      iconBg: "bg-primary/10 text-primary",
      accent: "text-primary",
    }
  );
}

export function FoodVisual({ category, className = "" }) {
  const theme = getCategoryTheme(category);
  const Icon = theme.icon;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${theme.bg} ${className}`}
    >
      <div className="absolute -right-6 -top-6 size-24 rounded-full bg-white/40 blur-xl" />
      <div className="absolute -bottom-6 -left-6 size-24 rounded-full bg-white/40 blur-xl" />
      <div
        className={`relative flex size-16 items-center justify-center rounded-2xl shadow-xs backdrop-blur-xs ${theme.iconBg}`}
      >
        <Icon className="size-8" strokeWidth={1.75} />
      </div>
    </div>
  );
}
