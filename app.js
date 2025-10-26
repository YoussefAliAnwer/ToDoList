function todayISO(){ const d=new Date(); d.setHours(0,0,0,0); return d.toISOString().slice(0,10); }

const initialTasks = [
  { id: 1, title: "Design new landing page", tag: "Work", date: todayISO(), priority: "Medium", status: "To Do", starred: true, done: false },
  { id: 2, title: "Buy groceries", tag: "Personal", date: todayISO(), priority: "Low", status: "To Do", starred: false, done: false }
];

let tasks = [...initialTasks];
let listMode = "My Day";
let viewFilter = "All";

const listsEl = document.getElementById('lists');
const statsMeta = document.getElementById('statsMeta');
const listTitle = document.getElementById('listTitle');
const headerIcon = document.getElementById('headerIcon');
const modalBackdrop = document.getElementById('modalBackdrop');
const openAdd = document.getElementById('openAdd');
const cancelAdd = document.getElementById('cancelAdd');
const addForm = document.getElementById('addForm');
const tagField = document.getElementById('tagField');
const tagsInput = document.getElementById('tagsInput');
const titleInput = document.getElementById('taskTitle');
const priorityControl = document.getElementById('priorityControl');

const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const progressArea = document.getElementById('progressArea');

const iconMap = {
  "My Day": "img/home.png",
  "Important": "img/star.png",
  "Planned": "img/calendar.png",
  "All Tasks": "img/task-done.png"
};

// nav and seg handlers
document.querySelectorAll('.nav button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    listMode = btn.dataset.mode;
    listTitle.textContent = listMode;
    headerIcon.src = iconMap[listMode];
    render();
  });
});

document.querySelectorAll('.seg').forEach(s => {
  s.addEventListener('click', () => {
    document.querySelectorAll('.seg').forEach(x=>x.classList.remove('active'));
    s.classList.add('active');
    viewFilter = s.dataset.view;
    render();
  });
});

// open/close modal
openAdd.addEventListener('click', ()=>{ modalBackdrop.style.display='flex'; titleInput.focus(); });
cancelAdd.addEventListener('click', ()=>{ closeModal(); });
modalBackdrop.addEventListener('click', (e)=>{ if(e.target===modalBackdrop){ closeModal(); } });

function closeModal(){
  modalBackdrop.style.display='none';
  addForm.reset();
  clearTags();
  setPriority('Medium');
}

// priority control
function setPriority(p){
  document.querySelectorAll('.prio-btn').forEach(b => {
    if(b.dataset.pr === p) b.classList.add('selected'); else b.classList.remove('selected');
  });
}
priorityControl.addEventListener('click', (e)=>{
  const btn = e.target.closest('.prio-btn');
  if(!btn) return;
  setPriority(btn.dataset.pr);
});

// tags management
let tags = [];
function renderTags(){
  Array.from(tagsInput.children).forEach(ch => {
    if(ch.tagName.toLowerCase() !== 'input') ch.remove();
  });
  tags.forEach((t, idx) => {
    const chip = document.createElement('span');
    chip.className = 'tag-chip';
    chip.textContent = t;
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.innerHTML = '×';
    removeBtn.addEventListener('click', ()=>{ tags.splice(idx,1); renderTags(); });
    chip.appendChild(removeBtn);
    tagsInput.insertBefore(chip, tagField);
  });
  const helper = document.getElementById('tagsHelper');
  if(helper) helper.textContent = `Tags: ${tags.length}/6`;
}
function clearTags(){ tags = []; renderTags(); }

tagField.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter'){
    e.preventDefault();
    const v = tagField.value.trim();
    if(!v) return;
    if(tags.length >= 6){ alert('Max 6 tags'); tagField.value=''; return; }
    if(tags.includes(v)) { tagField.value=''; return; }
    tags.push(v);
    tagField.value='';
    renderTags();
  }
  if(e.key === 'Escape') { tagField.value=''; }
});

// Title Enter / Shift+Enter behavior
titleInput.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter'){
    e.preventDefault();
    const stayOpen = e.shiftKey;
    if(stayOpen){
      tryAddTask(true);
    } else {
      tryAddTask(false);
    }
  }
});

// add form submission
addForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  tryAddTask(false);
});

function tryAddTask(keepOpen){
  const title = document.getElementById('taskTitle').value.trim();
  const desc = document.getElementById('taskDesc').value.trim();
  const date = document.getElementById('taskDate').value;
  const pr = document.querySelector('.prio-btn.selected')?.dataset.pr || 'Medium';
  const status = document.getElementById('taskStatus').value;
  const primaryTag = tags.length ? tags[0] : 'General';
  if(!title) { alert('Please add a title'); document.getElementById('taskTitle').focus(); return; }

  const newTask = {
    id: Date.now(),
    title,
    desc,
    date: date || '',
    tag: primaryTag,
    tags: [...tags],
    priority: pr,
    status,
    starred: false,
    done: false
  };
  tasks.unshift(newTask);
  render();

  if(keepOpen){
    addForm.reset();
    clearTags();
    setPriority('Medium');
    titleInput.focus();
  } else {
    closeModal();
  }
}

function friendlyDate(iso){
  if(!iso) return '';
  const d = new Date(iso);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Today';
  const opts = { month: 'short', day: 'numeric' };
  return d.toLocaleDateString(undefined, opts);
}

function toggleStar(id){ tasks = tasks.map(t => t.id===id ? {...t, starred:!t.starred} : t); render(); }
function toggleDone(id){ tasks = tasks.map(t => t.id===id ? {...t, done:!t.done} : t); render(); }
function deleteTask(id){ if(!confirm('Delete this task?')) return; tasks = tasks.filter(t => t.id!==id); render(); }

function getVisibleTasks(){
  let result = [...tasks];
  if(viewFilter === 'Work') result = result.filter(t => t.tag === 'Work');
  if(viewFilter === 'Personal') result = result.filter(t => t.tag === 'Personal');
  if(listMode === 'Important') result = result.filter(t => t.starred);
  if(listMode === 'My Day') result = result.filter(t => t.date === todayISO());
  return result;
}

/* --------- Progress update ---------
   Show progress ONLY on My Day page.
-------------------------------------*/
function updateProgress(){
  if(!progressArea) return;

  if(listMode !== 'My Day'){
    progressArea.style.display = 'none';
    if(progressBar) progressBar.style.width = '0%';
    if(progressText) progressText.textContent = '';
    return;
  }

  progressArea.style.display = 'flex';

  const visible = getVisibleTasks();
  const total = visible.length;
  const completed = visible.filter(t => t.done).length;
  const pct = total === 0 ? 0 : Math.round((completed/total)*100);

  if(progressBar) progressBar.style.width = pct + '%';
  if(progressText) progressText.textContent = `${completed} of ${total} completed`;
}

/* --------- Render flow --------- */
function render(){
  const total = tasks.length;
  const completed = tasks.filter(t=>t.done).length;
  statsMeta.textContent = `${total} total · ${completed} completed`;
  listTitle.textContent = listMode;
  headerIcon.src = iconMap[listMode];
  listsEl.innerHTML = '';
  getVisibleTasks().forEach(renderCard);

  // update the progress after rendering list
  updateProgress();
}

function renderCard(task){
  const el = document.createElement('div');
  el.className = 'card';
  const left = document.createElement('div');
  left.className = 'left';
  const cb = document.createElement('div');
  cb.className = 'checkbox' + (task.done ? ' done' : '');
  cb.innerHTML = task.done ? '✓' : '';
  cb.addEventListener('click', ()=>{ toggleDone(task.id); render(); });
  left.appendChild(cb);

  const textWrap = document.createElement('div');
  const title = document.createElement('div');
  title.className = 'task-title' + (task.done ? ' completed-title' : '');
  title.textContent = task.title;
  textWrap.appendChild(title);

  const meta = document.createElement('div');
  meta.className = 'task-meta';
  const tagSpan = document.createElement('span');
  tagSpan.className = 'tag';
  tagSpan.textContent = task.tag;
  const dateSpan = document.createElement('span');
  dateSpan.className = 'date-pill';
  dateSpan.textContent = friendlyDate(task.date);
  const prSpan = document.createElement('span');
  prSpan.className = 'small-muted';
  prSpan.textContent = task.priority ? `Priority: ${task.priority}` : '';
  meta.appendChild(tagSpan);
  if(task.date) meta.appendChild(dateSpan);
  meta.appendChild(prSpan);
  textWrap.appendChild(meta);
  left.appendChild(textWrap);

  const right = document.createElement('div');
  right.className = 'right-actions';
  const star = document.createElement('button');
  star.className = 'star' + (task.starred ? ' active' : '');
  star.innerHTML = '★';[]
  star.addEventListener('click', ()=> toggleStar(task.id));
  right.appendChild(star);

  const trash = document.createElement('button');
  trash.className = 'trash';
  trash.innerHTML = '🗑';
  trash.addEventListener('click', ()=> deleteTask(task.id));
  right.appendChild(trash);

  el.appendChild(left);
  el.appendChild(right);
  listsEl.appendChild(el);
}

// initial setup
render();
setPriority('Medium');
renderTags();
