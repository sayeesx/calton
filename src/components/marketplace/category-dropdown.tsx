"use client";

import * as React from "react";
import { ChevronDown, Check } from "lucide-react";

export interface CategoryOption {
  slug: string;
  name: string;
}

export function CategoryDropdown({
  options,
  defaultValue = "",
  name = "category",
}: {
  options: CategoryOption[];
  defaultValue?: string;
  name?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(defaultValue);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  React.useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const selectedLabel =
    options.find((opt) => opt.slug === value)?.name || "All Categories";

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Filter by product category"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-9 w-full items-center justify-between gap-2 rounded-[4px] border px-3 text-left text-sm transition-colors focus:outline-none ${
          open
            ? "border-[#2B59C3] bg-[#1A162D] text-white"
            : "border-white/[0.14] bg-[#151129] text-white hover:border-white/30"
        }`}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          strokeWidth={1.75}
          className={`h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-150 ${
            open ? "rotate-180 text-[#7BA4FF]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Product categories"
          className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-[6px] border border-white/[0.14] bg-[#1A162D] p-1"
        >
          <button
            type="button"
            role="option"
            aria-selected={value === ""}
            onClick={() => {
              setValue("");
              setOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-[4px] px-2.5 py-2 text-left text-xs sm:text-[13px] transition-colors ${
              value === ""
                ? "bg-[#2B59C3]/20 font-medium text-[#7BA4FF]"
                : "text-neutral-200 hover:bg-white/[0.06]"
            }`}
          >
            <span>All Categories</span>
            {value === "" && <Check strokeWidth={2} className="h-3.5 w-3.5 text-[#7BA4FF]" />}
          </button>

          {options.map((opt) => {
            const active = value === opt.slug;
            return (
              <button
                key={opt.slug}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setValue(opt.slug);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-[4px] px-2.5 py-2 text-left text-xs sm:text-[13px] transition-colors ${
                  active
                    ? "bg-[#2B59C3]/20 font-medium text-[#7BA4FF]"
                    : "text-neutral-200 hover:bg-white/[0.06]"
                }`}
              >
                <span className="truncate">{opt.name}</span>
                {active && <Check strokeWidth={2} className="h-3.5 w-3.5 text-[#7BA4FF]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
