# HIMS - Interview Guide (simple words)

## 1. Say this first (30 seconds)
"HIMS is a hospital management website. Different people log in: hospital admin, administration, doctor,
medical store and patient. Each one sees different screens. It is built with React for the screens,
Node.js with Express for the server, and PostgreSQL for the database. One system can serve many hospitals,
and each hospital only sees its own data."

## 2. The 3 parts (draw this on paper)
```
 Browser (React)  --->  Server (Node + Express)  --->  Database (PostgreSQL)
 what you see           rules + security               where data is saved
 folder: client         folder: server                 file: server/db.js
```
- The browser asks the server: "give me all patients".
- The server checks: "is this person logged in? are they allowed?"
- Then it asks the database and sends the answer back.

## 3. Where is what (open files in this order)
| Order | File | One-line meaning |
|---|---|---|
| 1 | client/src/menu.js | the left menu and which role sees which item |
| 2 | client/src/Login.jsx | "Who are you?" and the login form |
| 3 | client/src/App.jsx | main frame: menu, top bar, shows the chosen page |
| 4 | client/src/pages/PatientsPage.jsx | a tiny page: just a list of fields |
| 5 | client/src/DataPage.jsx | the reusable table + Add/Edit form used by all pages |
| 6 | client/src/dashboards/ | one dashboard file per role |
| 7 | server/index.js | starts the server and connects everything |
| 8 | server/routes/auth.js | register and login |
| 9 | server/middleware.js | checks the login token |
| 10 | server/permissions.js | who can open which table |
| 11 | server/routes/crud.js | add / see / change / delete (written once, used for all tables) |
| 12 | server/routes/dashboard.js | the numbers for each role's dashboard |
| 13 | server/db.js | database connection and tables |

(server/seed.js only adds sample data. You do not need to explain it.)

## 4. Three flows to explain
**Login:** choose role -> type email + password -> server checks the password -> sends back a token (entry pass)
-> the website saves it and sends it with every request.

**Add a patient:** click "Add Patient" -> DataPage sends POST /api/patients -> server checks permission
-> saves a row in the patients table -> the table reloads.

**Prescription:** doctor writes it and sets "Authorized" -> medical store sees "Give medicine"
-> server checks the doctor authorized it and stock is enough -> stock goes down.

## 4b. Two versions (important for the GitHub link)
- **Full version** = React + Node/Express + PostgreSQL. This is the real project (folders `client` and `server`).
- **Hosted version** on GitHub Pages = the same React screens, but GitHub can only host plain files, so a small file
  `client/src/localApi.js` pretends to be the server inside the browser and saves data in the browser (localStorage).
- The built website files (`index.html`, `assets`) sit in the main folder so GitHub Pages can show them.
- Say it clearly: "The live link is for viewing and trying the screens. The real backend with PostgreSQL is in the server folder."

## 5. Questions you may get
1. **Why React?** It builds screens from small reusable pieces (components).
2. **Why Node and Express?** Same language (JavaScript) on both sides, and Express makes web addresses (routes) easy.
3. **Why PostgreSQL?** Hospital data has relations (patients, bills, doctors), so a relational database fits.
4. **What is multi-tenant?** Many hospitals use one system. Every table has hospital_id, and every query filters by it.
5. **How do different users see different screens?** menu.js lists which roles see each menu item,
   and permissions.js on the server decides what data they can read or change.
6. **Is hiding a menu enough for security?** No. The server also checks permission on every request (permissions.js).
7. **How are passwords stored?** Hashed with bcrypt, never as plain text.
8. **What is the token?** A JWT. After login the server gives it, and the website sends it with each request.
9. **What is crud.js?** One reusable file for the 4 actions (see, add, change, delete) for any table.
10. **How does a doctor see only his patients?** crud.js adds "AND doctor = his name" to the query.
11. **How does a patient see only his data?** The login is linked to one patient record, and the server filters by it.
12. **How does the dark mode work?** Colours are CSS variables. The theme dropdown changes the data-theme attribute.
13. **How are charts made?** I draw them with SVG from the numbers the server sends (components/Charts.jsx).
14. **What is a component?** A small reusable piece of screen, like Card or SimpleTable.
15. **What is state?** Data a component remembers (for example the search text). When it changes the screen updates.
16. **What is useEffect?** Code that runs when a page opens, for example loading data from the server.
17. **What is an API route?** A web address the server answers, like /api/patients.
18. **How do you run it?** `npm run setup` once, then `npm start`, open localhost:5002. Or Docker compose.
19a. **Why does the live link not use PostgreSQL?** GitHub Pages hosts only static files. For a real online version I would host
    the Node server and PostgreSQL on a service like Render or Railway.
19. **What is not done yet?** HTTPS, automatic backups, file upload for scan images, automated tests, a staff edit screen.
20. **What would you improve?** Add tests, file upload for reports, email reminders, and use a real secret and HTTPS in production.

## 6. Be honest (important)
If they ask how you built it, say what is true. For example:
"I built it with help from an AI assistant, then I studied the code file by file. I can explain how it works
and I can change things in it." Then **actually do the study** - open each file, change one small thing
(a label, a colour), rebuild, and see the result. Interviewers can tell the difference between someone who
understands the code and someone who only memorised answers, and a short honest answer beats a bluff.

## 7. A good 5-minute demo
1. Login page: show the role cards.
2. Doctor (iyer@citycare.com): dashboard, Patient File, write a prescription and Authorize it.
3. Medical store (pharmacy@citycare.com): Prescription Queue, give the medicine, see the stock go down.
4. Administration (manager@citycare.com): doctor earnings table.
5. Patient (rahul@citycare.com): own file, reports, bill.
6. Hospital Admin: Staff & Logins. Change theme to Dark and Black.
