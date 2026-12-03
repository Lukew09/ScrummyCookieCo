import type {Metadata} from "next";
import {BasketContent} from "@/components/basket-content";
import {SiteFooter} from "@/components/site-footer";
import {SiteHeader} from "@/components/site-header";
import {getProducts} from "@/lib/products";
import {getActiveDealTiers} from "@/lib/deal-tiers";\nimport {getLargeOrderThreshold} from "@/lib/order-settings";
export const metadata:Metadata={title:"Your basket"};
export const dynamic="force-dynamic";
export default async function BasketPage(){
 const [products,dealTiers,largeOrderThreshold]=await Promise.all([getProducts(),getActiveDealTiers(),getLargeOrderThreshold()]);
 return <div className="site-shell"><SiteHeader/><main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20 lg:px-12"><p className="eyebrow mb-4">Your cookie selection</p><h1 className="display-heading text-6xl sm:text-7xl">Your <span className="brand-script text-[var(--dusty-pink)]">basket.</span></h1><p className="mb-10 mt-5 max-w-lg text-sm leading-7 text-[var(--chocolate-soft)]">Review your cookies, adjust quantities and see any available multi-buy savings.</p><BasketContent products={products} dealTiers={dealTiers} largeOrderThreshold={largeOrderThreshold}/></main><SiteFooter/></div>;
}
