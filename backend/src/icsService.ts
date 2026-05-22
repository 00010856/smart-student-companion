import ical from "node-ical";
import dotenv from "dotenv";
import { db } from "./db";
import { detectCampus, extractRoom } from "./campus";
dotenv.config();

type NormalizedEvent = {
  uid: string; title: string; course: string; teacher: string; room: string; campus: string;
  location: string; startTime: string; endTime: string; status: string; raw: string; lastSeenAt: string; updatedAt: string;
};

function inferCourse(title: string) {
  return title.replace(/\s*[-–|].*$/, "").trim() || title;
}

function inferTeacher(description = "") {
  const match = description.match(/(?:enseignant|teacher|professor|professeur)\s*:?\s*([^\n]+)/i);
  return match ? match[1].trim() : "";
}

function statusFromEvent(summary = "", description = "") {
  const s = `${summary} ${description}`.toLowerCase();
  if (s.includes("annul") || s.includes("cancel")) return "cancelled";
  return "scheduled";
}

function normalizeEvent(event: any, seenAt: string): NormalizedEvent {
  const title = event.summary || "Untitled class";
  const locationText = event.location || event.description || "";
  const room = extractRoom(locationText);
  const campus = detectCampus(`${room} ${locationText}`);
  return {
    uid: event.uid || `${title}-${event.start?.toISOString?.()}`,
    title,
    course: inferCourse(title),
    teacher: inferTeacher(event.description || ""),
    room,
    campus,
    location: event.location || room,
    startTime: event.start.toISOString(),
    endTime: event.end.toISOString(),
    status: statusFromEvent(title, event.description || ""),
    raw: JSON.stringify(event),
    lastSeenAt: seenAt,
    updatedAt: seenAt
  };
}

function createNotification(type: string, message: string, eventUid?: string) {
  db.prepare(`INSERT INTO notifications (type, message, eventUid, createdAt) VALUES (?, ?, ?, ?)`)
    .run(type, message, eventUid || null, new Date().toISOString());
}

function saveChange(eventUid: string, changeType: string, fieldName: string, oldValue: string, newValue: string) {
  db.prepare(`INSERT INTO event_changes (eventUid, changeType, fieldName, oldValue, newValue, detectedAt) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(eventUid, changeType, fieldName, oldValue, newValue, new Date().toISOString());
}

export async function syncICS() {
  const url = process.env.ADE_ICS_URL;
  if (!url || url.includes("YOUR_ADE")) throw new Error("Missing ADE_ICS_URL in backend/.env");
  const parsed = await ical.async.fromURL(url);
  const seenAt = new Date().toISOString();

  const existingByUid = new Map<string, any>();
  for (const row of db.prepare("SELECT * FROM events").all() as any[]) existingByUid.set(row.uid, row);

  const upsert = db.prepare(`
    INSERT INTO events (uid,title,course,teacher,room,campus,location,startTime,endTime,status,raw,lastSeenAt,updatedAt)
    VALUES (@uid,@title,@course,@teacher,@room,@campus,@location,@startTime,@endTime,@status,@raw,@lastSeenAt,@updatedAt)
    ON CONFLICT(uid) DO UPDATE SET
      title=@title, course=@course, teacher=@teacher, room=@room, campus=@campus, location=@location,
      startTime=@startTime, endTime=@endTime, status=@status, raw=@raw, lastSeenAt=@lastSeenAt, updatedAt=@updatedAt
  `);

  let inserted = 0, updated = 0;
  const seenUids = new Set<string>();

  for (const value of Object.values(parsed) as any[]) {
    if (value.type !== "VEVENT" || !value.start || !value.end) continue;
    const ev = normalizeEvent(value, seenAt);
    seenUids.add(ev.uid);
    const old = existingByUid.get(ev.uid);
    if (!old) {
      inserted++;
      createNotification("new_event", `New class added: ${ev.course}`, ev.uid);
    } else {
      for (const field of ["room", "startTime", "endTime", "status"] as const) {
        if ((old[field] || "") !== (ev[field] || "")) {
          saveChange(ev.uid, field === "status" ? "status_change" : "event_update", field, old[field] || "", ev[field] || "");
          createNotification("event_update", `${ev.course}: ${field} changed`, ev.uid);
          updated++;
        }
      }
    }
    upsert.run(ev);
  }

  for (const old of existingByUid.values()) {
    if (!seenUids.has(old.uid) && old.status !== "removed") {
      db.prepare("UPDATE events SET status='removed', updatedAt=? WHERE uid=?").run(seenAt, old.uid);
      saveChange(old.uid, "removed", "status", old.status, "removed");
      createNotification("removed", `Class removed: ${old.course}`, old.uid);
    }
  }

  return { inserted, updated, syncedAt: seenAt };
}
