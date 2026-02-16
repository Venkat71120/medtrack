# 💊 MedTrack — Medicine Management System

A full-stack web application to track your father's medicines, doctor appointments, medical tests, and healthcare expenses with smart notifications.

---

## Features

- **Medicine Tracking** — Add tablets/injections with units, frequency, cost, and timing. Auto-calculates when medicine expires.
- **Smart Notifications** — Alerts when medicines are running out, with budget estimates.
- **Doctor Appointments** — Schedule visits with pre-visit test reminders (notifies X days before).
- **Budget Dashboard** — Complete cost breakdown: monthly medicine costs, doctor visits, test fees, and urgent refill budgets.
- **Email Notifications** — Daily cron job checks for expiring medicines and sends email alerts (configurable).
- **Persistent Data** — SQLite database, no external database needed.

---

## Tech Stack

| Layer     | Technology                     |
|-----------|-------------------------------|
| Frontend  | React 18 + Vite               |
| Backend   | Node.js + Express             |
| Database  | SQLite (via better-sqlite3)   |
| Scheduler | node-cron (daily 8 AM alerts) |
| Email     | Nodemailer (optional SMTP)    |

---

## Quick Start (Development)

```bash
# 1. Install all dependencies
npm run install:all

# 2. Start both server + client
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

---

## Production Deployment (Shared Hosting with Node.js)

### Step 1: Build the React frontend
```bash
cd client
npm install
npm run build
```
This creates `client/dist/` with static files.

### Step 2: Install server dependencies
```bash
cd server
npm install
```

### Step 3: Configure environment
```bash
cp .env.example .env
# Edit .env with your settings (PORT, SMTP if needed)
```

### Step 4: Start the server
```bash
NODE_ENV=production node server/index.js
```

The Express server serves both the API and the built React frontend.

### Hosting Options

**Shared hosting with Node.js (e.g., Hostinger, A2 Hosting):**
1. Upload the entire `medtrack` folder
2. Set Node.js app entry point to `server/index.js`
3. Set `NODE_ENV=production`
4. Build the client first (or build locally and upload `client/dist/`)

**VPS / Cloud (DigitalOcean, AWS, etc.):**
1. Clone the repo
2. Run `npm run install:all && npm run build`
3. Use PM2: `pm2 start server/index.js --name medtrack`

**Hostinger Cloud Hosting:**
1. Go to Node.js section in hPanel
2. Set startup file: `server/index.js`
3. Set Node.js version: 18+
4. Upload files via File Manager or Git
5. Run `npm run install:all && npm run build` via terminal

---

## Email Notifications Setup

To enable daily email alerts for expiring medicines:

1. Edit `.env` or `server/index.js`
2. Uncomment the nodemailer section in `server/index.js`
3. For Gmail: Create an [App Password](https://myaccount.google.com/apppasswords)

```env
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=abcd-efgh-ijkl-mnop
```

The cron job runs daily at **8:00 AM** and sends alerts for medicines expiring within their notification window.

---

## API Endpoints

| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | /api/dashboard        | Dashboard + alerts       |
| GET    | /api/medicines        | List all medicines       |
| POST   | /api/medicines        | Add medicine             |
| PUT    | /api/medicines/:id    | Update medicine          |
| DELETE | /api/medicines/:id    | Soft-delete medicine     |
| GET    | /api/appointments     | List all appointments    |
| POST   | /api/appointments     | Add appointment + tests  |
| PUT    | /api/appointments/:id | Update appointment       |
| DELETE | /api/appointments/:id | Delete appointment       |
| GET    | /api/settings         | Get app settings         |
| PUT    | /api/settings         | Update settings          |

---

## Project Structure

```
medtrack/
├── server/
│   ├── index.js        # Express API + cron + static serving
│   ├── db.js           # SQLite setup
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Page-level components
│   │   ├── utils/      # API client + helpers
│   │   ├── App.jsx     # Main app with routing
│   │   ├── main.jsx    # Entry point
│   │   └── index.css   # Global styles
│   ├── index.html
│   └── vite.config.js
├── .env.example
├── package.json        # Root scripts
└── README.md
```

---

## License

MIT — Built with ❤️ for family healthcare management.
