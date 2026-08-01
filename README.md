# 🚀 HackNest - Autonomous Multi-Role Hackathon Management System

> A comprehensive, modern, multi-role platform for hosting, organizing, evaluating, and managing end-to-end hackathons.

---

## 🌐 Live Demo & Deployment Links

- **Frontend App**: [Deploying on Vercel / Render](https://hacknest-platform.vercel.app) *(Replace with your live deployed frontend URL)*
- **Backend API Server**: [https://hacknest-backend.onrender.com](https://hacknest-backend.onrender.com) *(Replace with your live deployed API URL)*
- **GitHub Repository**: [https://github.com/OmGupta03/HackNest-](https://github.com/OmGupta03/HackNest-)

---

## ✨ Core Features & Workflows

### 1. 👥 Multi-Role Support
- **Organizers**: Host new hackathons, define custom criteria, approve team applications, and publish standings.
- **Participants**: Register solo or with a team, track application status, and submit project details.
- **Judges**: Access assigned hackathon rubrics, inspect project submissions, and assign scores per criterion with direct inputs.
- **System Admins**: Global overview, takedown controls, and platform health analytics.

### 2. 🔐 Authentication & Security
- Native JWT authentication with HTTP-only cookies.
- Google OAuth Integration with Google Identity Services SDK.

### 3. 🎯 Simplified Submission & Judging
- Streamlined Project Submission Form (Project Name, Problem Statement, Solution Description).
- Real-time Leaderboard with instant score updates and winner announcement wizard.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TailwindCSS, React Hook Form, React Router v6, React Icons.
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, Google Auth Library.
- **Styling**: Modern dark mode UI with glassmorphism and HSL color palettes.

---

## 🚀 Quick Deployment Guide

### Option 1: Deploying Backend on Render / Railway
1. Push project to GitHub (already completed).
2. Go to [Render.com](https://render.com) and create a **New Web Service**.
3. Select repo `OmGupta03/HackNest-` and set **Root Directory** to `hackhub-backend`.
4. Set Build Command to `npm install` and Start Command to `node server.js`.
5. Add Environment Variables:
   - `MONGO_URI`: `mongodb+srv://<username>:<password>@cluster.mongodb.net/hackhub`
   - `JWT_SECRET`: `your_jwt_secret`
   - `CLIENT_URL`: `https://your-frontend.vercel.app`
   - `GOOGLE_CLIENT_ID`: `61391515637-mgf8ssf0rba7j98irpomf2ar50ed2nmc.apps.googleusercontent.com`

### Option 2: Deploying Frontend on Vercel
1. Go to [Vercel.com](https://vercel.com) and import `OmGupta03/HackNest-`.
2. Set **Root Directory** to `hackhub-frontend`.
3. Set Environment Variables:
   - `VITE_API_BASE_URL`: `https://your-backend.onrender.com/api`
   - `VITE_GOOGLE_CLIENT_ID`: `61391515637-mgf8ssf0rba7j98irpomf2ar50ed2nmc.apps.googleusercontent.com`
4. Deploy!

---

## 📜 License
Distributed under the MIT License. Built for hackathon organizers and builders worldwide.
