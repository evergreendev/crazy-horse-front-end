import React from "react";
import PageContent from "@/app/components/standardPageContents/PageContent";
import getPageData, {PageRouteProps} from "@/app/data/getPageData";

export default async function Page({params}: PageRouteProps) {
    const slug = (await params).slug;
    const {data, meta, modal} = await getPageData({
        collection: "pages",
        slug: slug[slug.length - 1],
        redirectSlug: slug,
        includeModal: true,
    });

    return <PageContent meta={meta} data={data} modal={modal}/>;
}

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() { return []; }
