#!/usr/bin/env node

const { addTask, completeTask, deleteTask, getTasks, getStats } = require('./store');

const args = process.argv.slice(2);
const command = args[0];

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
};

function priorityColor(priority) {
  if (priority === 'high') return COLORS.red;
  if (priority === 'medium') return COLORS.yellow;
  return COLORS.dim;
}

function printTasks(tasks) {
  if (tasks.length === 0) {
    console.log(`\n  ${COLORS.dim}No tasks found.${COLORS.reset}\n`);
    return;
  }

  console.log('');
  tasks.forEach((task) => {
    const status = task.completed
      ? `${COLORS.green}[done]${COLORS.reset}`
      : `${priorityColor(task.priority)}[${task.priority}]${COLORS.reset}`;
    const title = task.completed
      ? `${COLORS.dim}${task.title}${COLORS.reset}`
      : task.title;
    console.log(`  ${status} ${title} ${COLORS.dim}(${task.id})${COLORS.reset}`);
  });
  console.log('');
}

function printHelp() {
  console.log(`
${COLORS.bold}Task Manager${COLORS.reset} - A simple CLI task manager

${COLORS.cyan}Usage:${COLORS.reset}
  node src/cli.js <command> [options]

${COLORS.cyan}Commands:${COLORS.reset}
  add <title> [--priority high|medium|low]   Add a new task
  list [--filter all|pending|done]           List tasks
  done <id>                                  Mark a task as complete
  delete <id>                                Delete a task
  stats                                      Show task statistics
  help                                       Show this help message

${COLORS.cyan}Examples:${COLORS.reset}
  node src/cli.js add "Buy groceries" --priority high
  node src/cli.js list --filter pending
  node src/cli.js done abc123
  node src/cli.js stats
`);
}

function parseFlag(flag) {
  const index = args.indexOf(flag);
  if (index === -1) return null;
  return args[index + 1] || null;
}

switch (command) {
  case 'add': {
    const title = args[1];
    if (!title) {
      console.log(`${COLORS.red}Error: Please provide a task title.${COLORS.reset}`);
      console.log(`  Usage: node src/cli.js add "Task title" [--priority high|medium|low]`);
      process.exit(1);
    }
    const priority = parseFlag('--priority') || 'medium';
    if (!['high', 'medium', 'low'].includes(priority)) {
      console.log(`${COLORS.red}Error: Priority must be high, medium, or low.${COLORS.reset}`);
      process.exit(1);
    }
    const task = addTask(title, priority);
    console.log(`\n  ${COLORS.green}+${COLORS.reset} Added: "${task.title}" ${COLORS.dim}(${task.id})${COLORS.reset}\n`);
    break;
  }

  case 'list': {
    const filter = parseFlag('--filter') || 'all';
    const tasks = getTasks(filter);
    console.log(`${COLORS.bold}  Tasks (${filter}):${COLORS.reset}`);
    printTasks(tasks);
    break;
  }

  case 'done': {
    const id = args[1];
    if (!id) {
      console.log(`${COLORS.red}Error: Please provide a task ID.${COLORS.reset}`);
      process.exit(1);
    }
    const task = completeTask(id);
    if (!task) {
      console.log(`${COLORS.red}Error: Task not found.${COLORS.reset}`);
      process.exit(1);
    }
    console.log(`\n  ${COLORS.green}✓${COLORS.reset} Completed: "${task.title}"\n`);
    break;
  }

  case 'delete': {
    const id = args[1];
    if (!id) {
      console.log(`${COLORS.red}Error: Please provide a task ID.${COLORS.reset}`);
      process.exit(1);
    }
    const task = deleteTask(id);
    if (!task) {
      console.log(`${COLORS.red}Error: Task not found.${COLORS.reset}`);
      process.exit(1);
    }
    console.log(`\n  ${COLORS.red}x${COLORS.reset} Deleted: "${task.title}"\n`);
    break;
  }

  case 'stats': {
    const stats = getStats();
    console.log(`
${COLORS.bold}  Task Statistics:${COLORS.reset}
  ─────────────────────
  Total:     ${stats.total}
  Completed: ${COLORS.green}${stats.completed}${COLORS.reset}
  Pending:   ${COLORS.yellow}${stats.pending}${COLORS.reset}

  ${COLORS.bold}Pending by Priority:${COLORS.reset}
  High:   ${COLORS.red}${stats.byPriority.high}${COLORS.reset}
  Medium: ${COLORS.yellow}${stats.byPriority.medium}${COLORS.reset}
  Low:    ${COLORS.dim}${stats.byPriority.low}${COLORS.reset}
`);
    break;
  }

  case 'help':
  default:
    printHelp();
    break;
}
