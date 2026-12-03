# Academic Credit Bank System: Prototype

React (Vite, Tailwind, shadcn-style components, Framer Motion) + Python (FastAPI) + MongoDB.
Built from the SRS (11 functional requirements) and the DFDs (Level 0 to Level 3) of Roll No. 13000124139.
The site opens on a public landing page (`/`); sign in at `/login`.

## 1. Prerequisites
| Tool | Version | Check |
|---|---|---|
| Node.js | 20.19 or newer | `node -v` |
| Python | 3.10 or newer (3.12 recommended) | `python --version` |
| MongoDB | 6 or newer (Community or Atlas) | `mongosh --version` |

## 2. Connect the database (pick ONE)

**A. Local MongoDB (default).** Install MongoDB Community, make sure the service is running
(Windows: it starts automatically; macOS: `brew services start mongodb-community`; Linux: `sudo systemctl start mongod`).
Nothing else to do: `backend/.env` already points to `mongodb://localhost:27017`.

**B. Docker.** From this folder run `docker compose up -d`. MongoDB is then on `localhost:27017`.

**C. MongoDB Atlas (cloud).** Create a free cluster, add a database user, allow your IP, copy the connection string, and put it in `backend/.env`:
```
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net
```
The database `academic_credit_bank` and all collections are created automatically on first start. No manual schema work.
Collections: `user_master` (D1), `credit_master` (D2), `transfers`, `counters`.

(Emergency option: set `USE_MOCK_DB=true` in `backend/.env` to run with an in-memory database if you have no MongoDB yet. Data is lost on restart.)

## 3. Run the backend (terminal 1)
```bash
cd backend
python -m venv venv
# Windows:  venv\Scripts\activate        macOS/Linux:  source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Check http://localhost:8000/api/health: it should show `"mongo_connected": true`. API docs: http://localhost:8000/docs

## 4. Run the frontend (terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. Vite proxies `/api` and `/uploads` to the backend, so no extra config is needed.

## 5. Demo accounts (created on first start)
| Role | Email | Password |
|---|---|---|
| Student | student@acb.edu | Student@123 |
| Institution | institution@acb.edu | Inst@123 |
| Admin | admin@acb.edu | Admin@123 |

Set `SEED_DEMO=false` in `backend/.env` before the first run to create only the admin account.

## 6. Suggested demo flow
1. **Student**: dashboard, then *New claim* (try the duplicate course `CS101` to see validation fail, then a new code to succeed and get a Claim ID).
2. **Student**: *My claims*, track the Claim ID (status timeline).
3. **Admin**: *Verification queue*, approve or reject the claim (balance updates).
4. **Student**: *Transfer & redeem* using the new balance; try more than the balance to see the error.
5. **Institution**: *Submit credits* for `student@acb.edu`.
6. **Admin**: *Reports*, generate, export CSV.

## 7. SRS coverage (11 of 11)
| FR | Requirement | DFD process | Where |
|---|---|---|---|
| 1 | Registration / Login | 1.0 | `routers/auth.py`, `pages/Auth.jsx` |
| 2 | Enter Credit Claim | 2.1 | `NewClaim.jsx`, `POST /api/student/claims` |
| 3 | Validate Claim | 2.2.1 to 2.2.4 | same endpoint: fields, document, duplicate check |
| 4 | Store Claim | 2.3 | saved to `credit_master` |
| 5 | Generate Claim ID | 2.4 | `ACB-<year>-<seq>` |
| 6 | Track Claim Status | 2.6 | `MyClaims.jsx`, `GET /api/student/claims/{id}` |
| 7 | Record Institution Credits | 2.5 | `SubmitCredits.jsx`, `POST /api/institution/credits` |
| 8 | Credit Verification | 3.0 | `Verification.jsx`, `POST /api/admin/verify/{id}` |
| 9 | Transfer / Redemption | 4.0 | `Transfer.jsx`, `POST /api/student/transfers` |
| 10 | Update Credit Balance | 4.0 / 3.0 | balance = verified credits minus completed transfers (`utils.balance_for`) |
| 11 | Report Generation | 5.0 | `Reports.jsx`, `GET /api/admin/reports` |

Each SRS error case (invalid input, duplicate, insufficient balance, unknown Claim ID, empty report) returns a clear message in the UI.

## 8. Project structure
```
backend/app/  main.py database.py security.py utils.py seed.py routers/{auth,student,institution,admin}.py
frontend/src/ components/ui (shadcn-style) · components/{Layout,common} · pages/{Landing,Auth,student,institution,admin}
```
Uploaded supporting documents are stored in MongoDB (`documents` collection) and served at `/uploads/<file>`, so they survive Render redeploys.

## 9. Deploy (MongoDB Atlas + Render + Vercel)
1. **MongoDB Atlas**: create a cluster and a database user. In *Network Access* allow `0.0.0.0/0` (Render has no fixed IP on the free plan). Copy the `mongodb+srv://...` string; URL-encode special characters in the password.
2. **Render (backend)**: *New > Blueprint* and pick this repo (uses `render.yaml` at the repo root), or create a Web Service by hand with
   root directory `acb/backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, health check `/api/health`.
   Set `MONGO_URI`, `JWT_SECRET` (long random string), and `CORS_ORIGINS=https://<your-app>.vercel.app` (no trailing slash).
3. **Vercel (frontend)**: import the repo, set *Root Directory* to `acb/frontend` (framework: Vite), and add the environment variable
   `VITE_API_URL=https://<your-backend>.onrender.com` (no trailing slash). `vercel.json` makes page refreshes on deep links work.
4. After Vercel gives you the final URL, make sure it is in Render's `CORS_ORIGINS`, then redeploy the backend.

Note: the free Render plan sleeps when idle; the first request after a pause can take ~30-60 s.

## Troubleshooting
- *"Cannot reach MongoDB"* on backend start: MongoDB is not running or `MONGO_URI` is wrong.
- *Network error in the UI*: locally, the backend is not running on port 8000; on Vercel, `VITE_API_URL` is missing/wrong or the Vercel URL is not in `CORS_ORIGINS`.
- *`npm install` ERESOLVE on Vercel*: fixed; `@vitejs/plugin-react` is now v6, which supports Vite 8.
- *Port in use*: change `--port` for uvicorn and the proxy target in `frontend/vite.config.js`.
