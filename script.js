import { API_KEY, API_URL } from "./config.local.js";

const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
};

// --- DEL 1: HANTERA FORMULÄRET (Körs bara på form.html) ---
const todoForm = document.getElementById("todoForm");

if (todoForm) {
  let currentTodo = null;

  const params = new URLSearchParams(window.location.search);
  const todoId = params.get("id");

  if (todoId) {
    const heading = document.querySelector("h1");
    const submitButton = todoForm.querySelector('button[type="submit"]');

    if (heading) heading.textContent = "Redigera ToDo";
    if (submitButton) submitButton.textContent = "Spara ändringar";

    const deleteBtn = document.getElementById("deleteBtn");
    if (deleteBtn) {
      deleteBtn.hidden = false;

      deleteBtn.addEventListener("click", async function () {
        try {
          const response = await fetch(`${API_URL}/v1/todos/${todoId}`, {
            method: "DELETE",
            headers: headers,
          });

          if (response.ok) {
            window.location.href = "index.html";
          } else {
            const errorData = await response.json();
            console.log(
              `Kunde inte radera. Status: ${response.status}. ${errorData.error}`,
            );
          }
        } catch (error) {
          console.error("Nätverksfel vid radering:", error);
        }
      });
    }

    async function loadTodo() {
      try {
        const response = await fetch(`${API_URL}/v1/todos/${todoId}`, {
          headers: headers,
        });

        if (response.ok === false) {
          const errorData = await response.json();
          console.log(
            `Det gick inte. Status: ${response.status}. ${errorData.error}`,
          );
          return;
        }

        const todo = await response.json();
        currentTodo = todo;

        document.getElementById("title").value = todo.title;
        document.getElementById("description").value = todo.description || "";
        document.getElementById("priority").value = todo.priority || "low";
        document.getElementById("completed").checked = Boolean(
          todo.completedAt,
        );
      } catch (error) {
        console.error("Kunde inte hämta todon:", error);
      }
    }

    loadTodo();
  }

  todoForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const titleValue = document.getElementById("title").value;
    const descriptionValue = document.getElementById("description").value;
    const priorityValue = document.getElementById("priority").value;
    const isCompleted = document.getElementById("completed").checked;

    try {
      let response;

      if (todoId && currentTodo) {
        const updatedTodo = {
          ...currentTodo,
          title: titleValue,
          description: descriptionValue || null,
          priority: priorityValue,
          completedAt: isCompleted
            ? currentTodo.completedAt || Date.now()
            : null,
        };

        response = await fetch(`${API_URL}/v1/todos/${todoId}`, {
          method: "PUT",
          headers: headers,
          body: JSON.stringify(updatedTodo),
        });
      } else {
        const newTodo = {
          title: titleValue,
          description: descriptionValue,
          priority: priorityValue,
          completedAt: isCompleted ? Date.now() : null,
        };

        response = await fetch(`${API_URL}/v1/todos`, {
          method: "POST",
          headers: headers,
          body: JSON.stringify(newTodo),
        });
      }

      if (response.ok === false) {
        const errorData = await response.json();
        console.log(
          `Det gick inte. Status: ${response.status}. ${errorData.error}`,
        );
        return;
      }

      const todo = await response.json();
      console.log("ToDo sparad:", todo);

      window.location.href = "index.html";
    } catch (error) {
      console.error("Nätverksfel:", error);
    }
  });
}

// --- DEL 2: HÄMTA OCH VISA LISTAN (Körs bara på index.html) ---
const todoList = document.getElementById("todoList");

if (todoList) {
  // 1. Spara alla hämtade todos i en array
  let allTodos = [];

  // 2. Rita ut listan via en egen funktion
  function renderTodos(todosToRender) {
    todoList.innerHTML = "";

    todosToRender.forEach(function (todo) {
      const li = document.createElement("li");

      if (todo.completedAt) {
        li.classList.add("completed");
      }

      const descriptionText = todo.description ? ` - ${todo.description}` : "";

      li.innerHTML = `
                <label>
                    <input type="checkbox" ${todo.completedAt ? "checked" : ""} /> Klar
                </label>
                <span>${todo.title}${descriptionText} (${todo.priority || "ingen prioritet"})</span>
                <a href="form.html?id=${todo.id}">Öppna</a>
            `;

      const checkbox = li.querySelector('input[type="checkbox"]');
      checkbox.addEventListener("change", async function () {
        try {
          const updatedTodo = {
            ...todo,
            completedAt: checkbox.checked ? Date.now() : null,
          };

          const putResponse = await fetch(`${API_URL}/v1/todos/${todo.id}`, {
            method: "PUT",
            headers: headers,
            body: JSON.stringify(updatedTodo),
          });

          if (putResponse.ok) {
            loadTodos();
          } else {
            const errorData = await putResponse.json();
            console.log(
              `Kunde inte uppdatera. Status: ${putResponse.status}. ${errorData.error}`,
            );
          }
        } catch (error) {
          console.error("Nätverksfel vid uppdatering:", error);
        }
      });

      todoList.appendChild(li);
    });
  }

  async function loadTodos() {
    try {
      const response = await fetch(`${API_URL}/v1/todos`, {
        headers: headers,
      });

      if (response.ok === false) {
        const errorData = await response.json();
        console.log(
          `Det gick inte. Status: ${response.status}. ${errorData.error}`,
        );
        return;
      }

      allTodos = await response.json();

      // Om det redan står något i sökfältet (t.ex. efter att man bockat i Klar) behålls filtreringen
      const searchInput = document.getElementById("searchInput");
      const currentQuery = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

      if (currentQuery) {
        const filtered = allTodos.filter(function (todo) {
          return (
            todo.title.toLowerCase().includes(currentQuery) ||
            (todo.description || "").toLowerCase().includes(currentQuery)
          );
        });
        renderTodos(filtered);
      } else {
        renderTodos(allTodos);
      }
    } catch (error) {
      console.error("Kunde inte hämta todos:", error);
    }
  }

  // 3. Filtrera listan när användaren skriver i sökfältet
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const query = searchInput.value.toLowerCase().trim();

      const filteredTodos = allTodos.filter(function (todo) {
        return (
          todo.title.toLowerCase().includes(query) ||
          (todo.description || "").toLowerCase().includes(query)
        );
      });

      renderTodos(filteredTodos);
    });
  }

  loadTodos();
}
