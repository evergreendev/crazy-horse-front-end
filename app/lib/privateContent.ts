import 'server-only';
import qs from 'qs';
import {timingSafeEqual} from 'node:crypto';
import {Page} from '@/app/types/payloadTypes';

export function previewAuthorized(secret: unknown) {
    const expected = process.env.NEXT_PUBLIC_DRAFT_SECRET;
    return typeof secret === 'string' && !!expected && Buffer.byteLength(secret) === Buffer.byteLength(expected) &&
        timingSafeEqual(Buffer.from(secret), Buffer.from(expected));
}
export async function privateDocument(collection: string, slug: string, draft = false): Promise<Page | undefined> {
    const query = qs.stringify({where: {slug: {equals: slug}}, draft, depth: 2, limit: 1});
    const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/${collection}?${query}`, {
        cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Private content lookup failed: ${res.status}`);
    return (await res.json()).docs?.[0];
}
