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
`);

console.log("Database initialized: events table ready");