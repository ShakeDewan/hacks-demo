// State variables
let currentDate = new Date();
let selectedDateString = null;
// Load tasks from local storage or start empty
let tasks = JSON.parse(localStorage.getItem('calendarTasks')) || {};

// DOM Elements
const monthYearDisplay = document.getElementById('month-year');
const daysContainer = document.getElementById('days');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const selectedDateDisplay = document.getElementById('selected-date-display');
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');

// Initialize App
function init() {
    renderCalendar();
    
    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    taskForm.addEventListener('submit', handleAddTask);
}

// Format date to YYYY-MM-DD for dictionary keys
function formatDateString(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Render the calendar grid
function renderCalendar() {
    daysContainer.innerHTML = '';
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Display Month and Year
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthYearDisplay.textContent = `${monthNames[month]} ${year}`;

    // Get first day of month and total days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = new Date();

    // Add empty slots for days before the 1st
    for (let i = 0; i < firstDay; i++) {
        const emptyDiv = document.createElement('div');
        emptyDiv.classList.add('day', 'empty');
        daysContainer.appendChild(emptyDiv);
    }

    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.classList.add('day');
        dayDiv.textContent = i;

        const dateString = formatDateString(year, month, i);

        // Highlight today
        if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate()) {
            dayDiv.classList.add('today');
        }

        // Highlight selected date
        if (dateString === selectedDateString) {
            dayDiv.classList.add('selected');
        }

        // Add dot if tasks exist
        if (tasks[dateString] && tasks[dateString].length > 0) {
            dayDiv.classList.add('has-task');
        }

        // Handle click
        dayDiv.addEventListener('click', () => selectDate(dateString, dayDiv));

        daysContainer.appendChild(dayDiv);
    }
}

// Handle selecting a date
function selectDate(dateString, dayElement) {
    selectedDateString = dateString;
    
    // Update UI selection
    document.querySelectorAll('.day').forEach(d => d.classList.remove('selected'));
    dayElement.classList.add('selected');

    // Enable inputs
    taskInput.disabled = false;
    addTaskBtn.disabled = false;
    
    // Format display date
    const [y, m, d] = dateString.split('-');
    selectedDateDisplay.textContent = `Tasks for ${m}/${d}/${y}`;

    renderTasks();
}

// Render tasks for the selected date
function renderTasks() {
    taskList.innerHTML = '';
    const dayTasks = tasks[selectedDateString] || [];

    if (dayTasks.length === 0) {
        taskList.innerHTML = '<li class="empty-state">No tasks for this day.</li>';
        return;
    }

    dayTasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.textContent = task;

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'X';
        deleteBtn.classList.add('delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(index));

        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
}

// Add a new task
function handleAddTask(e) {
    e.preventDefault();
    const taskText = taskInput.value.trim();
    
    if (!taskText || !selectedDateString) return;

    if (!tasks[selectedDateString]) {
        tasks[selectedDateString] = [];
    }

    tasks[selectedDateString].push(taskText);
    saveData();
    
    taskInput.value = '';
    renderTasks();
    renderCalendar(); // Re-render to show the red dot indicator
}

// Delete a task
function deleteTask(index) {
    tasks[selectedDateString].splice(index, 1);
    
    // Clean up empty arrays
    if (tasks[selectedDateString].length === 0) {
        delete tasks[selectedDateString];
    }

    saveData();
    renderTasks();
    renderCalendar(); // Re-render to update the red dot indicator
}

// Save to LocalStorage
function saveData() {
    localStorage.setItem('calendarTasks', JSON.stringify(tasks));
}

// Run app
init();