# Task Manager

A simple, zero-dependency task manager with a CLI and web dashboard. Built with Node.js.

## Features

- **CLI** — Add, complete, delete, and list tasks from your terminal
- **Web Dashboard** — Beautiful UI to manage tasks in your browser
- **Priority Levels** — Organize tasks by high, medium, or low priority
- **Statistics** — Track your productivity at a glance
- **Zero Dependencies** — Uses only Node.js built-in modules

## Quick Start

```bash
# Start the web dashboard
npm start
# Then open http://localhost:3000

# Or use the CLI
node src/cli.js help
```

## CLI Usage

```bash
# Add a task
node src/cli.js add "Buy groceries" --priority high

# List all tasks
node src/cli.js list

# List only pending tasks
node src/cli.js list --filter pending

# Mark a task as done
node src/cli.js done <task-id>

# Delete a task
node src/cli.js delete <task-id>

# View statistics
node src/cli.js stats
```

## Web Dashboard

Start the server and open your browser:

```bash
npm start
# Server runs at http://localhost:3000
```

The dashboard lets you:
- Add new tasks with priority selection
- Mark tasks as complete
- Delete tasks
- Filter by status (All / Pending / Done)
- View stats at a glance

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks?filter=all` | List tasks (filter: all, pending, done) |
| POST | `/api/tasks` | Add a task `{ title, priority }` |
| PUT | `/api/tasks/:id/complete` | Mark task as done |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/stats` | Get task statistics |

## Project Structure

```
├── src/
│   ├── cli.js      # CLI interface
│   ├── server.js   # Web server & dashboard
│   └── store.js    # Data layer (JSON file storage)
├── data/
│   └── tasks.json  # Task data (auto-created)
├── package.json
└── README.md
```

## Configuration

Set the server port via environment variable:

```bash
PORT=8080 npm start
```

## License

MIT
