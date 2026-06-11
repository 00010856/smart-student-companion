using Microsoft.Playwright;
using StudentCompanion.Application.CourseMaterials;
using StudentCompanion.Application.Exceptions;

namespace StudentCompanion.Scraper;

public class CourseMaterialScraper : ICourseMaterialScraper
{
    public async Task<List<ScrapedFile>> ScrapeCourseMaterials(
        GetCourseMaterialsRequest request)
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

        var intranet = await context.NewPageAsync();
        await intranet.GotoAsync(
            "https://sso.ut-capitole.fr/cas/login?service=https%3A%2F%2Fintranet.ut-capitole.fr%2Fservlet%2Fcom.jsbsoft.jtf.core.SG%3FPROC%3DIDENTIFICATION_FRONT");
        await intranet
            .GetByRole(AriaRole.Textbox, new() { Name = "IDENTIFIANT " })
            .FillAsync(request.Username);
        await intranet.GetByRole(AriaRole.Textbox, new() { Name = "Password" })
            .FillAsync(request.Password);

        await intranet.GetByRole(AriaRole.Button, new() { Name = " Connect" })
            .ClickAsync();

        await intranet.WaitForLoadStateAsync(LoadState.NetworkIdle);
        var errorMessage = intranet.Locator(
            ".message.message-negative.alert.alert-danger");

        if (await errorMessage.IsVisibleAsync())
        {
            throw new InvalidCredentialsException(
                await errorMessage.InnerTextAsync());
        }

        await intranet.GetByRole(
                AriaRole.Button,
                new() { Name = "Mes applications" })
            .ClickAsync();

        var moodlePage = await intranet.RunAndWaitForPopupAsync(async () =>
        {
            await intranet.GetByRole(AriaRole.Link,
                    new() { Name = "Moodle - cours en ligne 2025-" })
                .ClickAsync();
        });

        await moodlePage.GetByRole(AriaRole.Link,
                new()
                {
                    Name =
                        "Nom du cours [INFO - M1 MIAGE 2IS - S2] UE Term project 2 or internship (1"
                })
            .ClickAsync();

        return [];
    }
}
