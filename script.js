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

// 1. Lägg in API-adress och headers högst upp
const API_URL = "http://localhost:3000";

const headers = {
  "Content-Type": "application/json",
};

const todoForm = document.getElementById("todoForm");

// 2. Gör submit-funktionen asynkron
todoForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  // Hämta värdena från fälten
  const titleValue = document.getElementById("title").value;
  const descriptionValue = document.getElementById("description").value;
  const priorityValue = document.getElementById("priority").value;

  // Skapa det objekt som ska skickas
  const newTodo = {
    title: titleValue,
    description: descriptionValue,
    priority: priorityValue,
  };

  // 3. Skicka todon med POST och logga svaret
  try {
    console.log("Skickar ToDo till API...", newTodo);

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

    // 4. NU KOMMER DETTA ATT LOGGAS UT UTAN FELMEDDELANDEN!
    console.log("--- ToDo skapad framgångsrikt i API! ---");
    console.log(todo);

    window.location.href = "index.html";
  } catch (error) {
    console.error(
      "Nätverksfel! Kunde inte nå API-servern. Kontrollera din API_URL.",
      error,
    );
  }
});
