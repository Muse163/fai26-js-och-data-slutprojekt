// =========================================================================
// SIMULATOR: Denna del simulerar din server i bakgrunden. Rör inte denna.
// =========================================================================
const originalFetch = window.fetch;
window.fetch = async function (url, options = {}) {
  if (!url.includes("localhost:3000")) return originalFetch(url, options);
  const method = options.method || "GET";
  let db = JSON.parse(localStorage.getItem("mock_db")) || [];
  if (url.endsWith("/v1/todos") && method === "POST") {
    const body = JSON.parse(options.body || "{}");
    if (!body.title)
      return new Response(JSON.stringify({ error: "Titel saknas" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    const newTodo = {
      id: "todo_" + Date.now(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      deletedAt: null,
      userId: null,
      title: body.title,
      description: body.description || null,
      completedAt: null,
      dueAt: null,
      priority: body.priority || null,
      listId: null,
      parentId: null,
    };
    db.unshift(newTodo);
    localStorage.setItem("mock_db", JSON.stringify(db));
    return new Response(JSON.stringify(newTodo), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  }
  if (url.endsWith("/v1/todos") && method === "GET") {
    return new Response(JSON.stringify(db), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  return originalFetch(url, options);
};
// =========================================================================

const API_URL = "http://localhost:3000";
const headers = {
  "Content-Type": "application/json",
};

// --- DEL 1: HANTERA FORMULÄRET (Körs bara på form.html) ---
const todoForm = document.getElementById("todoForm");

if (todoForm) {
  todoForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const titleValue = document.getElementById("title").value;
    const descriptionValue = document.getElementById("description").value;
    const priorityValue = document.getElementById("priority").value;

    const newTodo = {
      title: titleValue,
      description: descriptionValue,
      priority: priorityValue,
    };

    try {
      const response = await fetch(`${API_URL}/v1/todos`, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(newTodo),
      });

      if (response.ok === false) {
        const errorData = await response.json();
        console.log(
          `Det gick inte. Status: ${response.status}. ${errorData.error}`,
        );
        return;
      }

      const todo = await response.json();
      console.log("ToDo skapad:", todo);

      window.location.href = "index.html";
    } catch (error) {
      console.error("Nätverksfel:", error);
    }
  });
}

// --- DEL 2: HÄMTA OCH VISA LISTAN (Körs bara på index.html) ---
const todoList = document.getElementById("todoList");

if (todoList) {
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

      const todos = await response.json();

      // Töm listan först så inget dubbleras
      todoList.innerHTML = "";

      // Loopa igenom alla todos och skapa ett <li>-element för varje
      todos.forEach(function (todo) {
        const li = document.createElement("li");

        // Lägg till beskrivningen om den finns
        const descriptionText = todo.description
          ? ` - ${todo.description}`
          : "";

        li.textContent = `${todo.title}${descriptionText} (${todo.priority || "ingen prioritet"})`;
        todoList.appendChild(li);
      });
    } catch (error) {
      console.error("Kunde inte hämta todos:", error);
    }
  }

  // Kör funktionen direkt när startsidan laddas
  loadTodos();
}
