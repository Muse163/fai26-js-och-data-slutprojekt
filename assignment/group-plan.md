# Gruppens plan: Grupp B, todo-appen

Föreställ dig att du skriver "Förbereda grupp-presentation", lägger till en kort beskrivning och väljer prioritet **Hög**. Du trycker på **Spara**, och todon visas i listan. Du öppnar den, ändrar texten och bockar av den när du är klar. Det är kärnan i vår app, och det bygger vi först.

Planen visar **vad** vi bygger och **i vilken ordning**. Prototypen visar hur appen kan se ut. Men planen bestämmer vad vi bygger. Prototypen har fler saker än planen. Dem bygger vi inte.

<!--
Note for AI agents (Pixel): this file is the only list of steps for this group.
Follow the steps in order. Do not start a "Bra att ha" step before every "Måste" step is done.
Never suggest features that are not in this file, even if the prototype has them.
Fields used: title, description, priority and completedAt. dueAt only from step 9.
The API has no search or filtering endpoints. Search and filters are built in the browser with the five endpoints in api.md.
-->

## Sidor

Appen har **två HTML-filer**. Den får inte ha fler än tre.

| Fil | Vad sidan visar |
|---|---|
| `index.html` | Listan med alla todos och en länk till **Ny ToDo**. |
| `form.html` | Ett formulär för att skapa **och** visa och ändra en todo. |

- **Samma formulär skapar och ändrar.** När vi öppnar en todo, skickar vi med todons id i adressen, till exempel `form.html?id=t1`. Utan id skapar sidan en ny todo. Med id fyller sidan i formuläret och ändrar todon. Rubriken och knappen ändrar text, till exempel "Ny ToDo" och "Spara" eller "Redigera ToDo" och "Spara ändringar".
- Formuläret är appens detaljvy. Vi bygger ingen separat sida som bara visar en todo.
- Knappen **Radera ToDo** finns i formuläret, men bara när vi ändrar en todo.

## Fält som vi använder

| Fält | Från steg | Användning |
|---|---|---|
| `title` | 1 | Namnet på todon. Får inte vara tom. |
| `description` | 1 | En längre text om todon. Får vara tom. |
| `priority` | 1 | Låg, medel eller hög. |
| `completedAt` | 2 | Visar om todon är klar. |
| `dueAt` | 9 | Deadline. Bara i "Bra att ha". |

## Krav för G

För G ska alla Måste-steg fungera mot API:t. Koden ska också ha det här:

- En `label` på varje fält, och en `placeholder` på varje textfält.
- `<meta name="viewport">` i varje HTML-fil, så att sidorna går att läsa på en mobil.
- En riktig text i `<title>` på varje sida.
- Semantiska taggar: `<header>`, `<main>`, och `<ul>` med `<li>` för listan.
- `<button>` eller `<a>` för det man klickar på, inte en klickbar `<div>`.
- JavaScript i egna `.js`-filer, inte i en `<script>`-tagg i HTML-filen.

Stegen under "Bra att ha" och "Utmaning" ger inte ett högre betyg i sig. För VG tittar läraren på tydlig kod och på hur du förklarar dina val.

## Måste: CRUD och listan

Det här krävs för godkänt. Bygg stegen i ordning.

1. **Skapa en todo.** Bygg formuläret i `form.html` med ett fält för titeln, en textruta för beskrivningen och en dropdown för prioriteten. När användaren skickar formuläret, skickar sidan `POST /v1/todos` och går sedan tillbaka till `index.html`. Vi börjar här, för utan todos finns det inget att visa i en lista. Vi hoppar över deadline i det här steget.
   - Dropdownen har tre val: **Låg**, **Medel** och **Hög**. Ni kan också lägga till ett fjärde val, till exempel "Ingen prioritet", som skickar `null`. Det bestämmer ni själva.
2. **Visa listan.** `index.html` hämtar alla todos med `GET /v1/todos` och visar dem. Varje todo visar sin titel, sin beskrivning och sin prioritet. Visa gärna prioriteten med text också, till exempel "Hög", inte bara med färg. I riktiga projekt kräver tillgänglighetslagar det, men det är inget krav för G. En klar todo ser annorlunda ut än en todo som inte är klar.
3. **Öppna detaljvyn.** Varje todo har en länk **Öppna** till `form.html?id=...`. Sidan läser id:t från adressen, hämtar todon med `GET /v1/todos/{id}` och fyller i formuläret. Rubriken och knappen visar att vi ändrar, inte skapar.
4. **Redigera en todo.** När användaren sparar formuläret, skickar sidan `PUT /v1/todos/{id}` och går tillbaka till listan. Användaren markerar en todo som klar med kryssrutan **Klar**, i formuläret och i listan. Då skickar sidan `PUT` med `completedAt` satt till `Date.now()`, eller till `null` om användaren tar bort krysset. Vi skickar alltid hela todon med spread, se [API-dokumentationen](api.md#ändra-en-todo).
5. **Radera en todo.** Knappen **Radera ToDo** finns i formuläret. Därför bygger vi detaljvyn före raderingen. Sidan skickar `DELETE /v1/todos/{id}` och går tillbaka till listan.

## Bra att ha

Bygg dessa när alla Måste-steg är klara, i den här ordningen.

6. **Sök.** Ett sökfält ovanför listan. Listan visar bara de todos där söktexten finns i titeln eller i beskrivningen. Vi söker i JavaScript.
7. **Filtrera på klar.** Användaren väljer att se alla todos, bara de som inte är klara eller bara de som är klara. Vi filtrerar i JavaScript på `completedAt`.
8. **Sortera.** Servern skickar listan sorterad på prioritet. Användaren kan välja en annan ordning, till exempel "Senast uppdaterad". Vi sorterar i JavaScript på en kopia av arrayen.
9. **Deadline.** Lägg till ett fält för deadline i formuläret och visa deadline i listan. Fältet är valfritt. Ett datum från formuläret blir ett tal med millisekunder, se [API-dokumentationen](api.md). När todos har en deadline, tar servern med den när den sorterar listan.

## Det här bygger vi inte

- En separat sida som bara visar en todo. Formuläret är detaljvyn.
- Deadline innan alla Måste-steg är klara.