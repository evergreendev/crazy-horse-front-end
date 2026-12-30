import {notFound} from "next/navigation";
import {contentRoute} from "@/app/lib/contentRoute";
import {previewAuthorized, privateDocument} from "@/app/lib/privateContent";
import getMeta from "@/app/data/getMeta";
import PageClient from "@/app/components/standardPageContents/page.client";
import {HomeClient} from "@/app/Home.client";
import CategoryPageClient from "@/app/event/category/[...slug]/categoryPage.client";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export async function generateMetadata({params, searchParams}: {params: {path?: string[]}; searchParams: {secret?: string}}) {
    if (!previewAuthorized(searchParams.secret)) return {title: "Preview", robots: {index: false, follow: false}};
    const {collection, slug} = contentRoute(params.path || []);
    const page = await privateDocument(collection, slug, true);
    return {title: page?.meta?.title || page?.title || "Preview", description: page?.meta?.description || undefined, robots: {index: false, follow: false}};
}
export default async function Preview({params, searchParams}: {params: {path?: string[]}; searchParams: {secret?: string}}) {
    if (!previewAuthorized(searchParams.secret)) notFound();
    const path = params.path || [];
    const {collection, slug} = contentRoute(path);
    const page = await privateDocument(collection, slug, true);
    if (!page) notFound();
    const data = page;
    const meta = await getMeta(true);
    if (!path.length) return <HomeClient page={data} meta={meta}/>;
    if (collection === "eventCat") return <CategoryPageClient initialPage={data} meta={meta}/>;
    return <PageClient initialPage={data} meta={meta}/>;
}
