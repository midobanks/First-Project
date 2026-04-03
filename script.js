document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskCounter = document.getElementById('task-counter');
    const todoFooter = document.getElementById('todo-footer');
    const clearCompletedBtn = document.getElementById('clear-completed');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        updateCounter();
        renderFooter();
    }

    function createTodoItem(task) {
        const li = document.createElement('li');
        li.className = `todo-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <i class='bx bx-circle check-btn'></i>
            <i class='bx bx-check-circle check-btn'></i>
            <span class="task-text">${escapeHTML(task.text)}</span>
            <button class="btn-delete" aria-label="Delete Task">
                <i class='bx bx-trash'></i>
            </button>
        `;

        // Toggle execution
        const checkBtns = li.querySelectorAll('.check-btn');
        checkBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                task.completed = !task.completed;
                saveTasks();
                if (currentFilter !== 'all') {
                    li.classList.add('deleting');
                    setTimeout(() => renderTasks(), 300);
                } else {
                    li.classList.toggle('completed');
                }
            });
        });

        // Delete execution
        const deleteBtn = li.querySelector('.btn-delete');
        deleteBtn.addEventListener('click', () => {
            li.classList.add('deleting');
            // Wait for animation to finish
            setTimeout(() => {
                tasks = tasks.filter(t => t.id !== task.id);
                li.remove();
                saveTasks();
            }, 300);
        });

        return li;
    }

    function renderTasks() {
        todoList.innerHTML = '';
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        });
        filteredTasks.forEach(task => {
            todoList.appendChild(createTodoItem(task));
        });
        updateCounter();
        renderFooter();
    }

    function updateCounter() {
        const pendingCount = tasks.filter(t => !t.completed).length;
        if (pendingCount === 1) {
            taskCounter.textContent = '1 task pending';
        } else {
            taskCounter.textContent = `${pendingCount} tasks pending`;
        }
    }

    function renderFooter() {
        const hasCompleted = tasks.some(t => t.completed);
        if (hasCompleted) {
            todoFooter.classList.remove('hidden');
        } else {
            todoFooter.classList.add('hidden');
        }
    }

    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (!text) return;

        const newTask = {
            id: Date.now().toString(),
            text,
            completed: false
        };

        tasks.push(newTask);
        todoList.appendChild(createTodoItem(newTask));
        todoInput.value = '';
        saveTasks();
        
        // Scroll to the bottom
        todoList.scrollTo({
            top: todoList.scrollHeight,
            behavior: 'smooth'
        });
    });

    clearCompletedBtn.addEventListener('click', () => {
        const completedItems = todoList.querySelectorAll('.todo-item.completed');
        completedItems.forEach(item => {
            item.classList.add('deleting');
        });

        setTimeout(() => {
            tasks = tasks.filter(t => t.completed === false);
            renderTasks();
            saveTasks();
        }, 300);
    });

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }

    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.tab-btn.active').classList.remove('active');
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Initial render
    renderTasks();
});
