"use client";

import { useActionState } from "react";
import { saveProductAction, type ProductFormState } from "@/app/admin/actions";

type ProductValues = {
  id?: string;
  name?: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  category?: string;
  imageClass?: string;
  imageAlt?: string;
  featured?: boolean;
  pricePence?: number | null;
  ingredients?: string | null;
  allergenInfo?: string | null;
};

const initialState: ProductFormState = {};

export function ProductForm({ product }: { product?: ProductValues }) {
  const [state, formAction, isPending] = useActionState(saveProductAction, initialState);
  const editing = Boolean(product?.id);
  const formKey = product?.id || "new";\n  const formKey = product?.id || "new";

  function errorFor(field: string) {
    const message = state.fieldErrors?.[field]?.[0];
    return message ? <p id={`${field}-error-${formKey}`} className="mt-1 text-sm text-red-700" role="alert">{message}</p> : null;
  }

  function input(label: string, name: string, value = "", options: { required?: boolean; type?: string; hint?: string } = {}) {
    const error = state.fieldErrors?.[name]?.[0];
    return (
      <div>
        <label htmlFor={`${name}-${formKey}`} className="eyebrow mb-2 block">{label}{options.required ? " *" : ""}</label>
        <input id={`${name}-${formKey}`} name={name} type={options.type || "text"} defaultValue={value} required={options.required}
          aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error-${formKey}` : options.hint ? `${name}-hint-${formKey}` : undefined}
          className={`w-full rounded-xl border p-3 text-sm ${error ? "border-red-600" : "border-[var(--line)]"}`} />
        {options.hint && <p id={`${name}-hint-${formKey}`} className="mt-1 text-xs text-[var(--chocolate-soft)]">{options.hint}</p>}
        {errorFor(name)}
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-5 grid gap-3 sm:grid-cols-2" noValidate>
      {product?.id && <input type="hidden" name="id" value={product.id} />}
      {input("Product name", "name", product?.name, { required: true })}
      {input("URL slug", "slug", product?.slug, { required: true, hint: "Lowercase letters, numbers and hyphens, e.g. triple-chocolate-cookie." })}
      {input("Short description", "shortDescription", product?.shortDescription, { required: true })}
      {input("Image alt text", "imageAlt", product?.imageAlt, { required: true })}
      {input("Image class", "imageClass", product?.imageClass || "cookie-photo-one", { required: true, hint: "Use an existing image class from the site styles." })}
      <div>
        <label htmlFor={`category-${formKey}`} className="eyebrow mb-2 block">Category *</label>
        <select id={`category-${formKey}`} name="category" defaultValue={product?.category || "Signature"} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm">
          <option>Signature</option><option>Indulgent</option><option>Seasonal</option>
        </select>
        {errorFor("category")}
      </div>
      {input("Price (whole pence, optional)", "pricePence", product?.pricePence?.toString() || "", { type: "number", hint: "For example, enter 250 for £2.50. Leave blank if the price is not yet set." })}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={product?.featured} /> Featured product</label>
      <div className="sm:col-span-2">
        <label htmlFor={`description-${product?.id || "new"}`} className="eyebrow mb-2 block">Description *</label>
        <textarea id={`description-${product?.id || "new"}`} name="description" defaultValue={product?.description} required minLength={10} maxLength={3000} rows={3} aria-invalid={Boolean(state.fieldErrors?.description?.length)} aria-describedby={state.fieldErrors?.description?.length ? `description-error-${formKey}` : undefined} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" />
        {errorFor("description")}
      </div>
      <div>
        <label htmlFor={`ingredients-${product?.id || "new"}`} className="eyebrow mb-2 block">Ingredients (owner supplied)</label>
        <textarea id={`ingredients-${product?.id || "new"}`} name="ingredients" defaultValue={product?.ingredients || ""} maxLength={3000} rows={3} aria-invalid={Boolean(state.fieldErrors?.ingredients?.length)} aria-describedby={state.fieldErrors?.ingredients?.length ? `ingredients-error-${formKey}` : undefined} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" />
        {errorFor("ingredients")}
      </div>
      <div>
        <label htmlFor={`allergens-${product?.id || "new"}`} className="eyebrow mb-2 block">Allergen information (owner supplied)</label>
        <textarea id={`allergens-${product?.id || "new"}`} name="allergenInfo" defaultValue={product?.allergenInfo || ""} maxLength={2000} rows={3} aria-invalid={Boolean(state.fieldErrors?.allergenInfo?.length)} aria-describedby={state.fieldErrors?.allergenInfo?.length ? `allergenInfo-error-${formKey}` : undefined} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" />
        {errorFor("allergenInfo")}
      </div>
      {state.formError && <p className="sm:col-span-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">{state.formError}</p>}
      <button disabled={isPending} className="rounded-full bg-[var(--chocolate)] px-5 py-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">
        {isPending ? "Saving…" : editing ? "Save changes" : "Create product"}
      </button>
      <p className="sm:col-span-2 text-xs text-[var(--chocolate-soft)]">Fields marked * are required. Ingredients and allergen information must be entered from confirmed business information only.</p>
    </form>
  );
}
