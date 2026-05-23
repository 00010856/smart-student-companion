import { db } from "./db";
import { scrapeADE } from "./adeScraper";

function detectCampus(roomOrText: string) {
  const upper = roomOrText.toUpperCase();

  if (upper.includes("AR")) return "Arsenal";
  if (upper.includes("AF")) return "Anciennes Facultés";

  if (
    upper.includes("MB") ||
    upper.includes("MC") ||
    upper.includes("MD") ||
    upper.includes("ME") ||
    upper.includes("MF") ||
    upper.includes("MH") ||
    upper.includes("MS")
  ) {
    return "Manufacture des Tabacs";
  }

  return "Unknown campus";
}

function extractRoom(text: string) {
  const match = text.match(/\b(AR|AF|MB|MC|MD|ME|MF|MH|MS)\s?[0-9A-Z]+\b/i);
  return match ? match[0].replace(/\s+/g, "").toUpperCase() : "Unknown room";
}

export async function syncADE() {
  const scrapedEvents = await scrapeADE();

  if (scrapedEvents.length === 0) {
    console.log("No events found. Keeping existing database data.");
    return scrapedEvents;
  }

  db.prepare(`DELETE FROM events`).run();

  const insert = db.prepare(`
    INSERT INTO events 
    (uid, title, course, room, location, startTime, endTime, status, raw, updatedAt)
    VALUES (@uid, @title, @course, @room, @location, @startTime, @endTime, @status, @raw, @updatedAt)
  `);

  for (const event of scrapedEvents) {
    const room = extractRoom(event.rawText);

    insert.run({
      uid: `${event.day}-${event.startEstimated}-${event.rawText}`,
      title: event.title,
      course: event.title,
      room,
      location: detectCampus(room || event.rawText),
      startTime: `${event.day} ${event.startEstimated}`,
      endTime: `${event.day} ${event.endEstimated}`,
      status: "scheduled",
      raw: JSON.stringify(event),
      updatedAt: new Date().toISOString()
    });
  }

  return scrapedEvents;
}