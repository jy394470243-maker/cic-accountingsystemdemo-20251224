/**
 * 任務狀態更新工具
 * 使用方法：
 * node update-task.js T001 completed
 * node update-task.js T001 inProgress
 */

const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(__dirname, 'TASKS.json');

// 讀取任務文件
function loadTasks() {
  try {
    const data = fs.readFileSync(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('無法讀取 TASKS.json:', error.message);
    process.exit(1);
  }
}

// 儲存任務文件
function saveTasks(tasks) {
  try {
    // 更新狀態摘要
    const statusSummary = {
      total: tasks.tasks.length,
      pending: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0
    };

    tasks.tasks.forEach(task => {
      if (statusSummary.hasOwnProperty(task.status)) {
        statusSummary[task.status]++;
      }
    });

    tasks.statusSummary = statusSummary;
    tasks.lastUpdated = new Date().toISOString().split('T')[0];

    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
    console.log('✓ 任務狀態已更新');
  } catch (error) {
    console.error('無法儲存 TASKS.json:', error.message);
    process.exit(1);
  }
}

// 更新任務狀態
function updateTaskStatus(taskId, newStatus) {
  const validStatuses = ['pending', 'inProgress', 'completed', 'cancelled'];
  
  if (!validStatuses.includes(newStatus)) {
    console.error(`錯誤：無效的狀態 "${newStatus}"`);
    console.error(`有效的狀態：${validStatuses.join(', ')}`);
    process.exit(1);
  }

  const tasks = loadTasks();
  const task = tasks.tasks.find(t => t.id === taskId);

  if (!task) {
    console.error(`錯誤：找不到任務 "${taskId}"`);
    process.exit(1);
  }

  const oldStatus = task.status;
  task.status = newStatus;
  saveTasks(tasks);

  console.log(`✓ ${taskId} (${task.title})`);
  console.log(`  狀態: ${oldStatus} → ${newStatus}`);
}

// 顯示任務狀態摘要
function showSummary() {
  const tasks = loadTasks();
  const summary = tasks.statusSummary;

  console.log('\n=== 任務狀態摘要 ===');
  console.log(`總數: ${summary.total}`);
  console.log(`待處理: ${summary.pending}`);
  console.log(`進行中: ${summary.inProgress}`);
  console.log(`已完成: ${summary.completed}`);
  console.log(`已取消: ${summary.cancelled}`);
  console.log(`完成率: ${((summary.completed / summary.total) * 100).toFixed(1)}%`);
  console.log('');
}

// 列出所有任務
function listTasks(filterStatus = null) {
  const tasks = loadTasks();
  let filteredTasks = tasks.tasks;

  if (filterStatus) {
    filteredTasks = tasks.tasks.filter(t => t.status === filterStatus);
  }

  console.log(`\n=== ${filterStatus ? filterStatus.toUpperCase() : '所有'} 任務 ===\n`);
  
  filteredTasks.forEach(task => {
    const statusIcon = {
      'pending': '⏳',
      'inProgress': '🔄',
      'completed': '✅',
      'cancelled': '❌'
    }[task.status] || '❓';

    console.log(`${statusIcon} ${task.id}: ${task.title}`);
    console.log(`   狀態: ${task.status} | 優先級: ${task.priority} | 預計工時: ${task.estimatedHours}h`);
    if (task.dependencies.length > 0) {
      console.log(`   依賴: ${task.dependencies.join(', ')}`);
    }
    console.log('');
  });
}

// 主程式
const args = process.argv.slice(2);

if (args.length === 0) {
  showSummary();
  console.log('使用方法：');
  console.log('  node update-task.js [taskId] [status]  - 更新任務狀態');
  console.log('  node update-task.js summary            - 顯示狀態摘要');
  console.log('  node update-task.js list [status]      - 列出任務');
  console.log('');
  console.log('範例：');
  console.log('  node update-task.js T001 completed');
  console.log('  node update-task.js T001 inProgress');
  console.log('  node update-task.js list completed');
  process.exit(0);
}

if (args[0] === 'summary') {
  showSummary();
} else if (args[0] === 'list') {
  listTasks(args[1] || null);
} else if (args.length === 2) {
  updateTaskStatus(args[0], args[1]);
  showSummary();
} else {
  console.error('錯誤：參數不正確');
  console.error('使用方法：node update-task.js [taskId] [status]');
  process.exit(1);
}




