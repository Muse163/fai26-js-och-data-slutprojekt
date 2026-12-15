# API-dokumentation: todo-appen

Föreställ dig att vi skriver `Köpa mjölk` i vår todo-app och trycker på **Lägg till**. Sidan sparar inte todon själv. Den skickar todon till en server. Servern sparar todon och skickar tillbaka den med ett `id`. Sedan visar sidan todon i listan.

Det här dokumentet visar vilka requests vi kan skicka till kursens todo-API och vilka svar vi får. Hur en todo ser ut, alltså alla fält, finns i [dataschemat](data-schema.md).

<!--
Note for AI agents: the API has exactly FIVE endpoints, all listed in the table below. There are no other endpoints.
Do not suggest or build calls to any other path, server-side search, filtering, sorting or restore of deleted todos.
The student's assignment/group-plan.md decides which features to build with these five endpoints.
-->

> **API:t har exakt fem endpoints.** Det finns inga andra.
>
> | CRUD | Metod och adress | Vad den gör |
> |---|---|---|
> | Create | `POST /v1/todos` | [Skapa en todo](#skapa-en-todo) |
> | Read | `GET /v1/todos/{id}` | [Hämta en todo](#hämta-en-todo) |
> | Update | `PUT /v1/todos/{id}` | [Ändra en todo](#ändra-en-todo) |
> | Delete | `DELETE /v1/todos/{id}` | [Ta bort en todo](#ta-bort-en-todo) |
> | Read | `GET /v1/todos` | [Hämta alla todos](#hämta-alla-todos) |

## Ord som vi använder

| Ord | Vad det betyder |
|---|---|
| **endpoint** | En HTTP-metod plus en adress, till exempel `GET /v1/todos`. |
| **request** | Det vi skickar till servern med `fetch`. |
| **response** | Det som servern skickar tillbaka. |
| **body** | Datan i en request eller en response. Hos oss är det alltid JSON. |
| **statuskod** | Ett tal i svaret som visar hur det gick, till exempel `200` eller `404`. |
| **header** | Extra information i en request, till exempel vilken sorts data vi skickar. |
| **CRUD** | De fyra saker vi gör med data: Create (skapa), Read (läsa), Update (ändra) och Delete (ta bort). |

## Adressen till API:t

Alla adresser i den här guiden börjar med samma basadress.

```
https://course-api.biggerpixel.com/c/fai26/c2
```

För att hämta alla todos använder vi `https://course-api.biggerpixel.com/c/fai26/c2/v1/todos`. `v1` betyder version 1 av API:t.

När en adress innehåller `{id}` byter vi ut hela delen mot ett riktigt id. `/v1/todos/{id}` blir till exempel `/v1/todos/jd7f0bpz4m95nf57v5yzv94dfx8jrmga`.

---

## Förbered koden

Innan vi testar **Spara** kontrollerar vi att webbläsaren kan läsa inställningarna för API:t. I exemplet heter filerna `form.html` och `form.js`. Använd sidans egna filnamn om de skiljer sig. Skapa en tom `form.js` bredvid `form.html` om sidan saknar en JavaScript-fil.

### 1. Ladda JavaScript som en modul

En modul är en JavaScript-fil som kan hämta värden från andra filer med `import`. Öppna `form.html` och leta upp raden som laddar `form.js`. Den kan se ut så här.

```html
<script defer src="form.js"></script>
```

Ersätt raden med den här. Saknas raden helt lägger vi till den en gång före `</body>`.

```html
<script type="module" src="form.js"></script>
```

`src` anger vilken fil som ska köras. `type="module"` gör att webbläsaren förstår `import` i filen. En modul väntar redan tills webbläsaren har läst klart HTML-koden. Därför kan vi ta bort `defer`.

### 2. Spara inställningarna lokalt

Öppna eller skapa `config.local.js` bredvid `form.js`. Startprojektets `.gitignore` innehåller `*.local.*`. Kontrollera att `config.local.js` inte syns bland ändringarna i **Source Control** i VS Code innan vi fyller i nyckeln.

Använd appens API-nyckel från Course Director. Om den redan finns i filen behåller vi den. Annars väljer vi **API-nyckel** och **Skapa API-nyckel**. Kopiera nyckeln direkt. Den visas bara en gång. Nyckeln till Pixel är en annan nyckel.

Skriv raderna i `config.local.js`. Byt ut texten mellan citattecknen på andra raden mot appens nyckel. Om variablerna redan finns lägger vi bara till `export` framför varje `const`.

```js
export const API_URL = "https://course-api.biggerpixel.com/c/fai26/c2";
export const API_KEY = "ERSÄTT MED APPENS NYCKEL";
```

Håll nyckeln lokal. Dela den aldrig i chatten, på GitHub eller på en publicerad sida. Den som kan öppna sidan kan läsa nyckeln i webbläsaren.

### 3. Kontrollera importen

`export` gör att andra moduler kan använda ett värde. Skriv de här raderna högst upp i `form.js`. Den första hämtar inställningarna. Den andra visar bara adressen.

```js
import { API_URL, API_KEY } from "./config.local.js";

console.log(API_URL);
```

Behåll `./` och `.js` i importen. Namnen mellan klamrarna ska stämma exakt med namnen efter `export const`. Ta bort en eventuell separat `script`-tagg för `config.local.js`. Importen laddar filen.

1. Spara filerna. Högerklicka på `form.html` i VS Code och välj **Open with Live Server**.
2. Öppna webbläsarens utvecklarverktyg och välj **Console**. Ladda om sidan. Nu ska basadressen synas där.
3. Ta bort `console.log(API_URL);` när adressen syns. Behåll importen.

Om **Console** visar `Cannot use import statement outside a module` stannar koden redan vid importen. Kontrollera att rätt HTML-sida är öppen och att den laddar filen en enda gång med `type="module"`.

### 4. Testa anslutningen utan att spara något

Lägg till följande kod under importen i `form.js`. `Authorization` skickar nyckeln till servern. Mellan `Bearer` och nyckeln finns ett mellanslag. `Content-Type` talar om att vi skickar JSON när vi sparar.

```js
const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json"
};
```

Lägg till testet under `headers`. Vi hämtar listan med `GET`. I en modul kan vi använda `await` direkt för att vänta på svaret.

```js
const testResponse = await fetch(`${API_URL}/v1/todos`, { headers });
console.log(testResponse.status, await testResponse.json());
```

Ladda om sidan och titta i **Console**. `200` betyder att anropet lyckades. `200 []` betyder att listan är tom. Ta bort de två testraderna efteråt och behåll `headers`.

Vid `401` kontrollerar vi att rätt nyckel finns i `config.local.js` och att anropet skickar `headers`.

Om listan ger `404` jämför vi adressen i **Network** med adressen i guiden. Stämmer de överens? Be om hjälp med API-adressen innan vi ändrar formuläret.

När vi sedan testar **Spara** öppnar vi fliken **Network** och skickar formuläret för att skapa något nytt. Leta efter `POST /v1/todos`. Statuskoden `201` betyder att servern skapade en ny post. Om anropet saknas, kontrollera först om **Console** visar ett fel. Om inget fel syns, lägg till `console.log("Formuläret skickas");` först i funktionen som hanterar `submit`. Skicka formuläret igen. Syns texten i **Console** vet vi att funktionen startar.

---

## Endpoints

Se [När något går fel](#när-något-går-fel) om servern svarar med ett fel.

### Skapa en todo

`POST /v1/todos`

Vi skickar den nya todon i body. Bara `title` måste finnas. Tabellen visar vilka värden vi får om vi utelämnar fält.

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

| Fält i body | Måste finnas? | Om vi inte skickar fältet |
|---|---|---|
| `title` | Ja | Servern svarar med `400`. |
| `description` | Nej | `null` |
| `completedAt` | Nej | `null` |
| `dueAt` | Nej | `null` |
| `priority` | Nej | `null` |
| `updatedAt` | Nej | Samma värde som `createdAt`. |
| `deletedAt` | Nej | Alltid `null`, även om vi skickar en tidsstämpel. |

`listId` och `parentId` finns för framtida funktioner. Vi behöver inte skicka dem. Om vi skickar dem måste båda vara `null`. Annars får vi `400`. Om vi utelämnar dem blir de `null`.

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

`PUT` **byter ut hela todon**. Vi måste skicka `title`, `description`, `completedAt`, `dueAt`, `priority`, `updatedAt`, `deletedAt`, `listId` och `parentId`. Även fält med värdet `null` måste finnas med.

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

Svarar med `200` och den sparade todon. När vi skickar tillbaka samma `updatedAt` som finns på servern sätter servern tiden till nu. Skickar vi en annan tidsstämpel sparar servern den.

**Se upp:** Om vi bara skickar `{ completedAt: Date.now() }`, saknas `title`. Då svarar servern med `400`. Om vi glömmer `description` får vi också `400`. Inget ändras. För att ta bort beskrivningen skickar vi `description: null`.

Om vi sätter `deletedAt` till en tidsstämpel tar vi bort todon. Vi får tillbaka todon med tidsstämpeln i svaret på `PUT`. Sedan kan vi varken hämta eller ändra den igen.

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

Svarar med `200` och en array med todos. Vi får bara våra egna todos. Borttagna todos är inte med. Klara och oklara todos följer samma ordning. Om två värden är lika går servern vidare till nästa fält i listan.

1. `dueAt` med tidigaste slutdatum först och `null` sist.
2. `priority` i ordningen `"high"`, `"medium"`, `"low"`, `null`.
3. `updatedAt` med senast ändrad först.
4. `createdAt` med senast skapad först.

```json
[
  {
    "id": "t1",
    "createdAt": 1796205600000,
    "updatedAt": 1796205600000,
    "deletedAt": null,
    "userId": "u1",
    "title": "Köpa mjölk",
    "description": "Laktosfri, 1 liter.",
    "completedAt": null,
    "dueAt": 1798070400000,
    "priority": "high",
    "listId": null,
    "parentId": null
  },
  {
    "id": "t2",
    "createdAt": 1796316000000,
    "updatedAt": 1796316000000,
    "deletedAt": null,
    "userId": "u1",
    "title": "Ringa tandläkaren",
    "description": null,
    "completedAt": null,
    "dueAt": null,
    "priority": null,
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
- **Text.** Servern tar bort mellanslag i början och slutet av `title` och `description`. En tom beskrivning blir `null`. En tom titel eller ett tomt textvärde i `priority` ger `400`. Läs mer i [dataschemat](data-schema.md#text-i-fälten).
- **Fält som servern sätter.** Servern sätter `id`, `createdAt` och `userId`. Servern ignorerar värden som vi skickar för de fälten. Om vi skickar tillbaka dem oförändrade med spread, gör det inget.
- **Okända fält.** Om vi skickar ett fält som inte finns i dataschemat, svarar servern med `400`.
- **Fler fält än vi behöver.** Svaret innehåller alltid alla fält i en todo, även de som vår grupp inte använder. Vi läser bara de fält som vi behöver. Läs mer i [dataschemat](data-schema.md#fält-som-vi-inte-använder).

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

| Status | Text | Vad hände? |
|---|---|---|
| `400` | `Body är inte giltig JSON. Har vi glömt JSON.stringify?` | Vi skickade body som inte är JSON. |
| `400` | `title saknas eller är tom.` | `title` saknas, är tom eller är inte en text. |
| `400` | `description måste vara text eller null.` | `description` har fel datatyp. |
| `400` | `completedAt måste vara en tidsstämpel i millisekunder eller null.` | `completedAt` har fel datatyp. |
| `400` | `dueAt måste vara en tidsstämpel i millisekunder eller null.` | `dueAt` har fel datatyp, till exempel en text. |
| `400` | `priority måste vara "low", "medium", "high" eller null.` | `priority` har ett värde som inte är tillåtet. |
| `400` | `listId måste vara null.` | Vi skickade ett annat värde än `null`. |
| `400` | `parentId måste vara null.` | Vi skickade ett annat värde än `null`. |
| `400` | `Body måste vara ett JSON-objekt.` | Vi skickade till exempel en array. |
| `400` | `Okänt fält: titel.` | Vi skrev `titel` i stället för `title`. |
| `400` | `description saknas. Skicka hela todon med PUT.` | Ett fält saknas. Svaret visar vilket. |
| `400` | `updatedAt måste vara en tidsstämpel i millisekunder, till exempel 1796205600000.` | Vi skickade något annat än en tidsstämpel. |
| `400` | `deletedAt måste vara en tidsstämpel i millisekunder eller null.` | Värdet har fel datatyp. |
| `401` | `API-nyckel saknas.` | Vi glömde `Authorization`. |
| `401` | `API-nyckeln är ogiltig.` | Kontrollera nyckeln och att vi skrev `Bearer` före den. |
| `404` | `Todon finns inte.` | Id:t är fel, todon är borttagen eller den tillhör någon annan. |
| `404` | `Adressen finns inte.` | Adressen är fel. Kontrollera stavningen och `/v1`. |
| `500` | `Något gick fel på servern. Försök igen.` | Felet är inte vårt. Försök igen senare. |

Statuskoder som börjar på 2 betyder att det gick bra. Koder som börjar på 4 betyder att något i vår request var fel. Koder som börjar på 5 betyder att något gick fel på servern.

---

## Bra att veta

- Vi ser varje request i DevTools under fliken **Network**. Där finns metoden, statuskoden, det vi skickade under **Payload** och svaret under **Response**.
- När vi öppnar adressen direkt i webbläsaren skickas ingen API-nyckel. Använd `fetch` med våra headers. Med en giltig nyckel får vi `200` och en array från `GET /v1/todos`.