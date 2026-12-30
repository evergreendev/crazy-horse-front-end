import {notFound} from "next/navigation";
import {contentRoute} from "@/app/lib/contentRoute";
import {privateDocument} from "@/app/lib/privateContent";
import getMeta from "@/app/data/getMeta";
import {getPageModal} from "@/app/data/getPageData";
import attemptRedirect from "@/app/utilities/attemptRedirect";
import PageContent from "@/app/components/standardPageContents/PageContent";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export async function generateMetadata({params}: {params: {path?: string[]}}) {
    const {collection, slug} = contentRoute(params.path || []);
    const page = await privateDocument(collection, slug);
    const meta = await getMeta(true);
    return {title: page?.meta?.title || meta.siteOptions.siteTitle + " - " + page?.title,
        description: page?.meta?.description || page?.excerpt || meta.siteOptions.siteDescription};
}
export default async function Protected({params}: {params: {path?: string[]}}) {
    const path = params.path || [];
    const {collection, slug} = contentRoute(path);
    const data = await privateDocument(collection, slug);
    if (!data || data._status === "draft") { await attemptRedirect(path); notFound(); }
    const meta = await getMeta(true);
    const modal = await getPageModal(data, true);
    return <PageContent data={data} meta={meta} modal={modal}/>;
}
