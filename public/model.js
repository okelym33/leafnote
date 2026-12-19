export const empty = () => ({ version: 1, revision: 0, notes: [] });
export function validate(data) {
  if (!data || data.version !== 1 || !Number.isSafeInteger(data.revision) || data.revision < 0 || !Array.isArray(data.notes) || data.notes.length > 2000) throw new Error('invalidBackup');
  const ids = new Set();
  const notes = data.notes.map(n => {
    if (!n || typeof n.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(n.id) || ids.has(n.id) || typeof n.title !== 'string' || n.title.length > 200 || typeof n.body !== 'string' || n.body.length > 100000 || !Array.isArray(n.tags) || n.tags.length > 20 || n.tags.some(tag => typeof tag !== 'string' || !tag || tag.length > 40) || typeof n.pinned !== 'boolean' || typeof n.archived !== 'boolean' || !Number.isSafeInteger(n.createdAt) || !Number.isSafeInteger(n.updatedAt) || n.createdAt < 0 || n.updatedAt < n.createdAt) throw new Error('invalidBackup');
    ids.add(n.id);
    return { id: n.id, title: n.title, body: n.body, tags: [...new Set(n.tags)], pinned: n.pinned, archived: n.archived, createdAt: n.createdAt, updatedAt: n.updatedAt };
  });
  return { version: 1, revision: data.revision, notes };
}
export function tagsFrom(text) {
  return [...new Set(text.split(/[,，]/).map(t => t.trim()).filter(Boolean))];
}
export function upsert(data, input, now = Date.now()) {
  if (!input.title?.trim() && !input.body?.trim()) throw new Error('emptyNote');
  const existing = data.notes.find(n => n.id === input.id);
  const note = { ...existing, ...input, title: input.title.trim(), createdAt: existing?.createdAt ?? now, updatedAt: Math.max(now, existing?.updatedAt ?? 0), pinned: input.pinned ?? existing?.pinned ?? false, archived: input.archived ?? existing?.archived ?? false };
  return validate({ ...data, revision: data.revision + 1, notes: [note, ...data.notes.filter(n => n.id !== input.id)] });
}
export function remove(data, id) {
  return validate({ ...data, revision: data.revision + 1, notes: data.notes.filter(n => n.id !== id) });
}
export function select(data, { query = '', archived = false, tag = '', pinned = false } = {}) {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  return data.notes.filter(n => n.archived === archived && (!pinned || n.pinned) && (!tag || n.tags.includes(tag)) && words.every(w => [n.title, n.body, ...n.tags].join('\n').toLocaleLowerCase().includes(w)))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt || a.id.localeCompare(b.id));
}
