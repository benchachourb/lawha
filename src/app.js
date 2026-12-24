import { swap } from '../assets/moves.js';
import { $, el, icon, start, store } from '../assets/base.js';
import { add, clean, COLUMNS, isLate, move, PRIORITIES, remove, rename } from './board.js';

const TEXTS = {
  ar: { title: 'لوحة', heading: 'ماذا بقي عليك اليوم؟', task: 'مهمة جديدة…', priority: 'الأولوية', due: 'آخر أجل', add: 'إضافة', search: 'بحث…', undo: 'تراجع', todo: 'للإنجاز', doing: 'قيد العمل', done: 'منجزة', high: 'مهمة', normal: 'عادية', low: 'ثانوية', edit: 'تعديل', remove: 'حذف', next: 'نقل إلى', late: 'متأخرة', finished: 'منجزة من', note: 'اسحب البطاقات بين الأعمدة أو استعمل الأزرار. تُحفظ المهام في هذا المتصفح فقط.', samples: ['تصميم الصفحة الرئيسية', 'كتابة الاختبارات', 'مراجعة قاعدة البيانات', 'نشر النسخة الأولى', 'تجهيز الشعار'] },
  en: { title: 'Lawha', heading: 'What is left to do today?', task: 'New task…', priority: 'Priority', due: 'Due date', add: 'Add', search: 'Search…', undo: 'Undo', todo: 'To do', doing: 'In progress', done: 'Done', high: 'High', normal: 'Normal', low: 'Low', edit: 'Edit', remove: 'Delete', next: 'Move to', late: 'Late', finished: 'done of', note: 'Drag cards between columns or use the buttons. Tasks are saved in this browser only.', samples: ['Design the home page', 'Write the tests', 'Review the database', 'Ship the first version', 'Prepare the logo'] },
};
const newId = () => [...crypto.getRandomValues(new Uint32Array(2))].join('-');
const localDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let t, lang, tasks = clean(store.get('lawha', null)), history = [], query = '', dragged = null;

function change(next) { if (next === tasks) return; history = [...history.slice(-49), tasks]; tasks = next; store.set('lawha', tasks); draw(); }

const focusOn = (id) => document.querySelector(`[data-id="${id}"] button`)?.focus(); // the board is redrawn after every change

function card(task) {
  const others = COLUMNS.filter((c) => c !== task.column), late = isLate(task, localDay(new Date()));
  const text = el('p', { textContent: task.text, dir: 'auto' });
  const edit = () => {
    const input = el('input', { value: task.text, maxLength: 200, 'aria-label': t.edit, dir: 'auto' });
    const close = (save) => { const next = save && input.value.trim(); input.onblur = null; if (next && next !== task.text) change(rename(tasks, task.id, next)); else input.replaceWith(text); };
    input.onkeydown = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { close(e.key === 'Enter'); focusOn(task.id); } };
    input.onblur = () => close(true);
    text.replaceWith(input); input.select();
  };
  return el('article', { className: 'card task', draggable: true, 'data-id': task.id,
    ondragstart: (e) => { dragged = task.id; e.dataTransfer.setData('text/plain', task.text); }, ondragend: () => { dragged = null; },
    ondrop: (e) => { if (!dragged) return; e.preventDefault(); e.stopPropagation(); change(move(tasks, dragged, task.column, task.id)); } },
  text,
  el('div', { className: 'row small muted' }, el('span', { className: task.priority, textContent: t[task.priority] }), task.due && el('span', { className: late ? 'late' : '' }, late && icon('clock'), `${late ? `${t.late}: ` : ''}${new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' }).format(new Date(`${task.due}T12:00`))}`)),
  el('div', { className: 'row small' }, others.map((c) => el('button', { type: 'button', textContent: t[c], 'aria-label': `${t.next} ${t[c]}: ${task.text}`, onclick: () => { change(move(tasks, task.id, c)); focusOn(task.id); } })),
    el('button', { type: 'button', 'aria-label': `${t.edit}: ${task.text}`, onclick: edit }, icon('pen')),
    el('button', { type: 'button', 'aria-label': `${t.remove}: ${task.text}`, onclick: () => change(remove(tasks, task.id)) }, icon('trash'))));
}

function draw() {
  const shown = tasks.filter((x) => x.text.toLowerCase().includes(query.toLowerCase()));
  swap($('#board'), COLUMNS.map((column) => {
    const mine = shown.filter((x) => x.column === column);
    const box = el('section', { className: 'column', ondragover: (e) => { if (dragged) { e.preventDefault(); box.classList.add('over'); } }, ondragleave: () => box.classList.remove('over'),
      ondrop: (e) => { if (!dragged) return; e.preventDefault(); change(move(tasks, dragged, column)); } }, el('h2', { textContent: `${t[column]} (${mine.length})` }), mine.map(card));
    return box;
  }));
  $('#progress').textContent = `${tasks.filter((x) => x.column === 'done').length} ${t.finished} ${tasks.length}`;
  $('#undo').disabled = !history.length;
}

$('#add').addEventListener('submit', (e) => { e.preventDefault(); change(add(tasks, Object.fromEntries(new FormData(e.target)), newId())); e.target.reset(); e.target.elements.text.focus(); });
$('#search').addEventListener('input', (e) => { query = e.target.value; draw(); });
$('#undo').addEventListener('click', () => { tasks = history.pop(); store.set('lawha', tasks); draw(); });
start(TEXTS, (texts, l) => {
  t = texts; lang = l;
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return localDay(d); };
  tasks ??= t.samples.map((text, i) => ({ id: newId(), text, column: ['doing', 'todo', 'todo', 'todo', 'done'][i], priority: ['high', 'normal', 'high', 'normal', 'low'][i], due: [day(1), day(4), day(-1), day(9), ''][i] }));
  const chosen = $('#add').elements.priority.value || 'normal';
  $('#add').elements.priority.replaceChildren(...PRIORITIES.map((p) => el('option', { value: p, textContent: t[p], selected: p === chosen, defaultSelected: p === 'normal' })));
  $('#add').elements.priority.value = chosen;
  $('#add').elements.text.placeholder = t.task; $('#search').placeholder = t.search;
  draw();
}, '../');
