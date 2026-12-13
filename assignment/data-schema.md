# Dataschema: todo-appen

Föreställ dig att vi öppnar vår todo-app. Sidan visar tre todos. En todo är röd, för den är viktig. En annan todo är överstruken, för den är klar. All den informationen kommer från servern som JSON.

Det här dokumentet visar hur den JSON-datan ser ut. Vi kallar det för ett **dataschema**. Ett dataschema talar om vilka fält ett object har och vilka värden fälten kan ha.

Dokumentet visar bara datan. Endpoints, alltså adresserna vi skickar requests till, finns i [API-dokumentationen](api.md).

```ts
type PriorityEnum = "low" | "medium" | "high";

type ToDo = {
  // Servern sätter
  id: string;
  createdAt: number;
  updatedAt: number;
  deletedAt: null | number;
  userId: null | string;

  // Vi sätter
  title: string;
  description: null | string;
  completedAt: null | number;
  dueAt: null | number;
  priority: null | PriorityEnum;

  // För framtida funktioner
  listId: null | string;
  parentId: null | string;
};
```

Alla tider är tidsstämplar i millisekunder. Fälten förklaras under [ToDo](#todo).



> **Det här dokumentet beskriver två saker:** typen `ToDo` och de tillåtna värdena för `priority`. Det finns inga andra typer.
>
> En `ToDo` har **fler fält än vår grupp behöver**. Alla grupper använder samma dataschema, och vissa fält finns för framtida funktioner. Gruppens plan (`group-plan.md`) bestämmer vilka fält vi använder. Läs mer under [Fält som vi inte använder](#fält-som-vi-inte-använder).

## Ord som vi använder

---

## ToDo

En `ToDo` är en sak som användaren ska göra, till exempel "Köpa mjölk". När användaren har gjort saken, markerar användaren den som klar.

Så här ser en todo ut när servern skickar den:

```json
{
  "id": "t1",
  "createdAt": 1796205600000,
  "updatedAt": 1796316000000,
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
```

I exemplen använder vi korta id:n, till exempel `"t1"`. Riktiga id:n är längre.

Servern skickar **alltid alla fält**. Ett fält som inte har något värde är `null`. Det saknas aldrig.

### Fält som vi sätter

`null`  `string` betyder att fältet kan ha värdet `null` eller en text.

### Fält som servern sätter

Servern sätter de här värdena. Vi ändrar dem inte.

### Fält för framtida funktioner

Fälten finns redan nu, så att dataschemat inte behöver ändras senare. Men det finns inga endpoints som använder dem ännu. Vi bygger ingenting med dem nu. Vi låter dem vara `null`.

### Tillåtna värden för `priority`

`priority` kan bara ha ett av de här värdena. Servern säger nej till alla andra värden.

Värdena är alltid på engelska och med små bokstäver. På sidan kan vi visa en svensk text, till exempel "Hög" för `"high"`.

### Är todon klar?

Det finns inget fält som heter "klar". Vi tittar på `completedAt` i stället:

- Om `completedAt` är `null`, är todon **inte** klar.
- Om `completedAt` har ett tal, är todon klar. Talet visar när den blev klar.

```js
if (todo.completedAt === null) {
  console.log("Todon är inte klar.");
}
```

Varför ett datum och inte bara `true` eller `false`? Med ett datum sparar servern också **när** todon blev klar.

---

## Fält som vi inte använder

Alla grupper i klassen använder samma API och samma dataschema. Därför har en `ToDo` fler fält än vår grupp behöver. Det finns två skäl:

1. **Andra grupper behöver dem.** En grupp visar kanske `priority`, en annan visar `dueAt`.
2. **Framtida funktioner behöver dem.** Vi fortsätter med projektet efter kursen. Då kan vi bygga mer med samma data.

Gruppens plan (`group-plan.md`) bestämmer vilka fält vi använder. Bara `title` måste alltid finnas. Så här gör vi med de andra fälten:

- **Vi visar dem inte.** Om vår app inte har prioritet, visar vi inte `priority` på sidan.
- **Vi låter dem vara.** När vi skapar en todo, skickar vi inte fältet. Då blir värdet `null`.
- **Vi behåller dem när vi ändrar en todo.** Vi använder spread, `{ ...todo }`, så att alla fält följer med. Läs mer i [API-dokumentationen](api.md#ändra-en-todo).

Senare kan servern också skicka nya fält som inte finns här. Vi bryr oss inte om dem. Vår kod fungerar ändå, så länge vi bara läser de fält som vi behöver.

---

## Text i fälten

Servern gör två saker med all text som vi skickar:

1. Servern tar bort mellanslag i början och i slutet. `"  Köpa mjölk "` blir `"Köpa mjölk"`.
2. Om texten blir tom, sparar servern `null`. Både `""` och `"   "` blir `null`.

`title` måste ha en text. Om vi skickar en tom `title`, svarar servern med statuskoden `400`.

Ett textfält som kan vara tomt är alltså `null`, aldrig `""`. Vi kontrollerar det så här:

```js
if (todo.description === null) {
  console.log("Todon har ingen beskrivning.");
}
```

---

## Datum och tid

JSON kan inte spara ett datum. Därför sparar servern alla tider som ett tal. Talet är antalet millisekunder sedan den 1 januari 1970. Vi kallar talet för en **tidsstämpel**.

Exempel: `1798070400000` är den 24 december 2026.

Ett större tal är en senare tid. Därför kan vi sortera på tid på samma sätt som vi sorterar andra tal:

```js
const newestFirst = [...todos].sort((a, b) => {
  return b.createdAt - a.createdAt;
});
```

### Visa ett datum på sidan

Vi gör om talet till ett datum med `new Date`. Sedan gör vi om datumet till text med `toLocaleDateString`:

```js
const dueText = new Date(todo.dueAt).toLocaleDateString("sv-SE");
```

`dueText` blir `"2026-12-24"`. `"sv-SE"` betyder att vi vill ha datumet på svenskt sätt.

Kontrollera först att fältet inte är `null`. Annars visar sidan fel datum.

### Tiden just nu

`Date.now()` ger en tidsstämpel för just nu. Vi använder den när användaren markerar en todo som klar:

```js
const completedAt = Date.now();
```

### Ett datum från ett formulär

Ett `input`-element med `type="date"` visar en kalender. Vi läser det valda datumet som en tidsstämpel med `valueAsNumber`:

```js
const dueAt = dueInput.valueAsNumber;
```

Om användaren inte har valt ett datum, är värdet `NaN`. Då ska vi skicka `null` i stället.

---

## Borttagna todos

När användaren tar bort en todo, finns todon kvar på servern. Servern sätter bara en tidsstämpel i `deletedAt`.

Servern skickar inte borttagna todos till oss. Vi behöver alltså inte filtrera bort dem själva. Vi kan inte heller få tillbaka en borttagen todo.