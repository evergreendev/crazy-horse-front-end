import React from "react";
import PageContent from "@/app/components/standardPageContents/PageContent";
import getPageData, {PageRouteProps} from "@/app/data/getPageData";
export default async function Page({params}: PageRouteProps) {
    const {data, meta} = await getPageData({
        collection: "museumCollections",
        slug: params.slug[params.slug.length - 1],
        redirectSlug: params.slug,
    });

    return (
        <PageContent meta={meta} data={data}/>
    );
}

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() { return []; }
