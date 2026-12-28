import {headers} from "next/headers";
import {PREVIEW_CACHE_HEADER} from "./cacheConfig";

// Middleware forwards only a boolean; preview secrets never enter headers.
export async function getRequestCacheBypass(): Promise<boolean> {
    return (await headers()).get(PREVIEW_CACHE_HEADER) === "1";
}
