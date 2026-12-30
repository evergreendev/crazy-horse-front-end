import qs from "qs";
import type {Config} from "@/app/types/payloadTypes";
import {getCacheOptions} from "./cacheConfig";

export type PageCollection = "pages" | "news" | "pressRelease" | "museumCollections" |
    "passions" | "impact" | "event" | "eventCat" | "support" | "studentSpotlight";

export default async function getPageDocument<C extends PageCollection>(
    collection: C, slug: string, bypassCache?: boolean
): Promise<Config["collections"][C] | undefined> {
    const bypass = bypassCache ?? false;
    const query = qs.stringify({where: {slug: {equals: slug}, ...(collection === "pages" ? {passwordProtect: {not_equals: true}} : {}), _status: {not_equals: "draft"}}, draft: false}, {addQueryPrefix: true});
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/${collection}/${query}&depth=2`,
        getCacheOptions([`${collection}_`, `${collection}_${slug}`], bypass)
    );
    if (!res.ok) throw new Error(`Failed to fetch ${collection}/${slug}: ${res.status}`);
    const result: {docs: Config["collections"][C][]} = await res.json();
    const page = result.docs?.[0];
    if (page && ((page as any).passwordProtect || (page as any)._status === "draft")) return undefined;
    return page;
}
