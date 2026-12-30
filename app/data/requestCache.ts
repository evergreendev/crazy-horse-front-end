// Public fetches never inspect request headers or cookies.
export async function getRequestCacheBypass(): Promise<boolean> { return false; }
