import puppeteer from "puppeteer";
import fs from "fs";

export type ScrapedADEEvent = {
    rawText: string;
    title: string;
    group: string;
    day: string;
    startEstimated: string;
    endEstimated: string;
    x: number;
    y: number;
    width: number;
    height: number;
};

export async function scrapeADE(): Promise<ScrapedADEEvent[]> {
    const browser = await puppeteer.launch({
        headless: false,
        args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });

    const page = await browser.newPage();

    await page.setViewport({
        width: 1440,
        height: 1000
    });

    console.log("Opening ADE...");

    await page.goto(process.env.ADE_URL as string, {
        waitUntil: "networkidle2",
        timeout: 60000
    });

    await new Promise((r) => setTimeout(r, 5000));

    console.log("Searching IMMAA1GC01...");

    // Click search input
    await page.mouse.click(80, 265);

    // Clear input
    await page.keyboard.down("Meta");
    await page.keyboard.press("A");
    await page.keyboard.up("Meta");
    await page.keyboard.press("Backspace");

    // Type group
    await page.keyboard.type("IMMAA1GC01", {
        delay: 100
    });

    await new Promise((r) => setTimeout(r, 1000));

    // Click search button
    await page.mouse.click(170, 265);

    await new Promise((r) => setTimeout(r, 4000));

    console.log("Selecting ONLY IMMAA1GC01 checkbox...");

    await page.mouse.click(126, 752);

    await new Promise((r) => setTimeout(r, 5000));

    console.log("Switching to week (22)25 mai 26...");

    // Click week tab
    await page.mouse.click(445, 970);

    await new Promise((r) => setTimeout(r, 8000));

    // Save screenshot
    await page.screenshot({
        path: "ade-after-search.png",
        fullPage: true
    });

    const pageText = await page.evaluate(() => document.body.innerText);

    fs.writeFileSync("ade-after-search.txt", pageText);

    console.log("Extracting events...");

    const events = await page.evaluate(() => {
        const results: any[] = [];

        const blocks = Array.from(document.querySelectorAll("*")) as HTMLElement[];

        blocks.forEach((el) => {
            const text = el.textContent?.replace(/\s+/g, " ").trim();

            if (!text) return;
            if (!text.includes("IMMAA1GC01")) return;
            if (!text.includes("Term Project")) return;

            const rect = el.getBoundingClientRect();

            const isInsideCalendar =
                rect.x > 300 &&
                rect.y > 100 &&
                rect.width >= 120 &&
                rect.width <= 280 &&
                rect.height >= 250 &&
                rect.height <= 520;

            const isNotParentContainer = text.length < 100;

            if (!isInsideCalendar || !isNotParentContainer) return;

            let day = "Unknown";

            if (rect.x >= 295 && rect.x < 485) day = "Monday";
            else if (rect.x >= 485 && rect.x < 675) day = "Tuesday";
            else if (rect.x >= 675 && rect.x < 865) day = "Wednesday";
            else if (rect.x >= 865 && rect.x < 1055) day = "Thursday";
            else if (rect.x >= 1055 && rect.x < 1245) day = "Friday";
            else if (rect.x >= 1245 && rect.x < 1435) day = "Saturday";

            const startHour = 7 + (rect.y - 43) / 62.6;
            const endHour = startHour + rect.height / 62.6;

            results.push({
                rawText: text,
                title: "Term Project 2 / Internship",
                group: "IMMAA1GC01",
                day,
                startEstimated: startHour.toFixed(2),
                endEstimated: endHour.toFixed(2),
                x: rect.x,
                y: rect.y,
                width: rect.width,
                height: rect.height
            });
        });

        return results;
    });

    await browser.close();

    const unique = new Map<string, ScrapedADEEvent>();

    events.forEach((event) => {
        unique.set(
            `${event.day}-${event.startEstimated}-${event.rawText}`,
            event
        );
    });

    const finalEvents = Array.from(unique.values());

    console.log("EVENTS FOUND:", finalEvents.length);

    return finalEvents;
}