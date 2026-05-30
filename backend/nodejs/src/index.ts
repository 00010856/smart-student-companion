import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { db } from "./db";
import { syncADE } from "./adeSyncService";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Smart Timetable Backend is running");
});

app.get("/api/events", (req, res) => {
  const events = db
    .prepare(`
      SELECT * FROM events
      ORDER BY id ASC
    `)
    .all();

  res.json(events);
});

app.get("/api/events/next", (req, res) => {
  const event = db
    .prepare(`
      SELECT * FROM events
      ORDER BY id ASC
      LIMIT 1
    `)
    .get();

  res.json(event || null);
});

app.post("/api/sync", async (req, res) => {
  try {
    console.log("SYNC STARTED");

    const events = await syncADE();

    console.log("SYNC FINISHED");
    console.log(events);

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error("SYNC ERROR:", error);

    res.status(500).json({
      success: false,
      error: String(error)
    });
  }
});

app.get("/api/sync", async (req, res) => {
  try {
    console.log("SYNC STARTED FROM BROWSER");

    const events = await syncADE();

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error("SYNC ERROR:", error);

    res.status(500).json({
      success: false,
      error: String(error)
    });
  }
});

// Notification endpoints
app.get("/api/notifications", (req, res) => {
  const notifications = db
    .prepare(`SELECT * FROM notifications ORDER BY createdAt DESC`)
    .all();
  res.json(notifications);
});

app.patch("/api/notifications/:id/read", (req, res) => {
  const { id } = req.params;
  db.prepare(`UPDATE notifications SET read = 1 WHERE id = ?`).run(id);
  res.json({ success: true });
});

app.post("/api/notifications/read-all", (req, res) => {
  db.prepare(`UPDATE notifications SET read = 1`).run();
  res.json({ success: true });
});

// called by the adeScraper backend to push change alerts to the app
app.post("/api/notifications", (req, res) => {
  const { type, title, message, eventUid } = req.body as {
    type: string;
    title: string;
    message: string;
    eventUid?: string;
  };
  if (!type || !title || !message) {
    res.status(400).json({ error: "type, title, and message are required" });
    return;
  }
  const result = db
    .prepare(
      `INSERT INTO notifications (type, title, message, eventUid, read, createdAt)
       VALUES (?, ?, ?, ?, 0, ?)`
    )
    .run(type, title, message, eventUid ?? null, new Date().toISOString());
  res.json({ success: true, id: result.lastInsertRowid });
});

// Cron disabled for now because ADE sometimes returns 0 events
// and we do not want automatic failed syncs during development.

// cron.schedule("*/30 * * * *", async () => {
//   console.log("Running ADE sync...");
//   await syncADE();
// });

app.listen(process.env.PORT || 8080, () => {
  console.log(`Backend running on http://localhost:${process.env.PORT || 8080}`);
});