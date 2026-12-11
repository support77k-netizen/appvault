"use client";

import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";

export function StoreFilters({
  locale,
  categories,
  initialQuery,
  initialCategory,
  initialSort,
}: {
  locale: Locale;
  categories: string[];
  initialQuery: string;
  initialCategory: string;
  initialSort: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const isArabic = locale === "ar";

  function apply(nextQuery = query, nextCategory = category, nextSort = sort) {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextCategory) params.set("category", nextCategory);
    if (nextSort && nextSort !== "latest") params.set("sort", nextSort);
    const suffix = params.size ? `?${params.toString()}` : "";
    router.push(`/${locale}/store${suffix}`);
  }

  return (
    <section className="filters surface" aria-label={isArabic ? "فلاتر التطبيقات" : "App filters"}>
      <form onSubmit={(event) => { event.preventDefault(); apply(); }} className="search-form">
        <Search size={18} aria-hidden="true" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={isArabic ? "ابحث عن تطبيق أو ميزة..." : "Search an app or feature..."} aria-label={isArabic ? "بحث" : "Search"} />
        {query && <button type="button" onClick={() => { setQuery(""); apply("", category, sort); }} aria-label={isArabic ? "مسح البحث" : "Clear search"}><X size={16} /></button>}
        <button className="search-submit" type="submit">{isArabic ? "بحث" : "Search"}</button>
      </form>
      <div className="filter-bottom">
        <div className="category-list">
          <span className="filter-label"><SlidersHorizontal size={14} /> {isArabic ? "التصنيف" : "Category"}</span>
          <button type="button" className={!category ? "selected" : ""} onClick={() => { setCategory(""); apply(query, "", sort); }}>{isArabic ? "الكل" : "All"}</button>
          {categories.map((item) => <button key={item} type="button" className={category === item ? "selected" : ""} onClick={() => { setCategory(item); apply(query, item, sort); }}>{item}</button>)}
        </div>
        <label className="sort-control">
          <span>{isArabic ? "ترتيب حسب" : "Sort by"}</span>
          <select value={sort} onChange={(event) => { setSort(event.target.value); apply(query, category, event.target.value); }} aria-label={isArabic ? "ترتيب النتائج" : "Sort results"}>
            <option value="latest">{isArabic ? "الأحدث" : "Newest"}</option>
            <option value="popular">{isArabic ? "الأكثر تحميلاً" : "Most downloaded"}</option>
            <option value="rated">{isArabic ? "الأعلى تقييماً" : "Top rated"}</option>
          </select>
        </label>
      </div>
      <style jsx>{`
        .filters { border-radius: 20px; padding: 15px; margin-bottom: 28px; }
        .search-form { min-height: 54px; display: flex; align-items: center; gap: 13px; padding-inline: 15px; border: 1px solid var(--line); border-radius: 14px; color: var(--muted); background: var(--panel-solid); }
        .search-form input { min-width: 0; flex: 1; border: 0; outline: 0; color: var(--text); background: transparent; font-size: 14px; }
        .search-form input::placeholder { color: var(--subtle); }
        .search-form button { display: inline-flex; align-items: center; justify-content: center; border: 0; color: var(--muted); background: transparent; }
        .search-form .search-submit { min-width: 65px; padding: 9px 13px; border-radius: 10px; color: white; font-size: 12px; font-weight: 750; background: #7164d7; }
        .filter-bottom { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 14px 3px 0; }
        .category-list { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
        .filter-label { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: 11px; margin-inline-end: 5px; }
        .category-list button { padding: 7px 11px; border: 1px solid var(--line); border-radius: 99px; color: var(--muted); background: transparent; font-size: 11px; }
        .category-list button.selected { border-color: rgba(139,124,255,.5); color: var(--text); background: rgba(139,124,255,.13); }
        .sort-control { display: flex; align-items: center; gap: 9px; flex-shrink: 0; color: var(--muted); font-size: 11px; }
        .sort-control select { max-width: 150px; padding: 8px 10px; border: 1px solid var(--line); border-radius: 9px; color: var(--text); background: var(--panel-solid); outline: 0; }
        @media(max-width:760px) { .filter-bottom { display: grid; } .sort-control { justify-content: space-between; } .sort-control select { flex: 1; } }
      `}</style>
    </section>
  );
}
