using FluentValidation;
using Hangfire;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentCompanion.Application.CourseMaterials;
using StudentCompanion.Infrastructure.Jobs;
using StudentCompanion.Infrastructure.Persistence;

namespace SmartStudentCompanion.Api.Endpoints;

public static class MaterialEndpoints
{
    public static IEndpointRouteBuilder MapMaterialsEndpoints(
        this IEndpointRouteBuilder endpointRouteBuilder)
    {
        var app = endpointRouteBuilder.MapGroup("api/materials")
            .WithTags("Material Endpoints");

        app.MapGet("/{courseName}",
                async (string courseName, ApplicationDbContext context) =>
                {
                    courseName = courseName.Trim().ToLowerInvariant();
                    var course =
                        await context.Courses.AsSplitQuery()
                            .Select(c => new
                            {
                                c.Name,
                                EventsStart = c.Events.Select(e => e.StartTime),
                                FileNames = c.Materials.Select(m => m.Title),
                                Professors = c.Events
                                    .Where(e => e.Professor != null)
                                    .Select(e => e.Professor!.FullName)
                                    .Distinct()
                            })
                            .FirstOrDefaultAsync(course =>
                                course.Name == courseName);

                    if (course is null)
                    {
                        return Results.NotFound();
                    }

                    var courseFiles = course.FileNames
                        .Select(fileName => new CourseMaterial
                        (
                            Name: courseName,
                            Path: Path.Combine("course-materials", courseName,
                                fileName)
                        ))
                        .ToArray();
                    
                    var completedEventsCount =
                        course.EventsStart.Count(dt => dt < DateTime.Now);

                    var result = new CourseMaterialResult
                    {
                        CourseName = course.Name,
                        Professors = course.Professors.ToArray(),
                        TotalSessions = course.EventsStart.Count(),
                        CompletedSessions = completedEventsCount,
                        ProgressPercent = (int)Math.Round(
                            100.0 * completedEventsCount
                            / course.EventsStart.Count()),
                        Materials = courseFiles
                    };

                    return Results.Ok(result);
                })
            .Produces<CourseMaterialResult[]>()
            .Produces(StatusCodes.Status404NotFound)
            .WithName("GetCourseMaterials")
            .WithSummary("Get Course Materials")
            .WithDescription(
                "Gets materials of a specific course. If the course is not found, 404 error is returned.");

        app.MapPost("/scrape", async (GetCourseMaterialsRequest request,
                [FromServices] IValidator<GetCourseMaterialsRequest> validator,
                [FromServices] ApplicationDbContext context) =>
            {
                var validation = await validator.ValidateAsync(request);
                if (!validation.IsValid)
                {
                    return Results.ValidationProblem(validation.ToDictionary());
                }

                request.CourseName =
                    request.CourseName.Trim().ToLowerInvariant();

                var course =
                    await context.Courses.FirstOrDefaultAsync(c =>
                        c.Name == request.CourseName);

                if (course is null)
                {
                    return Results.NotFound("Course is not found");
                }

                var jobId =
                    BackgroundJob.Enqueue<CourseMaterialJob>(x =>
                        x.ExecuteAsync(request));

                if (string.IsNullOrWhiteSpace(jobId))
                {
                    return Results.InternalServerError(
                        "Could not start the job. Please try again later.");
                }

                return Results.Accepted(uri: null, value: new
                {
                    jobId,
                    status = "queued"
                });
            })
            .ProducesValidationProblem()
            .Produces(StatusCodes.Status202Accepted)
            .Produces(StatusCodes.Status404NotFound)
            .WithName("ScrapeCourseMaterials")
            .WithSummary("Scrape Course Materials")
            .WithDescription(
                "Initiates course materials parsing. Logs in and then goes to the moodle on the user's behalf in a background process. Returns 404 if the course is not found in the database.");


        return app;
    }
}
