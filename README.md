# HIMS - Hospital Information Management System

**Live website (GitHub Pages):** https://mohdnajeeb7080.github.io/hims/
The hosted version runs fully in the browser with sample data (GitHub cannot run Node.js or PostgreSQL).
The full version with a real database is the code in this repository (see "Run" below).

React (screens) + Node.js/Express (server) + PostgreSQL (database). Runs on http://localhost:5002

## Run
1. Start PostgreSQL and put its address in `server/.env` (see `server/.env.example`)
2. `npm run setup`   (one time)
3. `npm start`
4. Open http://localhost:5002 and choose who you are (Doctor, Patient ...)

Or with Docker: `docker compose up --build`

## Logins
| Role | Email | Password |
|---|---|---|
| Hospital Admin | admin@citycare.com | hospital123 |
| Administration | manager@citycare.com | manager123 |
| Doctor | iyer@citycare.com | doctor123 |
| Medical Store | pharmacy@citycare.com | pharmacy123 |
| Patient | rahul@citycare.com | patient123 |
| Platform Admin | superadmin@hims.com | admin123 |

More doctors: mehta@, khan@, sinha@, reddy@citycare.com (password doctor123)

## Read the code in this order
See INTERVIEW_GUIDE.md. Every file starts with a "FILE / Job" comment.

## Live website on GitHub Pages
The files `index.html`, `assets/` and `.nojekyll` in the main folder are the built website.
In GitHub: Settings > Pages > Source "Deploy from a branch" > Branch `main` and folder `/ (root)`.

After you change any code in `client/src`, run `npm run publish-site`, then commit and push.

## Two versions of the same project
| Version | Where | Data is stored in |
|---|---|---|
| Full | your computer / a server (`npm start`) | PostgreSQL |
| Hosted | GitHub Pages | the visitor's browser (`client/src/localApi.js`) |

Both use exactly the same screens. Only the back end is different.
