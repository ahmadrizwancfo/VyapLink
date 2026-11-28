export function FssaiBadge({ isVeg }: { isVeg: boolean }) {
  if (isVeg) {
    return (
      <span
        className="inline-flex items-center justify-center w-3.5 h-3.5 border-[1.5px] border-[#15803D] rounded-[2.5px] bg-white p-[1.5px] shrink-0"
        title="Pure Vegetarian (FSSAI)"
        aria-label="Vegetarian"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center justify-center w-3.5 h-3.5 border-[1.5px] border-[#B91C1C] rounded-[2.5px] bg-white p-[1.5px] shrink-0"
      title="Non-Vegetarian (FSSAI)"
      aria-label="Non-Vegetarian"
    >
      <span className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[6px] border-b-[#B91C1C]" />
    </span>
  );
}
