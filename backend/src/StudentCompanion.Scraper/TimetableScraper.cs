using System.Globalization;
using System.Text.RegularExpressions;
using Microsoft.Playwright;
using StudentCompanion.Application.Exceptions;
using StudentCompanion.Application.Timetable;

namespace StudentCompanion.Scraper;

public class TimetableScraper : ITimetableScraper
{
    public async Task<List<ScrapedEvent>> ScrapeUserTimetable(
        GetTimetableRequest request)
    {
        using var playwright = await Playwright.CreateAsync();
        await using var browser = await playwright.Chromium.LaunchAsync(new()
        {
            Headless = false,
        });

        var context = await browser.NewContextAsync(new()
        {
            ViewportSize = new()
            {
                Height = 800,
                Width = 1400,
            },
        });

        var page = await context.NewPageAsync();
        await page.GotoAsync(
            "https://sso.ut-capitole.fr/cas/login?service=https%3A%2F%2Fintranet.ut-capitole.fr%2Fservlet%2Fcom.jsbsoft.jtf.core.SG%3FPROC%3DIDENTIFICATION_FRONT");
        await page.GetByRole(AriaRole.Textbox, new() { Name = "IDENTIFIANT " })
            .FillAsync(request.Username);
        await page.GetByRole(AriaRole.Textbox, new() { Name = "Password" })
            .FillAsync(request.Password);

        await page.GetByRole(AriaRole.Button, new() { Name = " Connect" })
            .ClickAsync();

        await page.WaitForLoadStateAsync(LoadState.NetworkIdle);
        var errorMessage = page.Locator(
            ".message.message-negative.alert.alert-danger");

        if (await errorMessage.IsVisibleAsync())
        {
            throw new InvalidCredentialsException(
                await errorMessage.InnerTextAsync());
        }

        await page.GetByRole(
                AriaRole.Button,
                new() { Name = "Mes applications" })
            .ClickAsync();

        var timetablePage = await page.RunAndWaitForPopupAsync(async () =>
        {
            await page.GetByRole(AriaRole.Link,
                    new() { Name = "ADE - Mon emploi du temps" })
                .ClickAsync();
        });
        
        var fromYear = DateTime.Today.Month >= 6 ? DateTime.Today.Year -1 : DateTime.Today.Year;
        var fromDate = new DateTime(fromYear, 9, 1);
        var toDate = new DateTime(DateTime.Today.Year, 7, 15);

        var startWeek = ISOWeek.GetWeekOfYear(fromDate);
        var endWeek =
            ISOWeek.GetWeekOfYear(toDate) +
            1; // increase one to get the last week
        var result = new List<ScrapedEvent>();

        await timetablePage.WaitForLoadStateAsync(LoadState.NetworkIdle);

        for (var week = startWeek;
             week != endWeek;
             week++)
        {
            if (week > ISOWeek.GetWeeksInYear(fromDate.Year))
            {
                week = 1; // start parsing from the new year
            }

            var button =
                timetablePage.GetByRole(
                    AriaRole.Button,
                    new()
                    {
                        NameRegex = new Regex(
                            $@"^\({week}\)")
                    });

            await button.WaitForAsync(new()
            {
                State = WaitForSelectorState.Visible
            });

            await button.ClickAsync();

            // wait for the loading of the selected week
            var loadingFrame = timetablePage.Locator(".gwt-PopupPanel");
            await loadingFrame.WaitForAsync(new()
            {
                State = WaitForSelectorState.Visible
            });
            await loadingFrame.WaitForAsync(new()
            {
                State = WaitForSelectorState.Hidden
            });

            var events =
                await GetDisplayedWeekEvents(timetablePage);

            result.AddRange(events);
        }

        return result;
    }

    private async Task<ScrapedEvent[]>
        GetDisplayedWeekEvents(IPage page)
    {
        return await page.EvaluateAsync<ScrapedEvent[]>(
            """
            () => {

              function normalize(s) {
                return s
                  .replace(/\u00A0/g, " ")
                  .replace(/\s+/g, " ")
                  .trim();
              }

              const px = (v) =>
                v ? parseInt(v.replace("px", ""), 10) : null;

              function rect(el) {
                return el.getBoundingClientRect();
              }

              const slots = Array.from(
                document.querySelectorAll(".legendSlot .slot")
              )
              .map((s) => {

                const time = normalize(s.textContent);

                const regex =
                  time.match(/(\d{2})h(\d{2})/);

                if (!regex) return null;

                return {
                  top: px(s.style.top),
                  time: `${regex[1]}:${regex[2]}`
                };
              })
              .filter(s => s && s.top !== null)
              .sort((a, b) => b.top - a.top);

              const days = Array.from(
                document.querySelectorAll(".labelLegend")
              )
              .map((d) => {

                if (!d.textContent.includes("/"))
                  return null;

                const r = rect(d);

                return {
                  label: normalize(d.textContent),
                  left: r.left,
                  right: r.right
                };
              })
              .filter(Boolean);
              
              
              
              return Array.from(
                document.querySelectorAll("#Planning .event")
              )
              .map((ev) => {

                const container = ev.parentElement;

                if (!container)
                  return null;

                const r = rect(container);

                const eventTop =
                  px(container.style.top);

                const eventBottom =
                  px(ev.style.height) + eventTop;

                if (eventTop === null ||
                    eventBottom === null)
                  return null;

                const centerX =
                  r.left + px(ev.style.width) / 2;

                const dateParts = days
                  .find(d =>
                    centerX >= d.left &&
                    centerX <= d.right)
                  ?.label
                  .slice(-10)
                  .split("/")
                  .map(Number);

                if (!dateParts)
                  return null;

                const startTime =
                  slots.find(s => s.top <= eventTop)?.time;

                const endTime =
                  slots.find(s => s.top <= eventBottom)?.time;

                if (!startTime || !endTime)
                  return null;

                const textEl =
                  container.querySelector(".eventText");

                const lines = textEl
                  ? textEl.innerText
                      .split(/\r?\n/)
                      .map(l => normalize(l))
                      .filter(Boolean)
                  : [];

                return {
                  Color: ev.style.backgroundColor,
                  Date: `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`,
                  StartTime: startTime,
                  EndTime: endTime,
                  CourseName: lines[0] || "",
                  Room: lines[1] || "",
                  ProfessorName: lines[2] || ""
                };
              })
              .filter(Boolean);
            }
            """);
    }
}
