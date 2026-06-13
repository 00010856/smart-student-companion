using Microsoft.Playwright;
using StudentCompanion.Application.CourseMaterials;
using StudentCompanion.Application.Exceptions;

namespace StudentCompanion.Scraper;

public class CourseMaterialScraper : ICourseMaterialScraper
{
    public async Task<List<string>> ScrapeCourseMaterials(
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
                .First
                .ClickAsync();
        });

        var result = new List<string>();

        try
        {
            await moodlePage.Locator("a.coursename")
                .Filter(new() { HasText = request.CourseName })
                .ClickAsync(new LocatorClickOptions()
                {
                    Timeout = 10_000
                });


            // Tout déplier
            var expandAllButton =
                moodlePage.Locator("span.expandall.text-nowrap");

            if (await expandAllButton.IsVisibleAsync())
            {
                await expandAllButton.ClickAsync();
            }

            await moodlePage.WaitForLoadStateAsync(LoadState.NetworkIdle);

            var links = await moodlePage.Locator("a.aalink.stretched-link")
                .EvaluateAllAsync<MoodleResource[]>(
                    """
                    links => links.map(x => ({
                        Title: x.innerText.trim(),
                        Href: x.href
                    }))
                    """);

            var courseNameNormalized = request.CourseName.ToLowerInvariant();
            var directory = Path.Combine(
                "..",
                "StudentCompanion.Api",
                "wwwroot",
                "course-materials",
                courseNameNormalized);

            // make sure the directory exists before trying to insert files there
            Directory.CreateDirectory(directory);

            foreach (var resource in links)
            {
                try
                {
                    var response =
                        await moodlePage.Context.APIRequest.GetAsync(
                            resource.Href);

                    var contentType =
                        response.Headers.GetValueOrDefault("content-type");

                    var disposition =
                        response.Headers.GetValueOrDefault(
                            "content-disposition");

                    var isFile =
                        disposition?.Contains("filename=") == true ||
                        contentType?.StartsWith("application/") == true;

                    if (!isFile)
                    {
                        Console.WriteLine($"Skipping {resource.Href}");
                        continue;
                    }

                    // var fileName = GetFileName(resource.Title);
                    var fileName =
                        disposition
                            ?.Split("filename=")
                            .Last()
                            .Trim('"') ??
                        throw new InvalidOperationException(
                            "Filename is not available");
                    var path = Path.Combine(directory, fileName);
                    var bytes = await response.BodyAsync();
                    await File.WriteAllBytesAsync(path, bytes);
                    result.Add(fileName);
                }
                catch (Exception ex)
                {
                    Console.WriteLine(
                        $"{resource.Title} failed to download at the link: {resource.Href}");
                    Console.WriteLine(ex.Message);
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine(ex.Message);
            throw new CourseNotFoundException(
                $"{request.CourseName} not found in your moodle page");
        }

        return result;
    }
}

public class MoodleResource
{
    public string Title { get; set; } = null!;

    public string Href { get; set; } = null!;
}
