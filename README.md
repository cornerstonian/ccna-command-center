# CCNA Command Center

**Browser-based Cisco IOS simulator. Built for CCNA candidates who want skills, not just a cert.**

![Status](https://img.shields.io/badge/status-active-00ff88?style=flat-square)
![Stack](https://img.shields.io/badge/stack-React%20%2F%20Supabase%20%2F%20Vercel-00d4ff?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-a855f7?style=flat-square)

**Live demo:** [ccna-command-center.vercel.app](https://ccna-command-center.vercel.app)

---

## What it is

CCNA Command Center is a hands-on study environment that runs entirely in the browser. It simulates a Cisco IOS terminal, generates subnetting challenges on demand, and delivers flashcard-based spaced repetition — all without installing Packet Tracer or paying for lab time. Progress is saved to the cloud when you sign in, so your streak and mastery carry across devices.

---

## Features

### Topology Lab
Practice real IOS command sequences against a live terminal emulator.

- 5 scenarios: Point-to-Point Serial, Star LAN, Router-on-a-Stick, OSPF Multi-Router, Standard ACL
- Simulated IOS prompt with context-aware command validation
- SVG network diagrams that animate as objectives are completed
- Objective checklist with step-by-step progress tracking
- Difficulty ratings: TECHNICIAN · ASSOCIATE · PROFESSIONAL
- Tab autocomplete and command history (↑ / ↓)

### Subnetting Arena
Drill subnetting under pressure with randomized challenges and a countdown timer.

- 5 challenge types: IP/CIDR Details, Host Requirements, Wildcard Masks, Binary Conversion, and more
- Countdown timer with streak tracking
- Accuracy percentage and score display
- Step-by-step solution breakdowns on demand
- Progress ring showing completion across the challenge set

### Flashcard Drills
Spaced-repetition flashcards across the full CCNA topic map.

- 60 cards across 9 categories: OSI Model, TCP/IP, Subnetting, VLANs, Routing Protocols, STP, ACLs, NAT, WAN
- 3D flip animation with keyboard shortcuts (Space to flip, 1–4 to rate)
- AGAIN / HARD / GOOD / EASY ratings drive deck ordering
- Mastery ring showing percentage of cards marked EASY
- Category filter to focus on weak areas

---

## Auth

No login required — all three modes are fully accessible as a guest.

Sign in with email and password to save your scores, streaks, and flashcard mastery across sessions and devices. Progress is stored in Supabase with Row Level Security so each user only ever sees their own data.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Inline styles with CSS-in-JS (JetBrains Mono + Orbitron) |
| Auth | Supabase Auth (email/password) |
| Database | Supabase PostgreSQL with Row Level Security |
| Hosting | Vercel |
| Responsive | CSS media queries, breakpoint at 768px |

---

## Roadmap

- [x] Guest mode (no login required)
- [x] User authentication
- [x] Progress persistence across devices
- [x] Mobile responsive layout
- [ ] Leaderboards
- [ ] Analytics dashboard
- [ ] Linux / Bash discipline
- [ ] Azure CLI discipline

---

## Local development

**Prerequisites:** Node.js 18+, a Supabase project with auth enabled.

```bash
# 1. Clone the repo
git clone https://github.com/cornerstonian/ccna-app.git
cd ccna-app

# 2. Install dependencies
npm install

# 3. Add environment variables
cp .env.example .env.local
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# 4. Start the dev server
npm run dev
```

The app runs at `http://localhost:5173`. Guest mode works without a Supabase connection; auth and progress saving require valid Supabase credentials.

---

## Author

**Lavoisier Cornerstone**
[github.com/cornerstonian](https://github.com/cornerstonian)
