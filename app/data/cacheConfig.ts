export const CACHE_REVALIDATE = {
    content: 3600,
    modal: 300,
} as const;

export const PREVIEW_CACHE_HEADER = "x-ch-preview-cache-bypass";

export function getCacheOptions(tags: string[], bypassCache = false, revalidate: number = CACHE_REVALIDATE.content): RequestInit {
    return bypassCache
        ? {cache: "no-store"}
        : {cache: "force-cache", next: {tags, revalidate}};
}
