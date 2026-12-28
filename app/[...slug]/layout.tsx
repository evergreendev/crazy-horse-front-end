import getPageDocument from "@/app/data/getPageDocument";
import getGlobalData from "@/app/data/getGlobalData";
import type {Metadata} from "next";
import "@/app/globals.css";

export async function generateMetadata({params}: { params: { slug: string[] } }): Promise<Metadata> {

    const page = await getPageDocument("pages", params.slug[params.slug.length - 1]);

    const meta = await getGlobalData("site-options");

    if (!page) {
        return {
            title: meta.siteTitle,
            description: meta.siteDescription
        }
    }

    return {
        title: page.meta?.title || meta.siteTitle + " - " + page.title,
        description: page.meta?.description || page.excerpt || meta.siteDescription,
        openGraph: {
            images: typeof page.meta?.image !== "number" && page.meta?.image ? [page.meta?.image.url||""] : []
        }
    }
}

export default async function RootLayout({
                                             children,
                                         }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            {children}
        </>
    );
}
