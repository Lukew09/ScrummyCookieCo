import { redirect } from "next/navigation";
import { setProductVisibilityAction } from "@/app/admin/actions";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "./product-form";

type Props = { searchParams: Promise<{ saved?: string }> };

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");

  const [{ saved }, products] = await Promise.all([
    searchParams,
    prisma.product.findMany({ orderBy: [{ isArchived: "asc" }, { name: "asc" }] }),
  ]);

  return (
    <main className="site-shell min-h-screen px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <a href="/admin" className="text-xs font-bold underline">← Dashboard</a>
        <p className="eyebrow mt-8">Catalogue management</p>
        <h1 className="display-heading mt-2 text-5xl">Products</h1>
        {saved === "1" && <p className="mt-5 rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-900" role="status">Product saved successfully.</p>}

        <section className="mt-8 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6">
          <h2 className="font-serif text-2xl">Add a product</h2>
          <ProductForm />
        </section>

        <section className="mt-10">
          <h2 className="font-serif text-2xl">Existing products</h2>
          {products.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-[var(--paper)] p-6 text-sm">No products have been added yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {products.map((product) => (
                <article key={product.id} className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl">{product.name}</h3>
                      <p className="text-xs text-[var(--chocolate-soft)]">{product.slug} · {product.isArchived ? "Archived" : product.isPublished ? "Published" : "Unpublished"}</p>
                    </div>
                    <form action={setProductVisibilityAction} className="flex flex-wrap gap-2">
                      <input type="hidden" name="id" value={product.id} />
                      {!product.isPublished && !product.isArchived && <button name="action" value="publish" className="text-xs underline">Publish</button>}
                      {product.isPublished && <button name="action" value="unpublish" className="text-xs underline">Unpublish</button>}
                      {!product.isArchived && <button name="action" value="archive" className="text-xs underline">Archive</button>}
                      {product.isArchived && <button name="action" value="restore" className="text-xs underline">Restore</button>}
                    </form>
                  </div>
                  <div className="mt-4 border-t pt-4">
                    <ProductForm product={{
                      id: product.id,
                      name: product.name,
                      slug: product.slug,
                      shortDescription: product.shortDescription,
                      description: product.description,
                      category: product.category,
                      imageClass: product.imageClass,
                      imageAlt: product.imageAlt,
                      featured: product.featured,
                      pricePence: product.pricePence,
                      ingredients: product.ingredients,
                      allergenInfo: product.allergenInfo,
                    }} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
