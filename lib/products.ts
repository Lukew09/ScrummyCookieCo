import { prisma } from "@/lib/prisma";
export type CookieProduct = {
 id?: string; slug: string; name: string; shortDescription: string; description: string;
 category: "Signature" | "Indulgent" | "Seasonal"; imageClass: string; imageAlt: string; imageDataUrl?: string | null;
 featured: boolean; pricePence?: number | null; excludeFromDeals?: boolean; ingredients?: string | null;
 allergenInfo?: string | null; isPublished?: boolean; isArchived?: boolean;
};
export const demoProducts: CookieProduct[] = [
 {slug:"demo-cookie-one",name:"Demo Cookie One",shortDescription:"A placeholder for a future signature cookie.",description:"Sample catalogue copy. Replace with the owner-approved flavour description before launch.",category:"Signature",imageClass:"cookie-photo-one",imageAlt:"Placeholder photograph for demo cookie one",featured:true,isPublished:true,excludeFromDeals:false},
 {slug:"demo-cookie-two",name:"Demo Cookie Two",shortDescription:"A placeholder for a more indulgent creation.",description:"Sample catalogue copy. Replace with the confirmed product description before launch.",category:"Indulgent",imageClass:"cookie-photo-two",imageAlt:"Placeholder photograph for demo cookie two",featured:true,isPublished:true,excludeFromDeals:false},
 {slug:"demo-cookie-three",name:"Demo Cookie Three",shortDescription:"A placeholder for a seasonal idea.",description:"Sample catalogue copy. Replace with an approved description before launch.",category:"Seasonal",imageClass:"cookie-photo-three",imageAlt:"Placeholder photograph for demo cookie three",featured:true,isPublished:true,excludeFromDeals:false},
];
function mapProduct(p:{id:string;slug:string;name:string;shortDescription:string;description:string;category:string;imageClass:string;imageAlt:string;imageDataUrl:string|null;featured:boolean;pricePence:number|null;excludeFromDeals:boolean;ingredients:string|null;allergenInfo:string|null;isPublished:boolean;isArchived:boolean}):CookieProduct{
 const category=["Signature","Indulgent","Seasonal"].includes(p.category)?p.category as CookieProduct["category"]:"Signature";
 return {...p,category};
}
export async function getProducts(options:{includeUnpublished?:boolean;includeArchived?:boolean}={}){
 if(!process.env.DATABASE_URL)return demoProducts;
 try{
  const records=await prisma.product.findMany({where:{...(options.includeUnpublished?{}:{isPublished:true}),...(options.includeArchived?{}:{isArchived:false})},orderBy:[{featured:"desc"},{name:"asc"}]});
  return records.map(mapProduct);
 }catch(error){
  if(process.env.NODE_ENV==="production")throw error;
  console.warn("Database unavailable; using demo catalogue.",error);return demoProducts;
 }
}
export async function getProductBySlug(slug:string){
 if(!process.env.DATABASE_URL)return demoProducts.find(p=>p.slug===slug);
 try{const p=await prisma.product.findFirst({where:{slug,isPublished:true,isArchived:false}});return p?mapProduct(p):undefined;}
 catch(error){if(process.env.NODE_ENV==="production")throw error;console.warn("Database unavailable; using demo catalogue.",error);return demoProducts.find(p=>p.slug===slug);}
}
