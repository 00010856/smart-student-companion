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
                        await context.Courses.FirstOrDefaultAsync(course =>
                            course.Name == courseName);

                    if (course is null)
                    {
                        return Results.NotFound();
                    }

                    var fileNames = await context.Materials
                        .Where(m => m.CourseId == course.Id)
                        .Select(m => m.Title)
                        .ToArrayAsync();

                    var result = fileNames
                        .Select(fileName => new CourseMaterialResult
                        (
                            Name: courseName,
                            Path: Path.Combine("course-materials", courseName,
                                fileName)
                        )).ToArray();

                    return Results.Ok(result);
                })
            .Produces<CourseMaterialResult[]>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .WithName("GetCourseMaterials")
            .WithSummary("Get Course Materials")
            .WithDescription(
                "Gets materials of a specific course. If the course is not found, 404 error is returned.");

        ;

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
