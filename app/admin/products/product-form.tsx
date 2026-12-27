"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { saveProductAction, type ProductFormState } from "@/app/admin/products/actions";

type ProductValues = {
  id?: string; name?: string; slug?: string; shortDescription?: string; description?: string;
  category?: string; imageClass?: string; imageAlt?: string; featured?: boolean;
  pricePence?: number | null; excludeFromDeals?: boolean; ingredients?: string | null; allergenInfo?: string | null; imageDataUrl?: string | null;
};
const initialState: ProductFormState = {};

export function ProductForm({ product }: { product?: ProductValues }) {
  const [state, formAction, isPending] = useActionState(saveProductAction, initialState);
  const [imageDataUrl, setImageDataUrl] = useState(product?.imageDataUrl || "");
  const [imageError, setImageError] = useState("");
  const editing = Boolean(product?.id);
  const formKey = product?.id || "new";
  function errorFor(field: string) {
    const message = state.fieldErrors?.[field]?.[0];
    return message ? <p id={`${field}-error-${formKey}`} className="mt-1 text-sm text-red-700" role="alert">{message}</p> : null;
  }
  function input(label: string, name: string, value = "", options: { required?: boolean; type?: string; hint?: string } = {}) {
    const error = state.fieldErrors?.[name]?.[0];
    return <div>
      <label htmlFor={`${name}-${formKey}`} className="eyebrow mb-2 block">{label}{options.required ? " *" : ""}</label>
      <input id={`${name}-${formKey}`} name={name} type={options.type || "text"} defaultValue={value} required={options.required}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error-${formKey}` : options.hint ? `${name}-hint-${formKey}` : undefined}
        className={`w-full rounded-xl border p-3 text-sm ${error ? "border-red-600" : "border-[var(--line)]"}`} />
      {options.hint && <p id={`${name}-hint-${formKey}`} className="mt-1 text-xs text-[var(--chocolate-soft)]">{options.hint}</p>}
      {errorFor(name)}
    </div>;
  }
  return <form action={formAction} className="mt-5 grid gap-3 sm:grid-cols-2" noValidate>
    {product?.id && <input type="hidden" name="id" value={product.id} />}
    {input("Product name", "name", product?.name, { required: true })}
    {input("URL slug", "slug", product?.slug, { required: true, hint: "Lowercase letters, numbers and hyphens." })}
    {input("Short description", "shortDescription", product?.shortDescription, { required: true })}
    {input("Image alt text", "imageAlt", product?.imageAlt, { required: true })}
    <div className="sm:col-span-2"><label htmlFor={`product-image-${formKey}`} className="eyebrow mb-2 block">Product photograph</label><input type="hidden" name="imageDataUrl" value={imageDataUrl} /><input id={`product-image-${formKey}`} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; setImageError(""); if (!file) return; if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 4 * 1024 * 1024) { setImageError("Choose a JPEG, PNG or WebP image up to 4 MB."); event.target.value = ""; return; } const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === "string") setImageDataUrl(reader.result); }; reader.onerror = () => setImageError("We could not read that image. Please try another."); reader.readAsDataURL(file); }} className="block w-full rounded-xl border border-[var(--line)] bg-white p-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[var(--scrummy-navy)] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white" /><p className="mt-1 text-xs text-[var(--chocolate-soft)]">Choose a photo from your device or take one with your camera. Images are stored with this product; maximum 4 MB.</p>{imageError && <p role="alert" className="mt-1 text-sm text-red-700">{imageError}</p>}{imageDataUrl && <div className="mt-3 flex items-center gap-4"><Image src={imageDataUrl} alt="Product image preview" width={96} height={96} unoptimized className="h-24 w-24 rounded-xl object-cover" /><button type="button" onClick={() => setImageDataUrl("")} className="text-xs font-semibold text-red-700 underline">Remove image</button></div>}</div>
    {input("Image class", "imageClass", product?.imageClass || "cookie-photo-one", { required: true })}
    <div><label htmlFor={`category-${formKey}`} className="eyebrow mb-2 block">Category *</label>
      <select id={`category-${formKey}`} name="category" defaultValue={product?.category || "Signature"} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm">
        <option>Signature</option><option>Indulgent</option><option>Seasonal</option>
      </select>{errorFor("category")}</div>
    {input("Price (whole pence, optional)", "pricePence", product?.pricePence?.toString() || "", { type: "number", hint: "For example, 250 for £2.50." })}
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={product?.featured} /> Featured product</label>
    <label className="flex items-start gap-2 rounded-xl bg-[var(--cream-deep)] p-3 text-sm sm:col-span-2">
      <input className="mt-1" type="checkbox" name="excludeFromDeals" defaultChecked={product?.excludeFromDeals} />
      <span><strong>Exclude from multi-buy deals</strong><span className="mt-1 block text-xs text-[var(--chocolate-soft)]">Use this for premium or seasonal cookies. Their quantities won&apos;t count towards bundle deals and they won&apos;t receive a discount.</span></span>
    </label>
    <div className="sm:col-span-2"><label htmlFor={`description-${formKey}`} className="eyebrow mb-2 block">Description *</label>
      <textarea id={`description-${formKey}`} name="description" defaultValue={product?.description} required minLength={10} maxLength={3000} rows={3} aria-invalid={Boolean(state.fieldErrors?.description?.length)} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" />
      {errorFor("description")}</div>
    <div><label htmlFor={`ingredients-${formKey}`} className="eyebrow mb-2 block">Ingredients (owner supplied)</label>
      <textarea id={`ingredients-${formKey}`} name="ingredients" defaultValue={product?.ingredients || ""} maxLength={3000} rows={3} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" />{errorFor("ingredients")}</div>
    <div><label htmlFor={`allergens-${formKey}`} className="eyebrow mb-2 block">Allergen information (owner supplied)</label>
      <textarea id={`allergens-${formKey}`} name="allergenInfo" defaultValue={product?.allergenInfo || ""} maxLength={2000} rows={3} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" />{errorFor("allergenInfo")}</div>
    {state.formError && <p className="sm:col-span-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">{state.formError}</p>}
    <button disabled={isPending} className="rounded-full bg-[var(--chocolate)] px-5 py-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">{isPending ? "Saving…" : editing ? "Save changes" : "Create product"}</button>
    <p className="sm:col-span-2 text-xs text-[var(--chocolate-soft)]">Fields marked * are required. Ingredients and allergen information must be entered from confirmed business information only.</p>
  </form>;
}
