"use client";

import {
  getSiteLocale,
  SITE_LOCALE_CATALOG,
} from "./catalog";

export function SiteLocaleSelect(props: {
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  /** Compact for composer / hero footers */
  compact?: boolean;
  id?: string;
  "aria-label"?: string;
}) {
  const current = getSiteLocale(props.value);
  return (
    <label
      className={`inline-flex min-w-0 items-center gap-1.5 border border-stone-300 bg-white/80 text-stone-800 ${
        props.compact
          ? "rounded-lg px-2 py-1 text-xs"
          : "rounded-full px-3 py-1.5 text-sm"
      } ${props.disabled ? "opacity-60" : ""}`}
    >
      <span className="shrink-0 text-stone-500">
        {props.compact ? "语言" : "站点语言"}
      </span>
      <select
        id={props.id}
        aria-label={props["aria-label"] ?? "站点与回复语言"}
        disabled={props.disabled}
        value={current.id}
        onChange={(e) => props.onChange(e.target.value)}
        className="max-w-[9rem] truncate border-0 bg-transparent py-0 pr-1 text-inherit outline-none focus:ring-0 disabled:cursor-not-allowed"
      >
        {SITE_LOCALE_CATALOG.map((locale) => (
          <option key={locale.id} value={locale.id}>
            {locale.label}
          </option>
        ))}
      </select>
    </label>
  );
}
