# Data Center Rack Manager

A Next.js app for tracking network devices across data center racks. Built as a portfolio prototype.

## Features

- **Device inventory** — hostname, IPs, HW type, manufacturer, model, serial number, install date, OS version
- **Rack management** — per-rack contacts (name, email, mobile)
- **Lab contact** — single lab-level contact
- **Simulated ping** — periodic status checks (up / degraded / down) with latency
- **Inline editing** — click the pencil icon on any row to edit missing fields
- **Excel export** — downloads a `.xlsx` file with all devices and rack contacts
- **Email form** — single-click mailto form to send the report
- **Activity log** — every action and error is logged with timestamps

## Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [Neon](https://neon.tech/) (PostgreSQL serverless)
- [Tailwind CSS](https://tailwindcss.com/)
- [xlsx](https://www.npmjs.com/package/xlsx) for Excel export
- [lucide-react](https://lucide.dev/) for icons
- Deployed on [Vercel](https://vercel.com/)

## Setup

1. Clone the repo
2. Copy `.env.example` to `.env.local` and add your Neon connection string
3. Run `npm install`
4. Run `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)
6. Click **Initialize Database** to create tables and load sample data

## Deploying to Vercel

1. Push to GitHub
2. Import the repo in Vercel
3. Add `DATABASE_URL` as an environment variable (your Neon connection string)
4. Deploy

Portfolio concept. All device data is simulated.
