import Database from "better-sqlite3";

export const db = new Database("timetable.db");

db.exec(`
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT UNIQUE,
  title TEXT,
  course TEXT,
  room TEXT,
  location TEXT,
  startTime TEXT,
  endTime TEXT,
  status TEXT,
  raw TEXT,
  updatedAt TEXT
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  eventUid TEXT,
  read INTEGER DEFAULT 0,
  createdAt TEXT NOT NULL
);
`);

console.log("Database initialized: events + notifications tables ready");