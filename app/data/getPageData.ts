import qs from "qs";
import {notFound} from "next/navigation";
import {Modal, Page} from "@/app/types/payloadTypes";
import getMeta from "@/app/data/getMeta";
import attemptRedirect from "@/app/utilities/attemptRedirect";

export type PageSearchParams = {draft?: string; secret?: string};
export type PageRouteProps = {
    params: {slug: string[]};
    searchParams?: PageSearchParams;
};

type PageCollection = "pages" | "news" | "pressRelease" | "museumCollections" |
    "passions" | "impact" | "event" | "eventCat" | "support" | "studentSpotlight";

async function getPageModal(page: Page): Promise<Modal | undefined> {
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/modal/?depth=2`,
        {cache: "no-cache"}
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
    const query = qs.stringify({where: {slug: {equals: slug}}}, {addQueryPrefix: true});
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/${collection}/${query}&depth=2`,
        {next: {tags: [`${collection}_`]}}
    );
    if (!res.ok) {
        throw new Error(
            `Failed to fetch ${collection}/${slug}: ${res.status}`
        );
    }

    const result: {docs: Page[]} | null = res.status === 200 ? await res.json() : null;
    const data = result?.docs?.[0];
    if (!data) {
        if (redirectSlug) await attemptRedirect(redirectSlug);
        notFound();
    }

    const [meta, modal] = await Promise.all([
        getMeta(),
        includeModal ? getPageModal(data) : undefined
    ]);

    const isPreview = Boolean(
        searchParams?.secret &&
        searchParams.secret === process.env.NEXT_PUBLIC_DRAFT_SECRET
    );

    return {data, meta, modal, isPreview};
}
