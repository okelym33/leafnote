import { empty, validate, upsert, remove, select, tagsFrom } from './model.js';
const $ = id => document.getElementById(id);
const KEY = 'leafnote.v1';
let lang = 'zh-TW';
try { lang = localStorage.getItem('leafnote.lang') === 'en' ? 'en' : 'zh-TW'; } catch {}
const words = {
  en: { new: '+ New note', all: 'All notes', pinned: 'Pinned', archive: 'Archive', tags: 'TAGS', local: 'Stored in this browser only', backupHint: 'Export a backup regularly. Keep your thoughts yours.', export: 'Export backup', import: 'Import backup', offline: 'Local storage · No account', emptyTitle: 'A place for your next thought.', emptyHint: 'Create your first note or explore with sample notes.', sample: 'Load sample notes', footer: 'Your thoughts. Your own pace.', edit: 'NOTE EDITOR', close: 'Close', title: 'Title', body: 'Content (plain text)', tagInput: 'Tags, separated by commas', pin: 'Pin this note', save: 'Save note', cancel: 'Cancel', confirm: 'Confirm', search: 'Search thoughts, tags or snippets…', count: n => `${n} ${n === 1 ? "note" : "notes"} in this view`, untitled: 'Untitled', editAction: 'Edit', archiveAction: 'Archive', restore: 'Restore', delete: 'Delete', deleteAsk: 'Delete this note permanently? Export a backup first if needed.', importAsk: 'Replace all current notes with this backup? Export your current notes before continuing.', discard: 'Discard your unsaved changes?', saved: 'Saved in this browser.', imported: 'Backup restored.', exported: 'Backup downloaded.', conflict: 'Another tab changed these notes. Your draft is preserved; close the editor and reopen the note to use the latest version.', invalidBackup: 'Invalid backup. Nothing was changed.', emptyNote: 'Add a title or some content.', storageError: 'Browser storage is unavailable, full, or unreadable. Export your notes if possible. No new changes were saved.', tooLarge: 'Backup must be smaller than 4 MB.', tagLimit: 'Use up to 20 tags, each at most 40 characters.', deleted: 'Note deleted.', sampleTitle: 'A quieter workspace', sampleBody: 'One thought at a time.\n\nCapture ideas here, find them with tags, and export a backup whenever you need.\n\nThis is a sample note.', sample2: 'This week, in small steps', sample2Body: '☐ Finish one meaningful thing\n☐ Make room for a new idea\n☐ Back up my notebook', sample3: 'Things worth keeping', sample3Body: 'A good sentence. A useful question. A plan for tomorrow.\n\nYour notes stay in this browser. No account or cloud connection is required.', noResults: 'No notes match this view.', loadError: 'Stored notes could not be read. Existing storage will not be overwritten. Use a different browser profile or repair the storage before saving.' },
  'zh-TW': { new: '＋ 新筆記', all: '所有筆記', pinned: '釘選', archive: '封存', tags: '標籤', local: '僅儲存在此瀏覽器', backupHint: '定期匯出備份，保留你的想法。', export: '匯出備份', import: '匯入備份', offline: '本機儲存 · 不需帳號', emptyTitle: '讓下一個想法，有個位置。', emptyHint: '建立第一則筆記，或載入範例探索功能。', sample: '載入範例筆記', footer: '你的資料，你的節奏。', edit: '筆記編輯器', close: '關閉', title: '標題', body: '內容（純文字）', tagInput: '標籤，以逗號分隔', pin: '釘選筆記', save: '儲存筆記', cancel: '取消', confirm: '確認', search: '搜尋想法、標籤或片段…', count: n => `此檢視共 ${n} 則筆記`, untitled: '未命名', editAction: '編輯', archiveAction: '封存', restore: '還原', delete: '刪除', deleteAsk: '永久刪除此筆記？如有需要，請先匯出備份。', importAsk: '以此備份取代所有目前筆記？繼續前請先匯出現有筆記。', discard: '放棄尚未儲存的變更？', saved: '已儲存在此瀏覽器。', imported: '已還原備份。', exported: '已下載備份。', conflict: '其他分頁已修改筆記。草稿已保留；請關閉編輯器並重新開啟筆記，取得最新版本。', invalidBackup: '備份格式無效，未變更任何資料。', emptyNote: '請填寫標題或內容。', storageError: '瀏覽器儲存空間無法使用、已滿或無法讀取。請盡可能匯出備份；新變更未儲存。', tooLarge: '備份必須小於 4 MB。', tagLimit: '最多 20 個標籤，每個最多 40 個字元。', deleted: '已刪除筆記。', sampleTitle: '留一點空白給想法', sampleBody: '一次，記下一個想法。\n\n把靈感留在這裡，用標籤整理，需要時隨時匯出備份。\n\n這是一則範例筆記。', sample2: '這週的小步前進', sample2Body: '☐ 完成一件有意義的事\n☐ 為新想法留點空間\n☐ 備份我的筆記', sample3: '值得留下的片段', sample3Body: '一句好話、一個好問題，還有明天的計畫。\n\n筆記只儲存在此瀏覽器，不需要帳號或雲端連線。', noResults: '此檢視沒有符合的筆記。', loadError: '無法讀取既有筆記。系統不會覆寫原儲存資料；請更換瀏覽器設定檔或修復儲存資料後再使用。' }
};
const t = key => words[lang][key] ?? key;
let state = empty(), raw = null, loadFailed = false, view = 'all', tag = '', editing = null, editorRevision = 0, draft = '';
function read() { const value = localStorage.getItem(KEY); return { raw: value, state: value ? validate(JSON.parse(value)) : empty() }; }
try { ({ raw, state } = read()); } catch { loadFailed = true; }
function message(text) { $('message').textContent = text; }
function commit(next) {
  if (loadFailed) throw new Error('storageError');
  if (localStorage.getItem(KEY) !== raw) throw new Error('conflict');
  const serialized = JSON.stringify(validate(next));
  if (new TextEncoder().encode(serialized).length >= 4000000) throw new Error('tooLarge');
  try { localStorage.setItem(KEY, serialized); } catch { throw new Error('storageError'); }
  state = next; raw = serialized; render();
}
function element(tagName, className, text) { const el = document.createElement(tagName); if (className) el.className = className; if (text !== undefined) el.textContent = text; return el; }
function action(text, fn) { const btn = element('button', '', text); btn.type = 'button'; btn.onclick = () => { try { fn(); } catch (e) { message(t(e.message)); } }; return btn; }
function ask(text, callback) { $('confirm-text').textContent = text; $('confirm').showModal(); $('yes-confirm').onclick = () => { $('confirm').close(); try { callback(); } catch (e) { message(t(e.message)); } }; }
$('cancel-confirm').onclick = () => $('confirm').close();
function render() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $('lang').textContent = lang === 'en' ? '繁體中文' : 'English';
  $('search').placeholder = t('search'); $('search').setAttribute('aria-label', t('search'));
  $('heading').textContent = tag ? `# ${tag}` : t(view === 'all' ? 'all' : view === 'pinned' ? 'pinned' : 'archive');
  document.querySelectorAll('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === view && !tag));
  const tags = [...new Set(state.notes.filter(n => !n.archived).flatMap(n => n.tags))].sort();
  $('tags').replaceChildren(...tags.map(label => { const btn = action(`# ${label}`, () => { tag = tag === label ? '' : label; view = 'all'; render(); }); btn.classList.toggle('active', tag === label); return btn; }));
  const notes = select(state, { query: $('search').value, archived: view === 'archive', pinned: view === 'pinned', tag });
  $('count').textContent = t('count')(notes.length);
  $('empty').hidden = notes.length > 0;
  $('sample').hidden = state.notes.length > 0;
  if (!notes.length && state.notes.length) $('empty').querySelector('p').textContent = t('noResults');
  $('notes').replaceChildren(...notes.map(n => {
    const card = element('article', `note${n.pinned ? ' pinned' : ''}`);
    const top = element('div', 'note-top'); top.append(element('span', '', new Date(n.updatedAt).toLocaleDateString(lang)), element('span', '', n.pinned ? '◆' : '○'));
    const tags = element('div', 'tag-list'); tags.append(...n.tags.map(tag => element('span', 'tag', `#${tag}`)));
    const actions = element('div', 'note-actions');
    actions.append(action(t('editAction'), () => openEditor(n)), action(t(n.archived ? 'restore' : 'archiveAction'), () => commit(upsert(state, { ...n, archived: !n.archived }))), action(t('delete'), () => ask(t('deleteAsk'), () => { commit(remove(state, n.id)); message(t('deleted')); })));
    card.append(top, element('h2', '', n.title || t('untitled')), element('p', 'excerpt', n.body.length > 190 ? n.body.slice(0, 190) + '…' : n.body), tags, actions); return card;
  }));
  if (loadFailed) message(t('loadError'));
}
function snapshot() { return JSON.stringify([$ ('title').value, $('body').value, $('tag-input').value, $('pin').checked]); }
function openEditor(note) {
  editing = note?.id ?? crypto.randomUUID(); editorRevision = state.revision;
  $('title').value = note?.title ?? ''; $('body').value = note?.body ?? ''; $('tag-input').value = note?.tags.join(', ') ?? ''; $('pin').checked = note?.pinned ?? false;
  $('editor-error').textContent = ''; draft = snapshot(); $('editor').showModal(); $('title').focus();
}
function closeEditor() { if (snapshot() !== draft) ask(t('discard'), () => $('editor').close()); else $('editor').close(); }
$('close').onclick = closeEditor;
$('editor').addEventListener('cancel', e => { e.preventDefault(); closeEditor(); });
$('new').onclick = () => openEditor();
$('form').onsubmit = e => {
  e.preventDefault();
  try {
    if (state.revision !== editorRevision) throw new Error('conflict');
    const tags = tagsFrom($('tag-input').value);
    if (tags.length > 20 || tags.some(t => t.length > 40)) throw new Error('tagLimit');
    commit(upsert(state, { id: editing, title: $('title').value, body: $('body').value, tags, pinned: $('pin').checked }));
    $('editor').close(); message(t('saved'));
  } catch (e) { $('editor-error').textContent = t(e.message); }
};
$('lang').onclick = () => { lang = lang === 'en' ? 'zh-TW' : 'en'; try { localStorage.setItem('leafnote.lang', lang); } catch {} message(''); render(); };
$('search').oninput = render;
document.querySelectorAll('[data-view]').forEach(btn => btn.onclick = () => { view = btn.dataset.view; tag = ''; render(); });
$('sample').onclick = () => { try { let next = state; for (const [title, body, tags] of [[t('sampleTitle'), t('sampleBody'), ['ideas']], [t('sample2'), t('sample2Body'), ['weekly']], [t('sample3'), t('sample3Body'), ['ideas', 'life']]]) next = upsert(next, { id: crypto.randomUUID(), title, body, tags, pinned: next.notes.length === 0 }); commit(next); } catch (e) { message(t(e.message)); } };
$('export').onclick = () => {
  if (loadFailed) { message(t('loadError')); return; }
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  const a = element('a'); a.href = url; a.download = `leafnote-backup-${Date.now()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); message(t('exported'));
};
$('import').onclick = () => { $('file').value = ''; $('file').click(); };
$('file').onchange = async () => {
  try {
    const file = $('file').files[0]; if (!file) return;
    if (file.size >= 4000000) throw new Error('tooLarge');
    let imported; try { imported = validate(JSON.parse(await file.text())); } catch { throw new Error('invalidBackup'); }
    ask(t('importAsk'), () => { commit({ ...imported, revision: state.revision + 1 }); message(t('imported')); });
  } catch (e) { message(t(e.message)); }
};
window.addEventListener('storage', e => { if (e.key === KEY) { try { ({ raw, state } = read()); loadFailed = false; render(); if ($('editor').open) message(t('conflict')); } catch { loadFailed = true; message(t('loadError')); } } });
window.addEventListener('beforeunload', e => { if ($('editor').open && snapshot() !== draft) { e.preventDefault(); e.returnValue = ''; } });
render();
