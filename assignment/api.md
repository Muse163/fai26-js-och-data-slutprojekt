# API-dokumentation: todo-appen

Föreställ dig att vi skriver `Köpa mjölk` i vår todo-app och trycker på **Lägg till**. Sidan sparar inte todon själv. Den skickar todon till en server. Servern sparar todon och skickar tillbaka den med ett `id`. Sedan visar sidan todon i listan.

Det här dokumentet visar vilka requests vi kan skicka till kursens todo-API och vilka svar vi får. Hur en todo ser ut, alltså alla fält, finns i [dataschemat](data-schema.md).



> **API:t har exakt fem endpoints.** Det finns inga andra.

## Ord som vi använder

## Adressen till API:t



Alla adresser börjar med:

```
<BASE_URL>
```

Efter den kommer alltid `/v1`. `v1` betyder version 1 av API:t.

När en adress innehåller `{id}` byter vi ut hela delen mot ett riktigt id. `/v1/todos/{id}` blir till exempel `/v1/todos/jd7f0bpz4m95nf57v5yzv94dfx8jrmga`.

---

## Förbered koden

Vi skriver adressen och våra headers en gång, högst upp i `script.js`. Sedan använder vi dem i alla requests:

```js
const API_URL = "<BASE_URL>";

const headers = {
  "Content-Type": "application/json"
};
```

`"Content-Type": "application/json"` talar om att vi skickar JSON.

---

## Endpoints

Börja med att [hämta alla todos](#hämta-alla-todos). Det är det enklaste sättet att se att adressen fungerar. Om något är fel, se [När något går fel](#när-något-går-fel).

### Skapa en todo

`POST /v1/todos`

Vi skickar den nya todon i body. Bara `title` måste finnas. De andra fälten blir `null` om vi inte skickar dem.

```js
const newTodo = {
  title: "Köpa mjölk",
  description: "Laktosfri, 1 liter.",
  priority: "high"
};

const response = await fetch(`${API_URL}/v1/todos`, {
  method: "POST",
  headers: headers,
  body: JSON.stringify(newTodo)
});
const todo = await response.json();
```

Svarar med `201` och den nya todon. Statuskoden `201` betyder att något har skapats. Servern har lagt till `id`, `createdAt` och de andra fälten som servern sätter.

`listId` och `parentId` finns för framtida funktioner. Vi behöver inte skicka dem. Om vi inte skickar dem, blir de `null`.

### Hämta en todo

`GET /v1/todos/{id}`

```js
const response = await fetch(`${API_URL}/v1/todos/${id}`, {
  headers: headers
});
const todo = await response.json();
```

Svarar med `200` och todon.

Om todon inte finns, svarar servern med `404` och `{ "error": "Todon finns inte." }`. Det händer också om todon är borttagen, eller om id:t är fel.

### Ändra en todo

`PUT /v1/todos/{id}`

`PUT` **byter ut hela todon**. Servern sparar exakt det som vi skickar. Ett fält som vi inte skickar blir `null`.

Därför skickar vi alltid hela todon. Det enklaste sättet är spread. Vi tar todon som vi har fått från servern och ändrar bara det fält som vi vill ändra:

```js
const changedTodo = { ...todo, completedAt: Date.now() };

const response = await fetch(`${API_URL}/v1/todos/${todo.id}`, {
  method: "PUT",
  headers: headers,
  body: JSON.stringify(changedTodo)
});
const savedTodo = await response.json();
```

- `...todo` tar med alla fält från todon.
- `completedAt: Date.now()` byter ut ett fält. Nu är todon klar.
- `Date.now()` finns förklarad i [dataschemat](data-schema.md#tiden-just-nu).

Svarar med `200` och den sparade todon. Servern har satt ett nytt värde i `updatedAt`.

**Se upp:** Om vi bara skickar `{ completedAt: Date.now() }`, saknas `title`. Då svarar servern med `400`. Om vi skickar `title` men glömmer `description`, tar servern bort beskrivningen.

Om todon inte finns, svarar servern med `404` och `{ "error": "Todon finns inte." }`.

### Ta bort en todo

`DELETE /v1/todos/{id}`

```js
const response = await fetch(`${API_URL}/v1/todos/${id}`, {
  method: "DELETE",
  headers: headers
});
```

Svarar med `204`. Statuskoden `204` betyder att det gick bra, men att svaret är tomt. Därför kör vi **inte** `response.json()` här. Vi tar bort todon från listan på sidan, eller hämtar alla todos igen.

Efter det svarar `GET /v1/todos/{id}` med `404`. Läs mer om borttagna todos i [dataschemat](data-schema.md#borttagna-todos).

Om todon inte finns, svarar servern med `404` och `{ "error": "Todon finns inte." }`.

### Hämta alla todos

`GET /v1/todos`

```js
const response = await fetch(`${API_URL}/v1/todos`, {
  headers: headers
});
const todos = await response.json();
```

Svarar med `200` och en array med todos. Den nyaste todon kommer först. Borttagna todos är inte med.

```json
[
  {
    "id": "t2",
    "createdAt": 1796316000000,
    "updatedAt": 1796316000000,
    "deletedAt": null,
    "userId": null,
    "title": "Ringa tandläkaren",
    "description": null,
    "completedAt": null,
    "dueAt": null,
    "priority": null,
    "listId": null,
    "parentId": null
  },
  {
    "id": "t1",
    "createdAt": 1796205600000,
    "updatedAt": 1796205600000,
    "deletedAt": null,
    "userId": null,
    "title": "Köpa mjölk",
    "description": "Laktosfri, 1 liter.",
    "completedAt": null,
    "dueAt": 1798070400000,
    "priority": "high",
    "listId": null,
    "parentId": null
  }
]
```

Om vi inte har några todos, svarar servern med en tom array: `[]`.

---

## Regler för alla endpoints

- **Alltid JSON.** Servern skickar alltid JSON, utom när statuskoden är `204`.
- **Servern har rätt.** `POST` och `PUT` svarar med todon som servern har sparat. Vi visar den todon på sidan, inte den som vi skickade.
- **Text.** Servern tar bort mellanslag i början och i slutet av en text. En tom text blir `null`. Läs mer i [dataschemat](data-schema.md#text-i-fälten).
- **Fält som servern sätter.** Servern sätter `id`, `createdAt`, `updatedAt` och `deletedAt`. Vi ändrar dem inte. Om vi skickar tillbaka dem oförändrade med spread, gör det inget.
- **Okända fält.** Om vi skickar ett fält som inte finns i dataschemat, bryr sig servern inte om det.
- **Fler fält än vi behöver.** Svaret innehåller alltid alla fält i en todo, även de som vår grupp inte använder. Vi läser bara de fält som vi behöver. Läs mer i [dataschemat](data-schema.md#fält-som-vi-inte-använder).

### Låtsas att servern är långsam

Vi kan lägga till `?delay=` och ett antal millisekunder i slutet av en adress. Då väntar servern innan den svarar:

```js
const response = await fetch(`${API_URL}/v1/todos?delay=2000`, {
  headers: headers
});
```

Här väntar servern i 2 sekunder. Det är bra när vi vill testa en text som `Laddar…` på sidan.

---

## När något går fel

Då är `response.ok` lika med `false`. Svaret är ett object med en text på svenska. Vi kan visa texten på sidan:

```json
{ "error": "Todon finns inte." }
```

```js
if (response.ok === false) {
  const data = await response.json();
  console.log(`Det gick inte. Status: ${response.status}. ${data.error}`);
  return;
}
```

Statuskoder som börjar på 2 betyder att det gick bra. Koder som börjar på 4 betyder att något i vår request var fel. Koder som börjar på 5 betyder att något gick fel på servern.

---

## Bra att veta

- Vi ser varje request i DevTools under fliken **Network**. Där finns metoden, statuskoden, det vi skickade under **Payload** och svaret under **Response**.
- Vi kan öppna `GET`-adresserna direkt i webbläsaren, till exempel `<BASE_URL>/v1/todos`. Då ser vi svaret som JSON.