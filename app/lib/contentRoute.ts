const collections: Record<string, string> = {
    news: 'news', event: 'event', 'museum-collections': 'museumCollections',
    'student-spotlight': 'studentSpotlight', 'press-release': 'pressRelease',
    passions: 'passions', impact: 'impact', support: 'support',
};
export function contentRoute(path: string[]) {
    return {
        collection: path[0] === 'event' && path[1] === 'category' ? 'eventCat' : collections[path[0]] || 'pages',
        slug: path[path.length - 1] || 'home',
    };
}
