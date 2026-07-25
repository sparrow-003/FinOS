import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

type DateRangeOption = "7d" | "30d" | "90d" | "all";

type FilterBarProps = {
  dateRange: DateRangeOption;
  onDateRangeChange: (range: DateRangeOption) => void;
  search: string;
  onSearchChange: (search: string) => void;
  placeholder?: string;
};

export function FilterBar({
  dateRange,
  onDateRangeChange,
  search,
  onSearchChange,
  placeholder = "Filter...",
}: FilterBarProps) {
  return (
    <div className="flex items-center gap-2 pb-4 border-b border-border">
      <div className="flex items-center gap-1 text-xs">
        {(["7d", "30d", "90d", "all"] as const).map((r) => (
          <button
            key={r}
            onClick={() => onDateRangeChange(r)}
            className={cn(
              "px-2.5 py-1 rounded-lg font-semibold border transition-all",
              dateRange === r
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted border-border hover:border-primary/40",
            )}
          >
            {r === "all" ? "ALL" : r}
          </button>
        ))}
      </div>
      <div className="relative flex-1 max-w-[180px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
        <input
          type="text"
          placeholder={placeholder}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-7 pr-6 h-8 rounded-lg border border-border bg-muted/50 text-xs outline-none focus:border-primary transition-colors"
        />
        {search && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
    </div>
  );
}
