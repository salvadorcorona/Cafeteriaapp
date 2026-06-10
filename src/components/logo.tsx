export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const text =
    size === "lg" ? "text-3xl" : size === "sm" ? "text-lg" : "text-xl";
  const box =
    size === "lg" ? "size-12 text-2xl" : size === "sm" ? "size-8 text-base" : "size-10 text-lg";
  return (
    <div className="flex items-center gap-2.5 select-none">
      <span
        className={`${box} grid place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-sm`}
      >
        🍎
      </span>
      <span className={`${text} font-bold tracking-tight`}>
        Cafeteri<span className="text-brand-600">app</span>
      </span>
    </div>
  );
}
