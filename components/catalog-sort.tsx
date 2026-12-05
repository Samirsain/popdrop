"use client";

import { productSorts } from "@/lib/catalog";

export function CatalogSort({ sort }: { sort: string }) {
  return (
    <div className="catalog-sort">
      <label htmlFor="catalog-sort">Sort by</label>
      <select id="catalog-sort" name="sort" key={sort} defaultValue={sort} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
        {Object.entries(productSorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </div>
  );
}
