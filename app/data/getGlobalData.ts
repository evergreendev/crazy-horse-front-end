import type {Config} from "@/app/types/payloadTypes";
import {getCacheOptions} from "./cacheConfig";
import {getRequestCacheBypass} from "./requestCache";

const globalTags = {
    "site-options": "siteOptions_",
    hours: "siteOptions_",
    footer: "footer_",
    navigation: "navigation_",
    banner: "siteOptions_",
} as const;

export default async function getGlobalData<G extends keyof typeof globalTags>(
    global: G, bypassCache?: boolean
): Promise<Config["globals"][G]> {
    const bypass = bypassCache ?? await getRequestCacheBypass();
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/globals/${global}?locale=undefined&draft=false&depth=1`,
        getCacheOptions([globalTags[global]], bypass)
    );
    if (!res.ok) throw new Error(`Failed to fetch global ${global}: ${res.status}`);
    return res.json();
}
