// Handle todos using localStorage
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const installBtn = document.getElementById("installBtn");

let todos = JSON.parse(localStorage.getItem("todos") || "[]");

function renderTodos() {
	todoList.innerHTML = "";
	todos.forEach((todo, index) => {
		const li = document.createElement("li");
		li.textContent = todo.text;
		if (todo.done) li.classList.add("completed");
		li.addEventListener("click", () => toggleTodo(index));
		const delBtn = document.createElement("button");
		delBtn.textContent = "❌";
		delBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			deleteTodo(index);
		});
		li.appendChild(delBtn);
		todoList.appendChild(li);
	});
}

function addTodo(text) {
	todos.push({ text, done: false });
	saveTodos();
}

function toggleTodo(index) {
	todos[index].done = !todos[index].done;
	saveTodos();
}

function deleteTodo(index) {
	todos.splice(index, 1);
	saveTodos();
}

function saveTodos() {
	localStorage.setItem("todos", JSON.stringify(todos));
	renderTodos();
}

todoForm.addEventListener("submit", (e) => {
	e.preventDefault();
	const text = todoInput.value.trim();
	if (!text) return;
	addTodo(text);
	todoInput.value = "";
});

// Initial render
renderTodos();

// ===== PWA Service Worker Registration =====
if ("serviceWorker" in navigator) {
	window.addEventListener("load", async () => {
		try {
			const reg = await navigator.serviceWorker.register("/service-worker.js");
			console.log("Service worker registered:", reg);
		} catch (err) {
			console.error("SW registration failed:", err);
		}
	});
}

// ===== Install Prompt =====
let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
	e.preventDefault();
	deferredPrompt = e;
	installBtn.hidden = false;
});

installBtn.addEventListener("click", async () => {
	if (!deferredPrompt) return;
	deferredPrompt.prompt();
	const choice = await deferredPrompt.userChoice;
	console.log("Install choice:", choice.outcome);
	deferredPrompt = null;
	installBtn.hidden = true;
});
