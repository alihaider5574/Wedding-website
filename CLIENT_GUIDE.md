# 💒 Luxury Wedding Website & Admin Panel — Client Delivery Guide

A complete, professional technical & operational handbook for opening, running, managing, and deploying the Wedding Website.

---

## 📌 Executive Overview

This project is a **modern, full-stack luxury wedding platform** featuring:
- **10 Elegant Interactive Sections**: Hero with Live Countdown, Our Story Timeline, Event Details with Google Maps, Travel & Accommodations, Wedding Party, Photo Gallery Slider, Interactive Digital RSVP Form, Gift Registry, FAQ Accordion, and Footer.
- **Passkey-Protected Admin Panel (`/admin`)**: Edit text, manage photos, track RSVPs, view meal breakdowns, and download song requests without editing code.
- **Modern Cloud Architecture**: Built with React (Vite), Express backend, Neon PostgreSQL Database, and Cloudinary image hosting.

---

## 🔒 Private Items & Confidentiality Notice

> [!IMPORTANT]
> The following credentials and data items are **private & confidential**. They must be kept secure and never shared publicly.

### 1. 🔑 Admin Panel Access Passkey
- **URL**: `https://<your-domain>.vercel.app/admin`
- **Default Passkey**: `wedding2026`
- **Purpose**: Grants full administrative access to edit website content, upload photos, and view guest RSVP data.
- **How to Change**: Update the `ADMIN_PIN` environment variable in your Vercel Project Settings.

### 2. 🛡️ Secret Environment Variables (`.env`)
The following environment variables contain sensitive connection keys and must remain secret:
- `DATABASE_URL`: Connection string to your private Neon PostgreSQL database containing guest records.
- `CLOUDINARY_API_KEY` & `CLOUDINARY_API_SECRET`: API access keys for your cloud image storage.
- `ADMIN_PIN`: Secret passkey for admin dashboard login.

> [!CAUTION]
> The `.env` file is included in `.gitignore` and **must never be committed to public GitHub repositories**. Always manage these keys securely inside Vercel's Environment Variables panel.

### 3. 📋 Private Guest RSVP Data
- All submitted guest RSVPs (Names, Emails, Meal Preferences, Song Requests, Notes, and Guest Counts) are private to the couple.
- RSVP data is stored securely in Neon PostgreSQL and is accessible only through the passkey-protected `/admin` dashboard.

---

## 🚀 1. How to Open the Project in Antigravity

**Antigravity** is your AI pair programming agentic IDE. Here is how to open and manage this project:

### Step 1: Open Folder
1. Launch **Antigravity**.
2. Click **File** ➔ **Open Folder...** (or press `Ctrl + O` on Windows / `Cmd + O` on Mac).
3. Select the `Wedding` project folder (`c:\Users\GEO COMPUTER S\Desktop\Wedding`).

### Step 2: Explore the Workspace
- `src/` — React frontend components & styling.
- `src/admin/` — Admin Panel tabs & components.
- `server.js` — Express backend API routes.
- `db.js` — Neon PostgreSQL database connection & query helpers.
- `.env` — Secret environment variables (Database URL, Cloudinary keys, Admin Passkey).
- `vercel.json` — Vercel serverless deployment & routing configuration.

---

## 💻 2. How to Run the Project Locally

### Step 1: Install Dependencies
Open the built-in terminal (`Ctrl + ~`) in Antigravity and run:
```bash
npm install
```

### Step 2: Set Up Environment Variables
Ensure your `.env` file in the project root contains your secret keys:
```env
DATABASE_URL=postgresql://neondb_owner:npg_X2yAIGLbw1pD@ep-lingering-snow-aydaf8jo-pooler.c-5.us-east-2.aws.neon.tech/neondb?sslmode=require
CLOUDINARY_CLOUD_NAME=n7dwstwv
CLOUDINARY_API_KEY=675784526235696
CLOUDINARY_API_SECRET=ZT_ptLahdVXP501cUx-L62RPpLI
ADMIN_PIN=wedding2026
PORT=3001
```

### Step 3: Start Development Servers
You can run both frontend and backend concurrently or separately:

**Option A: Running Frontend Dev Server**
```bash
npm run dev
```
👉 Access the public website at: `http://localhost:5173`
👉 Access the admin panel at: `http://localhost:5173/admin`

**Option B: Running Backend API Server Locally**
```bash
node server.js
```
👉 Access backend API overview at: `http://localhost:3001/api`

---

## 🌐 3. Deployment Guide (Free vs. Paid)

### 🆓 FREE Deployment Options

#### Option A: Vercel + Neon DB + Cloudinary (RECOMMENDED & PRE-CONFIGURED)
* **Cost**: $0 / month (100% Free Forever)
* **Performance**: Ultra-fast Serverless & Global Edge CDN
* **Database**: Neon PostgreSQL (Free Tier)
* **Media**: Cloudinary CDN (Free Tier)

**Step-by-Step Vercel Deployment**:
1. Push your latest code to GitHub:
   ```bash
   git add .
   git commit -m "Deploying to Vercel"
   git push origin main
   ```
2. Go to **[vercel.com](https://vercel.com/)** and log in.
3. Click **Add New...** ➔ **Project**.
4. Import your GitHub repository: `alihaider5574/Wedding-website`.
5. In the **Environment Variables** section, add the following 5 keys:
   - `DATABASE_URL` ➔ *(your Neon database URL)*
   - `CLOUDINARY_CLOUD_NAME` ➔ `n7dwstwv`
   - `CLOUDINARY_API_KEY` ➔ `675784526235696`
   - `CLOUDINARY_API_SECRET` ➔ `ZT_ptLahdVXP501cUx-L62RPpLI`
   - `ADMIN_PIN` ➔ `wedding2026`
6. Click **Deploy**.
   - Your live website will be generated at `https://<your-project>.vercel.app`
   - Admin Panel will be at `https://<your-project>.vercel.app/admin`

---

#### Option B: Render.com (Alternative Free Hosting)
* **Cost**: $0 / month
* **Limitations**: Server spins down after 15 minutes of inactivity (30-second cold start on first load).

**Step-by-Step Render Deployment**:
1. Sign up at **[render.com](https://render.com/)**.
2. Click **New +** ➔ **Web Service**.
3. Connect GitHub repository `alihaider5574/Wedding-website`.
4. Build Command: `npm install && npm run build`
5. Start Command: `node server.js`
6. Add the same Environment Variables (`DATABASE_URL`, `CLOUDINARY_*`, `ADMIN_PIN`).

---

### 💳 PAID Deployment Options (For High-End Production)

If the client wants a **custom domain** (e.g., `www.alexanderandisabella.com`), zero downtime, and dedicated server capacity:

#### Option A: Vercel Pro + Custom Domain
* **Cost**: ~$20 / month (or $12/year if only buying custom domain on Vercel Free Plan)
* **Benefits**:
  - Custom branded domain (`www.ourwedding2026.com`) with automated SSL Certificate.
  - Unlimited serverless function execution & team collaboration.
  - Zero server maintenance.

**How to Add Custom Domain on Vercel**:
1. Deploy on Vercel (Free).
2. Go to Project Settings ➔ **Domains**.
3. Enter client's domain name (e.g. `alexanderandisabella.com`).
4. Update DNS records (CNAME/A record) at Namecheap/GoDaddy as directed by Vercel.

---

#### Option B: DigitalOcean / AWS VPS (Self-Hosted Dedicated Server)
* **Cost**: ~$5 – $12 / month
* **Benefits**:
  - Full server control with Node.js PM2 process manager or Docker container.
  - Dedicated CPU/RAM with zero cold starts.

**Deployment Outline**:
1. Create a $6/mo Ubuntu Droplet on DigitalOcean.
2. Install Node.js, Git, and NGINX reverse proxy.
3. Clone repository, run `npm run build` and `pm2 start server.js`.
4. Point custom domain A Record to Droplet IP and issue free SSL using Certbot (`sudo certbot --nginx`).

---

## 🔑 4. Client Handover Checklist

When delivering this project to your client, send them this summary:

1. **Website URL**: `https://<your-app>.vercel.app/`
2. **Admin Dashboard URL**: `https://<your-app>.vercel.app/admin`
3. **Admin Passkey**: `wedding2026` *(Can be updated in Vercel Environment Variables `ADMIN_PIN`)*
4. **Private Credentials**: Detailed in Section 🔒 **Private Items & Confidentiality Notice**.
5. **Features Ready for Use**:
   - Live Countdown timer updates automatically.
   - Guests can fill out RSVP form; responses appear instantly in `/admin` under the **RSVP** tab.
   - Photos can be uploaded directly in `/admin` under **Gallery**, **Hero**, **Story**, or **Party** tabs.
