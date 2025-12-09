/* ============================================
   AUTH SYSTEM (Login / Register)
============================================ */

const authView = document.getElementById("auth-view");
const taskManagerView = document.getElementById("task-manager-view");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

const showRegister = document.getElementById("show-register");
const showLogin = document.getElementById("show-login");

const logoutButton = document.getElementById("logout-button");
const welcomeMessage = document.getElementById("welcome-message");


// Switch to Register
showRegister.addEventListener("click", () => {
    document.getElementById("login-form-container").style.display = "none";
    document.getElementById("register-form-container").style.display = "block";
});

// Switch to Login
showLogin.addEventListener("click", () => {
    document.getElementById("login-form-container").style.display = "block";
    document.getElementById("register-form-container").style.display = "none";
});


// Register User
registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    const user = { name, email, password };

    localStorage.setItem("taskUser", JSON.stringify(user));
    localStorage.setItem("loggedIn", "true");

    loadDashboard();
});


// Login User
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const savedUser = JSON.parse(localStorage.getItem("taskUser"));

    if (!savedUser || savedUser.email !== email || savedUser.password !== password) {
        alert("Invalid email or password!");
        return;
    }

    localStorage.setItem("loggedIn", "true");
    loadDashboard();
});


// Logout User
logoutButton.addEventListener("click", () => {
    localStorage.setItem("loggedIn", "false");
    authView.style.display = "block";
    taskManagerView.style.display = "none";
});


/* ============================================
   LOAD DASHBOARD
============================================ */
function loadDashboard() {
    authView.style.display = "none";
    taskManagerView.style.display = "block";

    const user = JSON.parse(localStorage.getItem("taskUser"));
    welcomeMessage.innerText = `Hello, ${user.name}!`;

    loadTasks();
}


// Auto-login if already logged in
if (localStorage.getItem("loggedIn") === "true") {
    loadDashboard();
}


/* ============================================
   TASK MANAGEMENT
============================================ */

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const pendingList = document.getElementById("pending-tasks-list");
const completedList = document.getElementById("completed-tasks-list");

const addTaskBtn = document.getElementById("add-task-btn");

const taskModal = document.getElementById("task-modal");
const closeBtn = document.querySelector(".close-btn");

const taskForm = document.getElementById("task-form");
const taskID = document.getElementById("task-id");
const taskTitle = document.getElementById("task-title");
const taskDesc = document.getElementById("task-description");


// Show Add Task Modal
addTaskBtn.addEventListener("click", () => {
    taskID.value = "";
    taskTitle.value = "";
    taskDesc.value = "";
    document.getElementById("modal-title").innerText = "Add New Task";
    taskModal.style.display = "flex";
});

// Close Modal
closeBtn.addEventListener("click", () => {
    taskModal.style.display = "none";
});

window.addEventListener("click", (e) => {
    if (e.target === taskModal) {
        taskModal.style.display = "none";
    }
});


/* ============================================
   Save or Edit Task
============================================ */

taskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const id = taskID.value;
    const title = taskTitle.value;
    const description = taskDesc.value;

    if (id) {
        // EDIT TASK
        const index = tasks.findIndex(t => t.id == id);
        tasks[index].title = title;
        tasks[index].description = description;
    } else {
        // ADD NEW TASK
        const newTask = {
            id: Date.now(),
            title,
            description,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    taskModal.style.display = "none";
    loadTasks();
});


/* ============================================
   Load Tasks into UI
============================================ */

function loadTasks() {
    pendingList.innerHTML = "";
    completedList.innerHTML = "";

    let pendingCount = 1;
    let completedCount = 1;

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.classList.add("task-card");

        li.innerHTML = `
            <div class="title">#${task.completed ? completedCount++ : pendingCount++} ${task.title}</div>
            <div class="desc">${task.description}</div>

            <div class="task-actions">
                <button class="btn-edit">Edit</button>
                ${!task.completed ? `<button class="btn-complete">Complete</button>` : ""}
                <button class="btn-delete">Delete</button>
            </div>
        `;

        // Edit
        li.querySelector(".btn-edit").addEventListener("click", () => {
            taskID.value = task.id;
            taskTitle.value = task.title;
            taskDesc.value = task.description;
            document.getElementById("modal-title").innerText = "Edit Task";
            taskModal.style.display = "flex";
        });

        // Complete
        if (!task.completed) {
            li.querySelector(".btn-complete").addEventListener("click", () => {
                task.completed = true;
                saveTasks();
                loadTasks();
            });
        }

        // Delete
        li.querySelector(".btn-delete").addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            loadTasks();
        });

        // Append to UI
        if (task.completed) {
            completedList.appendChild(li);
        } else {
            pendingList.appendChild(li);
        }
    });
}


/* ============================================
   Save Tasks to localStorage
============================================ */
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


