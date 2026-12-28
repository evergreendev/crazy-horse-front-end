const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const compiled = ts.transpileModule(readFileSync('app/lib/search/match.ts', 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017},
}).outputText;
const loaded = {exports: {}};
new Function('exports', compiled)(loaded.exports);
const {rankResults, contentText} = loaded.exports;
const doc = (id, title, content, extra = {}) => ({id, title, doc: {relationTo: 'pages', value: {id, layout: [{content}], ...extra}}});
const docs = [doc(1, 'Museum', 'Native sculpture exhibition'), doc(2, 'Sculpture', 'History'), doc(3, 'Private', 'Secret artifact', {passwordProtect: true})];
test('title ranks above body and all query terms must match', () => {
    assert.deepEqual(rankResults(docs, 'sculpture').map(d => d.id), [2, 1]);
    assert.deepEqual(rankResults(docs, 'native exhibition').map(d => d.id), [1]);
    assert.equal(rankResults(docs, 'native unrelated').length, 0);
});
test('handles transpositions, deletions, insertions, prefixes and accents', () => {
    for (const query of ['sculptrue', 'sculptre', 'sculpturre', 'sculp']) {
        assert.equal(rankResults(docs, query).length, 2, query);
    }
    assert.equal(rankResults([doc(4, 'Café', '')], 'cafe').length, 1);
});
test('excludes protected pages, missing relationships and empty queries', () => {
    assert.equal(rankResults(docs, 'secret').length, 0);
    assert.equal(rankResults(docs, '  ').length, 0);
    assert.equal(rankResults([{id: 5, title: 'Missing', doc: {value: 5}}], 'Missing').length, 0);
});
test('extracts nested rich text without metadata or related page content', () => {
    assert.equal(contentText({password: 'sensitive', id: 'internal', content: {root: {children: [{text: 'Visible'}]}}, parent_page: {title: 'Hidden'}}).trim(), 'Visible');
});
