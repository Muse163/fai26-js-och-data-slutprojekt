// Hämta formulärelementet
const todoForm = document.getElementById("todoForm");

// Lägg till en lyssnare för submit-händelsen
todoForm.addEventListener("submit", function (event) {
  // Stoppa sidomladdningen
  event.preventDefault();

  // Hämta värdena från de olika fälten
  const titleValue = document.getElementById("title").value;
  const descriptionValue = document.getElementById("description").value;
  const priorityValue = document.getElementById("priority").value;

  // Skriv ut värdena i konsolen
  console.log("--- Ny ToDo Sparad ---");
  console.log("Titel:", titleValue);
  console.log("Beskrivning:", descriptionValue);
  console.log("Prioritet:", priorityValue);
});
