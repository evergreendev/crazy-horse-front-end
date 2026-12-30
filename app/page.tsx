import React from "react";
import HomeLayout from "@/app/HomeLayout";
import getPageData from "@/app/data/getPageData";

export default async function Home() {
    const {data, meta, modal} = await getPageData({
        collection: "pages",
        slug: "home",
        includeModal: true,
    });

    return <HomeLayout data={data} meta={meta} modal={modal}/>;
}

export const revalidate = 300;
