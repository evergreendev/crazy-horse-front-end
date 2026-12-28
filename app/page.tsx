import React from "react";
import {HomeClient} from "@/app/Home.client";
import HomeLayout from "@/app/HomeLayout";
import getPageData, {PageSearchParams} from "@/app/data/getPageData";

export default async function Home({searchParams}: {searchParams?: PageSearchParams}) {
    const {data, meta, modal, isPreview} = await getPageData({
        collection: "pages",
        slug: "home",
        searchParams,
        includeModal: true,
    });

    if (isPreview) {
        return <HomeClient page={data} meta={meta}/>;
    }

    return <HomeLayout data={data} meta={meta} modal={modal}/>;
}
