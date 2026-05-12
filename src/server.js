const http = require('http');
const { getTasks, getStats, addTask, completeTask, deleteTask } = require('./store');

const PORT = process.env.PORT || 3000;

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve({});
      }
    });
  });
}

function sendJSON(res, data, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function getHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Task Manager</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; color: #333; }
    .container { max-width: 700px; margin: 0 auto; padding: 2rem 1rem; }
    h1 { text-align: center; margin-bottom: 0.5rem; color: #2c3e50; }
    .subtitle { text-align: center; color: #7f8c8d; margin-bottom: 2rem; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 2rem; }
    .stat-card { background: white; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .stat-card .number { font-size: 2rem; font-weight: bold; }
    .stat-card .label { color: #7f8c8d; font-size: 0.85rem; }
    .stat-card.completed .number { color: #27ae60; }
    .stat-card.pending .number { color: #f39c12; }
    .add-form { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; }
    .add-form input { flex: 1; padding: 0.75rem; border: 1px solid #ddd; border-radius: 6px; font-size: 1rem; }
    .add-form select { padding: 0.75rem; border: 1px solid #ddd; border-radius: 6px; }
    .add-form button { padding: 0.75rem 1.5rem; background: #3498db; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 1rem; }
    .add-form button:hover { background: #2980b9; }
    .task-list { list-style: none; }
    .task-item { background: white; padding: 1rem; margin-bottom: 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.75rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .task-item.completed { opacity: 0.6; }
    .task-item .title { flex: 1; }
    .task-item.completed .title { text-decoration: line-through; }
    .priority { font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; }
    .priority.high { background: #fee; color: #e74c3c; }
    .priority.medium { background: #fef9e7; color: #f39c12; }
    .priority.low { background: #eee; color: #777; }
    .btn { border: none; padding: 0.4rem 0.7rem; border-radius: 4px; cursor: pointer; font-size: 0.8rem; }
    .btn-done { background: #d4efdf; color: #27ae60; }
    .btn-done:hover { background: #a9dfbf; }
    .btn-del { background: #fadbd8; color: #e74c3c; }
    .btn-del:hover { background: #f1948a; }
    .empty { text-align: center; color: #aaa; padding: 2rem; }
    .filter-bar { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
    .filter-bar button { padding: 0.4rem 1rem; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
    .filter-bar button.active { background: #3498db; color: white; border-color: #3498db; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Task Manager</h1>
    <p class="subtitle">Stay organized, get things done</p>

    <div class="stats" id="stats"></div>

    <div class="add-form">
      <input type="text" id="taskInput" placeholder="What needs to be done?" />
      <select id="prioritySelect">
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="low">Low</option>
      </select>
      <button onclick="addNewTask()">Add</button>
    </div>

    <div class="filter-bar">
      <button class="active" onclick="setFilter('all', this)">All</button>
      <button onclick="setFilter('pending', this)">Pending</button>
      <button onclick="setFilter('done', this)">Done</button>
    </div>

    <ul class="task-list" id="taskList"></ul>
  </div>

  <script>
    let currentFilter = 'all';

    async function fetchTasks() {
      const res = await fetch('/api/tasks?filter=' + currentFilter);
      const tasks = await res.json();
      renderTasks(tasks);
    }

    async function fetchStats() {
      const res = await fetch('/api/stats');
      const stats = await res.json();
      document.getElementById('stats').innerHTML = \`
        <div class="stat-card"><div class="number">\${stats.total}</div><div class="label">Total</div></div>
        <div class="stat-card completed"><div class="number">\${stats.completed}</div><div class="label">Completed</div></div>
        <div class="stat-card pending"><div class="number">\${stats.pending}</div><div class="label">Pending</div></div>
      \`;
    }

    function renderTasks(tasks) {
      const list = document.getElementById('taskList');
      if (tasks.length === 0) {
        list.innerHTML = '<li class="empty">No tasks yet. Add one above!</li>';
        return;
      }
      list.innerHTML = tasks.map(task => \`
        <li class="task-item \${task.completed ? 'completed' : ''}">
          <span class="priority \${task.priority}">\${task.priority}</span>
          <span class="title">\${task.title}</span>
          \${!task.completed ? \`<button class="btn btn-done" onclick="markDone('\${task.id}')">Done</button>\` : ''}
          <button class="btn btn-del" onclick="removeTask('\${task.id}')">Delete</button>
        </li>
      \`).join('');
    }

    async function addNewTask() {
      const input = document.getElementById('taskInput');
      const priority = document.getElementById('prioritySelect').value;
      const title = input.value.trim();
      if (!title) return;
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, priority })
      });
      input.value = '';
      fetchTasks();
      fetchStats();
    }

    async function markDone(id) {
      await fetch('/api/tasks/' + id + '/complete', { method: 'PUT' });
      fetchTasks();
      fetchStats();
    }

    async function removeTask(id) {
      await fetch('/api/tasks/' + id, { method: 'DELETE' });
      fetchTasks();
      fetchStats();
    }

    function setFilter(filter, btn) {
      currentFilter = filter;
      document.querySelectorAll('.filter-bar button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      fetchTasks();
    }

    document.getElementById('taskInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') addNewTask();
    });

    fetchTasks();
    fetchStats();
  </script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, \`http://\${req.headers.host}\`);

  // Serve the web dashboard
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(getHTML());
    return;
  }

  // API: Get tasks
  if (req.method === 'GET' && url.pathname === '/api/tasks') {
    const filter = url.searchParams.get('filter') || 'all';
    sendJSON(res, getTasks(filter));
    return;
  }

  // API: Get stats
  if (req.method === 'GET' && url.pathname === '/api/stats') {
    sendJSON(res, getStats());
    return;
  }

  // API: Add task
  if (req.method === 'POST' && url.pathname === '/api/tasks') {
    const body = await parseBody(req);
    if (!body.title) {
      sendJSON(res, { error: 'Title is required' }, 400);
      return;
    }
    const task = addTask(body.title, body.priority || 'medium');
    sendJSON(res, task, 201);
    return;
  }

  // API: Complete task
  if (req.method === 'PUT' && url.pathname.match(/^\/api\/tasks\/[\w]+\/complete$/)) {
    const id = url.pathname.split('/')[3];
    const task = completeTask(id);
    if (!task) {
      sendJSON(res, { error: 'Task not found' }, 404);
      return;
    }
    sendJSON(res, task);
    return;
  }

  // API: Delete task
  if (req.method === 'DELETE' && url.pathname.match(/^\/api\/tasks\/[\w]+$/)) {
    const id = url.pathname.split('/')[3];
    const task = deleteTask(id);
    if (!task) {
      sendJSON(res, { error: 'Task not found' }, 404);
      return;
    }
    sendJSON(res, task);
    return;
  }

  // 404
  sendJSON(res, { error: 'Not found' }, 404);
});

server.listen(PORT, () => {
  console.log(\`Task Manager running at http://localhost:\${PORT}\`);
  console.log('Press Ctrl+C to stop');
});
