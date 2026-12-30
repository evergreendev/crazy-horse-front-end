import React from "react";
import getPageData, {PageRouteProps} from "@/app/data/getPageData";
import CategoryPageContent from "@/app/event/category/[...slug]/CategoryPageContent";
export default async function Page({params}: PageRouteProps) {
    const {data, meta} = await getPageData({
        collection: "eventCat",
        slug: params.slug[params.slug.length - 1],
        redirectSlug: params.slug,
    });

    return (
        <CategoryPageContent meta={meta} data={data}/>
    );
}

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() { return []; }
