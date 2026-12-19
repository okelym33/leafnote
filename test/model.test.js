import test from 'node:test';
import assert from 'node:assert/strict';
import { empty, upsert, remove, validate, select, tagsFrom } from '../public/model.js';
const note = (id, title, body = '', tags = []) => ({ id, title, body, tags });
test('create, edit and delete preserve immutable state and creation time', () => {
  const a = empty(); const b = upsert(a, note('one', ' Title ', 'Body'), 100);
  assert.equal(a.notes.length, 0); assert.equal(b.notes[0].title, 'Title');
  const c = upsert(b, { ...b.notes[0], body: 'Updated' }, 200);
  assert.equal(c.notes[0].createdAt, 100); assert.equal(c.notes[0].updatedAt, 200); assert.equal(c.revision, 2);
  assert.equal(remove(c, 'one').notes.length, 0);
});
test('search combines terms, tags, archive and pin filters', () => {
  let data = upsert(empty(), note('one', 'English 中文', 'tea', ['work']), 100);
  data = upsert(data, { ...note('two', 'Other'), pinned: true }, 200);
  assert.equal(select(data)[0].id, 'two');
  assert.equal(select(data, { query: '中文 TEA work' }).length, 1);
  assert.equal(select(data, { tag: 'work' }).length, 1);
  data = upsert(data, { ...data.notes.find(n => n.id === 'one'), archived: true }, 300);
  assert.equal(select(data).length, 1); assert.equal(select(data, { archived: true }).length, 1);
});
test('backup validation rejects duplicate IDs, malformed fields and oversized content', () => {
  const data = upsert(empty(), note('one', 'Test'), 100);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(data))), data);
  for (const invalid of [{ ...data, version: 2 }, { ...data, notes: [...data.notes, ...data.notes] }, { ...data, notes: [{ ...data.notes[0], body: 'x'.repeat(100001) }] }, { ...data, notes: [{ ...data.notes[0], id: '<script>' }] }]) assert.throws(() => validate(invalid), /invalidBackup/);
  assert.throws(() => upsert(empty(), note('a', ' ', ' ')), /emptyNote/);
  assert.deepEqual(tagsFrom('work, work，生活'), ['work', '生活']);
});
