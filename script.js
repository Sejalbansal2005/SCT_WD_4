let tasks = [];
let taskIdCounter = 1;
let currentFilter = 'all';
let editingTaskId = null;

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Add or update task
function addTask() {
  const title = document.getElementById('taskTitle').value.trim();
  const description = document.getElementById('taskDescription').value.trim();
  const date = document.getElementById('taskDate').value;
  const hour = document.getElementById('taskHour').value;
  const minute = document.getElementById('taskMinute').value;
  const ampm = document.getElementById('ampm').value;
  
  if (!title) {
    alert('Please enter a task title');
    return;
  }

  const time = (hour && minute) ? `${hour}:${minute}` : '';
  
  if (editingTaskId) {
    // Update existing task
    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
      task.title = title;
      task.description = description;
      task.date = date;
      task.time = time;
      task.ampm = ampm;
    }
    editingTaskId = null;
    document.getElementById('addBtn').textContent = 'Create Task';
  } else {
    // Create new task
    const task = {
      id: taskIdCounter++,
      title,
      description,
      date,
      time,
      ampm,
      completed: false,
      createdAt: new Date().toISOString()
    };
    tasks.push(task);
  }
  
  clearForm();
  updateDisplay();
}

// Edit task
function editTask(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description;
            document.getElementById('taskDate').value = task.date;
            
            if (task.time) {
                const [hour, minute] = task.time.split(':');
                document.getElementById('taskHour').value = hour;
                document.getElementById('taskMinute').value = minute;
            }
            document.getElementById('ampm').value = task.ampm;
            
            editingTaskId = taskId;
            document.getElementById('addBtn').textContent = 'Update Task';
            
            // Scroll to form
            document.querySelector('.task-form').scrollIntoView({ behavior: 'smooth' });
        }

        // Clear form
        function clearForm() {
            document.getElementById('taskTitle').value = '';
            document.getElementById('taskDescription').value = '';
            document.getElementById('taskDate').value = '';
            document.getElementById('taskHour').value = '';
            document.getElementById('taskMinute').value = '';
            document.getElementById('ampm').value = 'AM';
        }

        // Toggle task completion
        function toggleTask(taskId) {
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = !task.completed;
                updateDisplay();
            }
        }

        // Delete task
        function deleteTask(taskId) {
            if (confirm('Are you sure you want to delete this task?')) {
                tasks = tasks.filter(t => t.id !== taskId);
                if (editingTaskId === taskId) {
                    editingTaskId = null;
                    document.getElementById('addBtn').textContent = 'Create Task';
                    clearForm();
                }
                updateDisplay();
            }
        }

        // Filter tasks
        function filterTasks(filter) {
            currentFilter = filter;
            
            // Update active button
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            event.target.classList.add('active');
            
            updateDisplay();
        }

        // Get filtered tasks
        function getFilteredTasks() {
            if (currentFilter === 'all') return tasks;
            if (currentFilter === 'completed') return tasks.filter(t => t.completed);
            if (currentFilter === 'pending') return tasks.filter(t => !t.completed);
            return tasks;
        }

        // Update the display
        function updateDisplay() {
            const container = document.getElementById('tasksContainer');
            const filteredTasks = getFilteredTasks();
            
            if (filteredTasks.length === 0) {
                const message = currentFilter === 'all' 
                    ? 'No tasks yet' 
                    : `No ${currentFilter} tasks`;
                container.innerHTML = `
                    <div class="empty-state">
                        <h3>${message}</h3>
                        <p>${currentFilter === 'all' ? 'Create your first task to get started!' : 'Try a different filter!'}</p>
                    </div>
                `;
            } else {
                container.innerHTML = filteredTasks.map(task => `
                    <div class="task-item ${task.completed ? 'completed' : ''}">
                        <div class="task-header">
                            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                                   onchange="toggleTask(${task.id})">
                            <div class="task-details">
                                <div class="task-title">${escapeHtml(task.title)}</div>
                                ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                                <div class="task-meta">
                                    ${task.date ? `<span>📅 ${formatDate(task.date)}</span>` : ''}
                                    ${task.time ? `<span>⏰ ${formatTime(task.time, task.ampm)}</span>` : ''}
                                    <span>🕒 Created ${formatRelativeTime(task.createdAt)}</span>
                                </div>
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                            <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                        </div>
                    </div>
                `).join('');
            }
            
            updateStats();
        }

        // Update statistics
        function updateStats() {
            const total = tasks.length;
            const completed = tasks.filter(t => t.completed).length;
            const pending = total - completed;
            
            document.getElementById('totalTasks').textContent = total;
            document.getElementById('completedTasks').textContent = completed;
            document.getElementById('pendingTasks').textContent = pending;
        }

        // Format date for display
        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric' 
            });
        }

        // Format time with AM/PM
        function formatTime(timeString, ampm) {
            if (!timeString) return '';
            return `${timeString} ${ampm}`;
        }

        // Format relative time
        function formatRelativeTime(dateString) {
            const now = new Date();
            const date = new Date(dateString);
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / (1000 * 60));
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            
            if (diffMins < 1) return 'just now';
            if (diffMins < 60) return `${diffMins}m ago`;
            if (diffHours < 24) return `${diffHours}h ago`;
            if (diffDays < 7) return `${diffDays}d ago`;
            return date.toLocaleDateString();
        }

        // Event Listeners
        document.addEventListener('DOMContentLoaded', function() {
            // Handle Enter key in task title
            document.getElementById('taskTitle').addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    addTask();
                }
            });

            // Initialize the app
            updateDisplay();
        });

