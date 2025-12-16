document.addEventListener('DOMContentLoaded', function() {
    // Получаем элементы DOM
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const emptyMessage = document.getElementById('emptyMessage');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const sortSelect = document.getElementById('sortSelect');
    
    // Элементы статистики
    const totalTasksElement = document.getElementById('totalTasks');
    const completedTasksElement = document.getElementById('completedTasks');
    const remainingTasksElement = document.getElementById('remainingTasks');
    const footerTotal = document.getElementById('footerTotal');
    const footerCompleted = document.getElementById('footerCompleted');
    
    // Массив задач
    let tasks = [];
    let currentFilter = 'all';
    
    // Загрузка задач из localStorage
    loadTasks();
    
    // Функция загрузки задач
    function loadTasks() {
        const savedTasks = localStorage.getItem('tasks');
        if (savedTasks) {
     // JSON.parse() - превращаем строку обратно в массив объектов
            tasks = JSON.parse(savedTasks);
        }
        renderTasks();
        updateStats();
    }
    
    // Функция сохранения задач
    function saveTasks() {
        // JSON.stringify() - превращаем массив объектов в строку для хранения
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    // Функция обновления статистики
    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const remaining = total - completed;
        
        totalTasksElement.textContent = total;
        completedTasksElement.textContent = completed;
        remainingTasksElement.textContent = remaining;
        footerTotal.textContent = total;
        footerCompleted.textContent = completed;
    }
    
    // Функция отображения/скрытия сообщения о пустом списке
    function toggleEmptyMessage() {
        const filteredTasks = getFilteredTasks();
        if (filteredTasks.length === 0) {
            emptyMessage.style.display = 'block';
            taskList.style.display = 'none';
        } else {
            emptyMessage.style.display = 'none';
            taskList.style.display = 'block';
        }
    }
    
    // Функция получения отфильтрованных задач
    function getFilteredTasks() {
        switch(currentFilter) {
            case 'active':
                return tasks.filter(task => !task.completed);
            case 'completed':
                return tasks.filter(task => task.completed);
            default:
                return tasks;
        }
    }
    
    // Функция сортировки задач
    function sortTasks(tasksToSort) {
        const sortValue = sortSelect ? sortSelect.value : 'date-desc';
        
        return [...tasksToSort].sort((a, b) => {
            switch(sortValue) {
                case 'date-asc':
                    return new Date(a.createdAt) - new Date(b.createdAt);
                case 'name-asc':
                    return a.text.localeCompare(b.text);
                case 'name-desc':
                    return b.text.localeCompare(a.text);
                case 'date-desc':
                default:
                    return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });
    }
    
    // Функция рендеринга задач
    function renderTasks() {
        // Очищаем список
        taskList.innerHTML = '';
        
        // Получаем и сортируем задачи
        let tasksToRender = getFilteredTasks();
        tasksToRender = sortTasks(tasksToRender);
        
        // Рендерим каждую задачу
        tasksToRender.forEach((task, index) => {
            // Находим оригинальный индекс задачи в основном массиве
            const originalIndex = tasks.findIndex(t => 
                t.id === task.id || (t.text === task.text && t.createdAt === task.createdAt)
            );
            
            // Создаем элемент списка
            const listItem = document.createElement('li');
            listItem.dataset.id = task.id || originalIndex;
            
            if (task.completed) {
                listItem.classList.add('completed');
            }
            
            // Текст задачи
            const taskText = document.createElement('div');
            taskText.className = 'task-text';
            taskText.innerHTML = `
                <span>${task.text}</span>
            `;
            
            // Обработчик клика по тексту задачи
            taskText.addEventListener('click', () => {
                toggleTaskCompletion(originalIndex);
            });
            
            // Контейнер для кнопок
            const taskActions = document.createElement('div');
            taskActions.className = 'task-actions';
            
            // Кнопка "Выполнено/Отменить"
            const completeButton = document.createElement('button');
            completeButton.className = 'task-btn complete-btn';
            completeButton.innerHTML = `
                <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                ${task.completed ? 'Отменить' : 'Выполнено'}
            `;
            completeButton.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleTaskCompletion(originalIndex);
            });
            
            // Кнопка "Удалить"
            const deleteButton = document.createElement('button');
            deleteButton.className = 'task-btn delete-btn';
            deleteButton.innerHTML = `
                <i class="fas fa-trash-alt"></i> Удалить
            `;
            deleteButton.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTask(originalIndex);
            });
            
            // Добавляем элементы
            taskActions.appendChild(completeButton);
            taskActions.appendChild(deleteButton);
            
            listItem.appendChild(taskText);
            listItem.appendChild(taskActions);
            
            taskList.appendChild(listItem);
        });
        
        // Обновляем UI
        toggleEmptyMessage();
        updateStats();
        updateActiveFilter();
    }
    
    // Функция добавления новой задачи
    function addTask() {
        const taskText = taskInput.value.trim();
        
        if (taskText === '') {
            showNotification('Пожалуйста, введите текст задачи!', 'warning');
            taskInput.focus();
            return;
        }
        
        // Создаем новую задачу с уникальным ID
        const newTask = {
            id: Date.now().toString(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasks();
        
        // Очищаем поле ввода
        taskInput.value = '';
        taskInput.focus();
        
        // Рендерим и показываем уведомление
        renderTasks();
        showNotification('Задача добавлена!', 'success');
    }
    
    // Функция переключения статуса выполнения задачи
    function toggleTaskCompletion(index) {
        if (index >= 0 && index < tasks.length) {
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
            renderTasks();
            
            const status = tasks[index].completed ? 'выполнена' : 'активна';
            showNotification(`Задача отмечена как ${status}`, 'info');
        }
    }
    
    // Функция удаления задачи
    function deleteTask(index) {
        if (index >= 0 && index < tasks.length) {
            const taskText = tasks[index].text;
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
            showNotification(`Задача "${taskText}" удалена`, 'danger');
        }
    }
    
    // Функция очистки выполненных задач
    function clearCompletedTasks() {
        const completedCount = tasks.filter(task => task.completed).length;
        
        if (completedCount === 0) {
            showNotification('Нет выполненных задач для удаления', 'info');
            return;
        }
        
        if (confirm(`Удалить ${completedCount} выполненных задач?`)) {
            tasks = tasks.filter(task => !task.completed);
            saveTasks();
            renderTasks();
            showNotification(`Удалено ${completedCount} выполненных задач`, 'success');
        }
    }
    
    // Функция очистки всех задач
    function clearAllTasks() {
        if (tasks.length === 0) {
            showNotification('Список задач уже пуст', 'info');
            return;
        }
        
        if (confirm('Вы уверены, что хотите удалить ВСЕ задачи?')) {
            tasks = [];
            saveTasks();
            renderTasks();
            showNotification('Все задачи удалены', 'success');
        }
    }
    
    // Функция обновления активного фильтра
    function updateActiveFilter() {
        filterButtons.forEach(btn => {
            if (btn.dataset.filter === currentFilter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
    
    // Функция показа уведомлений (упрощенная версия)
    function showNotification(message, type = 'info') {
        // В реальном проекте можно использовать Toast библиотеку
        alert(`${type === 'success' ? '✅' : type === 'warning' ? '⚠️' : type === 'danger' ? '❌' : 'ℹ️'} ${message}`);
    }
    
    // Обработчики событий
    addTaskBtn.addEventListener('click', addTask);
    
    taskInput.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            addTask();
        }
    });
    
    // Обработчики фильтров
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            currentFilter = this.dataset.filter;
            renderTasks();
        });
    });
    
    // Обработчики кнопок очистки
    if (clearCompletedBtn) {
        clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    }
    
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', clearAllTasks);
    }
    
    // Обработчик сортировки
    if (sortSelect) {
        sortSelect.addEventListener('change', renderTasks);
    }
    
    // Фокусируемся на поле ввода
    taskInput.focus();
});