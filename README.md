# Smart Student Timetable Companion App

> A modern, mobile-first companion app that transforms the raw university timetable into a rich, interactive experience — with campus navigation and direct access to course materials.

---

## Overview

The university exposes timetables on its intranet. While functional, the format is difficult to use on a daily basis: it lacks visual comfort, offers no integration with campus geography, and does not link to course resources.

This project exploits the RSS/ICS feed to build a polished companion app for students, replacing a plain data feed with a fully-featured scheduling assistant.

---

## Features

### Data Collection & Integration
- Fetch, parse, and normalize the RSS/ICS timetable feed
- Handle recurring events, cancellations, and last-minute updates
- Synchronization mechanism that detects changes (room moves, time shifts, removals) and notifies the user

### Timetable Interface
- Clean calendar-style layout with **Day**, **Week**, and **Agenda** views
- Current and next class highlighted prominently
- Live class indicator with countdown progress

### Campus Navigation
- Geographic model of all campus sites (Arsenal, Anciennes Facultés, Manufacture des Tabacs)
- For each upcoming class: travel route from current location or previous classroom
- Travel time estimate and **"time to leave"** alert when classes are at different sites

### Course Materials
- Per-course resources panel linked to the corresponding course webpage
- Access to slides, assignments, and deadlines in one place
- Mark items as read and flag upcoming deadlines directly on the calendar

### Notifications & Smart Features
- Timely alerts for upcoming classes and room changes
- Deadline reminders surfaced on the calendar
- Smart sync that only notifies on meaningful schedule changes

---

## Deliverables

| Deliverable | Description |
|-------------|-------------|
| Mobile web application | Accessible from any mobile browser |
| Full source code | With inline documentation |
| Final report | Architecture, decisions, and outcomes |

---

## Project Structure

```
smart-student-companion/
├── backend/
│   ├── nodejs/          # Express + SQLite API — timetable sync & REST endpoints
│   └── src/             # .NET 10 backend (in progress)
└── mobile/              # React Native (Expo) mobile application
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile app | React Native · Expo · TypeScript |
| API server | Node.js · Express · SQLite |
| Timetable sync | ICS/RSS parsing · Puppeteer scraper |
| .NET backend | ASP.NET Core 10 (planned) |

---

## Getting Started

### Prerequisites
- Node.js 18+
- .NET 10 SDK
- Expo CLI (`npm install -g expo-cli`)

### 1. Node.js Backend

```bash
cd backend/nodejs
cp .env.example .env          # then fill in ADE_ICS_URL
npm install
npm run dev                   # starts on http://localhost:8080
```

### 2. Mobile App

```bash
cd mobile
npm install
npx expo start
```

Open in **Expo Go** on your phone, or press `w` for the web browser.

### 3. .NET Backend *(optional — in progress)*

```bash
cd backend
dotnet restore StudentCompanion.slnx
dotnet run --project src/StudentCompanion.Api
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/events` | All timetable events |
| `GET` | `/api/events/next` | Next upcoming class |
| `POST` | `/api/sync` | Trigger an ADE sync |

---

## Environment Variables

Create `backend/nodejs/.env` from `.env.example`:

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default `8080`) |
| `DATABASE_FILE` | SQLite file path (default `timetable.db`) |
| `ADE_ICS_URL` | Your ADE ICS calendar export URL |
| `SYNC_CRON` | Cron expression for automatic sync |
