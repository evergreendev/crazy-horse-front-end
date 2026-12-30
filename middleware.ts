import { NextRequest, NextResponse } from 'next/server'
import {protectedPages} from './app/data/protectedPages'
import {contentRoute} from './app/lib/contentRoute'

const allowedOrigins = [process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL, process.env.NEXT_PUBLIC_SERVER_URL]

const corsOptions = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function middleware(request: NextRequest) {
    // Check the origin from the request
    const origin = request.headers.get('origin') ?? ''
    const isAllowedOrigin = allowedOrigins.includes(origin)

    // Handle preflighted requests
    const isPreflight = request.method === 'OPTIONS'

    if (isPreflight) {
        const preflightHeaders = {
            ...(isAllowedOrigin && { 'Access-Control-Allow-Origin': origin }),
            ...corsOptions,
        }
        return NextResponse.json({}, { headers: preflightHeaders })
    }

    const pathname = request.nextUrl.pathname;
    if (pathname.startsWith('/internal-preview') || pathname.startsWith('/internal-protected'))
        return new NextResponse('Not found', {status: 404});
    let response = NextResponse.next();
    const excluded = ['/about', '/giving-tuesday', '/home', '/search', '/revalidate'].includes(pathname) || /^\/(?:_next|id-redirect-to-slug)(?:\/|$)/.test(pathname) || ['/favicon.ico', '/next.svg', '/play-button.png', '/play-button.svg', '/robots.txt', '/silktide-consent-manager.js', '/sitemap-0.xml', '/sitemap.xml', '/thumbnail.jpg', '/vercel.svg'].includes(pathname);
    if (!excluded) {
        const destination = request.nextUrl.clone();
        if (request.nextUrl.searchParams.has('draft') || request.nextUrl.searchParams.has('secret')) {
            destination.pathname = '/internal-preview' + (pathname === '/' ? '' : pathname);
            response = NextResponse.rewrite(destination);
            response.headers.set('Cache-Control', 'private, no-store');
        } else {
            const {collection, slug} = contentRoute(pathname.split('/').filter(Boolean).map(decodeURIComponent));
            if (collection === 'pages' && (await protectedPages()).has(slug)) {
                destination.pathname = '/internal-protected' + (pathname === '/' ? '' : pathname);
                response = NextResponse.rewrite(destination);
                response.headers.set('Cache-Control', 'private, no-store');
            }
        }
    }

    if (isAllowedOrigin) {
        response.headers.set('Access-Control-Allow-Origin', origin)
    }

    Object.entries(corsOptions).forEach(([key, value]) => {
        response.headers.set(key, value)
    })

    return response
}

export const config = {
    matcher: '/:path*',
}
