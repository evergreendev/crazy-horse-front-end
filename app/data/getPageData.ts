import getPageDocument, {PageCollection} from "./getPageDocument";
import {CACHE_REVALIDATE, getCacheOptions} from "./cacheConfig";
import {notFound} from "next/navigation";
import {Modal, Page} from "@/app/types/payloadTypes";
import getMeta from "@/app/data/getMeta";
import attemptRedirect from "@/app/utilities/attemptRedirect";

export type PageSearchParams = {draft?: string; secret?: string};
export type PageRouteProps = {
    params: {slug: string[]};
    searchParams?: PageSearchParams;
};


async function getPageModal(page: Page, bypassCache: boolean): Promise<Modal | undefined> {
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/modal/?depth=2`,
        getCacheOptions([], bypassCache, CACHE_REVALIDATE.modal)
    );
    if (res.status !== 200) return undefined;

    const {docs}: {docs: Modal[]} = await res.json();
    return docs.find(modal => {
        const now = new Date();
        now.setUTCHours(0, 0, 0);
        if (modal.startShowing) {
            const start = new Date(modal.startShowing);
            start.setUTCHours(0, 0, 0);
            if (start > now) return false;
        }
        if (modal.stopShowing) {
            const stop = new Date(modal.stopShowing);
            stop.setUTCHours(0, 0, 0);
            if (stop <= now) return false;
        }
        return modal.pages?.some(reference => typeof reference === "number"
            ? reference === page.id
            : !!page.slug && reference.slug === page.slug);
    });
}

// These collections share the Page rendering contract used by PageContent/PageClient.
export default async function getPageData({collection, slug, searchParams, redirectSlug, includeModal = false}: {
    collection: PageCollection;
    slug: string;
    searchParams?: PageSearchParams;
    redirectSlug?: string[];
    includeModal?: boolean;
}) {
    const bypassCache = Boolean(searchParams?.draft || searchParams?.secret);
    // The shared renderers currently accept Page for every collection. Keep that
    // existing rendering contract here; metadata receives the precise collection type.
    const data = await getPageDocument(collection, slug, bypassCache) as Page | undefined;
    if (!data) {
        if (redirectSlug) await attemptRedirect(redirectSlug);
        notFound();
    }

    const [meta, modal] = await Promise.all([
        getMeta(bypassCache),
        includeModal ? getPageModal(data, bypassCache) : undefined
    ]);

    const isPreview = Boolean(
        searchParams?.secret &&
        searchParams.secret === process.env.NEXT_PUBLIC_DRAFT_SECRET
    );

    return {data, meta, modal, isPreview};
}
