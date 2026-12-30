// Middleware runs outside Next's data cache. Keep only routing hints here,
// not content or credentials. Each worker refreshes at most once per five minutes.
let slugs = new Set<string>();
let expiresAt = 0;
let pending: Promise<Set<string>> | undefined;
export async function protectedPages(): Promise<Set<string>> {
    if (Date.now() < expiresAt) return slugs;
    if (!pending) pending = (async () => {
        const next = new Set<string>();
        let page = 1;
        let hasNextPage = true;
        while (hasNextPage) {
            const url = new URL("/api/pages", process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL);
            url.search = new URLSearchParams({"where[passwordProtect][equals]": "true", draft: "false", depth: "0", limit: "100", page: String(page)}).toString();
            const response = await fetch(url, {cache: "no-store"});
            if (!response.ok) throw new Error("Unable to refresh protected page routing");
            const result = await response.json();
            for (const doc of result.docs || []) if (doc.slug) next.add(doc.slug);
            hasNextPage = Boolean(result.hasNextPage);
            page++;
        }
        slugs = next;
        expiresAt = Date.now() + 300_000;
        return slugs;
    })().finally(() => { pending = undefined; });
    return pending;
}
