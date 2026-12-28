import React from "react";
import PageContent from "@/app/components/standardPageContents/PageContent";
import PageClient from "@/app/components/standardPageContents/page.client";
import getPageData, {PageRouteProps} from "@/app/data/getPageData";

export default async function Page({params, searchParams}: PageRouteProps) {
    const slug = (await params).slug;
    const {data, meta, modal, isPreview} = await getPageData({
        collection: "pages",
        slug: slug[slug.length - 1],
        redirectSlug: slug,
        searchParams,
        includeModal: true,
    });

    if (isPreview) {
        return <PageClient meta={meta} initialPage={data}/>;
    }

    return <PageContent meta={meta} data={data} modal={modal}/>;
}
