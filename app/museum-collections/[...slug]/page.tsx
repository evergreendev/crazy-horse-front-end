import React from "react";
import PageContent from "@/app/components/standardPageContents/PageContent";
import PageClient from "@/app/components/standardPageContents/page.client";
import getPageData, {PageRouteProps} from "@/app/data/getPageData";
export default async function Page({params, searchParams}: PageRouteProps) {
    const {data, meta, isPreview} = await getPageData({
        collection: "museumCollections",
        slug: params.slug[params.slug.length - 1],
        redirectSlug: params.slug,
        searchParams,
    });

    if (isPreview){
        return (
            <PageClient meta={meta} initialPage={data}/>
        )
    }

    return (
        <PageContent meta={meta} data={data}/>
    );
}
