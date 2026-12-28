import React from "react";
import getPageData, {PageRouteProps} from "@/app/data/getPageData";
import CategoryPageClient from "@/app/event/category/[...slug]/categoryPage.client";
import CategoryPageContent from "@/app/event/category/[...slug]/CategoryPageContent";
export default async function Page({params, searchParams}: PageRouteProps) {
    const {data, meta, isPreview} = await getPageData({
        collection: "eventCat",
        slug: params.slug[params.slug.length - 1],
        redirectSlug: params.slug,
        searchParams,
    });

    if (isPreview){
        return (
            <CategoryPageClient meta={meta} initialPage={data}/>
        )
    }

    return (
        <CategoryPageContent meta={meta} data={data}/>
    );
}
