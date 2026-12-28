const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');

const compiled = ts.transpileModule(readFileSync('app/data/getPageData.ts', 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, esModuleInterop: true},
}).outputText;

function setup(responses, requestBypass = false) {
    const requests = [];
    const redirects = [];
    const loaded = {exports: {}};
    const requireMock = name => {
        if (name === 'qs') return require('qs');
        if (name === './requestCache') return {getRequestCacheBypass: async () => requestBypass};
        if (['./getPageDocument', './getGlobalData', './cacheConfig'].includes(name)) {
            const child = {exports: {}};
            const source = ts.transpileModule(readFileSync('app/data/' + name.slice(2) + '.ts', 'utf8'), {
                compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, esModuleInterop: true},
            }).outputText;
            new Function('exports', 'require', 'fetch', source)(child.exports, requireMock, fetchMock);
            return child.exports;
        }
        if (name === 'next/navigation') return {notFound() {throw new Error('404');}};
        if (name.endsWith('/getMeta')) return async () => ({title: 'metadata'});
        if (name.endsWith('/attemptRedirect')) return async slug => {redirects.push(slug);};
        throw new Error(name);
    };
    const fetchMock = async (url, options) => {
        requests.push({url, options});
        const response = responses.shift();
        assert.ok(response, 'unexpected fetch');
        return {ok: (response.status ?? 200) < 400, status: response.status ?? 200, json: async () => response.body};
    };
    new Function('exports', 'require', 'fetch', compiled)(loaded.exports, requireMock, fetchMock);
    return {load: loaded.exports.default, document: requireMock('./getPageDocument').default, global: requireMock('./getGlobalData').default, requests, redirects};
}

test('loads the final slug with its collection cache tag and metadata', async () => {
    const page = {id: 1, slug: 'story'};
    const {load, requests} = setup([{body: {docs: [page]}}]);
    const result = await load({collection: 'news', slug: 'story'});
    assert.equal(result.data, page);
    assert.deepEqual(result.meta, {title: 'metadata'});
    assert.equal(result.isPreview, false);
    assert.match(requests[0].url, /\/api\/news\/.*story.*depth=2/);
    assert.deepEqual(requests[0].options.next.tags, ['news_']);
    assert.equal(requests.length, 1);
});

test('missing pages attempt a redirect before returning 404', async () => {
    for (const response of [{body: {docs: []}}]) {
        const {load, redirects} = setup([response]);
        await assert.rejects(load({collection: 'pages', slug: 'missing', redirectSlug: ['parent', 'missing']}), /404/);
        assert.deepEqual(redirects, [['parent', 'missing']]);
    }
});

test('modals respect dates and populated or numeric page references', async () => {
    for (const reference of [7, {slug: 'home'}]) {
        const active = {pages: [reference]};
        const {load, requests} = setup([
            {body: {docs: [{id: 7, slug: 'home'}]}},
            {body: {docs: [
                {startShowing: '2999-01-01', pages: [7]},
                {stopShowing: '2000-01-01', pages: [7]},
                {pages: [99]},
                active,
            ]}},
        ]);
        assert.equal((await load({collection: 'pages', slug: 'home', includeModal: true})).modal, active);
        assert.equal(requests[1].options.cache, 'force-cache');
        assert.equal(requests[1].options.next.revalidate, 300);
    }
});

test('metadata and rendering share document URLs and cache options in public and preview requests', async () => {
    for (const preview of [false, true]) {
        const {load, document, requests} = setup([
            {body: {docs: [{id: 1, slug: 'a & b'}]}},
            {body: {docs: [{id: 1, slug: 'a & b'}]}},
        ], preview);
        await document('news', 'a & b');
        await load({collection: 'news', slug: 'a & b', searchParams: preview ? {draft: 'true'} : undefined});
        assert.deepEqual(requests[0], requests[1]);
        assert.equal(requests[0].options.cache, preview ? 'no-store' : 'force-cache');
        if (!preview) assert.equal(requests[0].options.next.revalidate, 3600);
    }
});

test('global fetches share URLs and cache policy with metadata', async () => {
    for (const preview of [false, true]) {
        const api = setup([{body: {}}, {body: {}}], preview);
        await api.global('site-options');
        await api.global('site-options', preview);
        assert.deepEqual(api.requests[0], api.requests[1]);
        assert.deepEqual(api.requests[0].options, preview ? {cache: 'no-store'} : {
            cache: 'force-cache', next: {tags: ['siteOptions_'], revalidate: 3600},
        });
    }
});

test('upstream document errors remain errors rather than missing content', async () => {
    const {load, redirects} = setup([{status: 500}]);
    await assert.rejects(load({collection: 'pages', slug: 'home'}), /Failed to fetch pages\/home: 500/);
    assert.deepEqual(redirects, []);
});

test('an unavailable modal endpoint does not prevent page rendering', async () => {
    const {load} = setup([{body: {docs: [{id: 7, slug: 'home'}]}}, {status: 500}]);
    assert.equal((await load({collection: 'pages', slug: 'home', includeModal: true})).modal, undefined);
});
