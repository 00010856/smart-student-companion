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

        app.MapGet("/{courseId:int}",
            async (int courseId, ApplicationDbContext context) =>
            {
                var course = await context.Courses.FindAsync(courseId);
                if (course is null)
                {
                    return Results.NotFound();
                }

                var materials = await context.Materials
                    .Where(m => m.CourseId == courseId)
                    .ToListAsync();

                return Results.Ok(materials);
            });

        app.MapPost("/scrape", async (GetCourseMaterialsRequest request,
                [FromServices]
                IValidator<GetCourseMaterialsRequest> validator) =>
            {
                var validation = await validator.ValidateAsync(request);
                if (!validation.IsValid)
                {
                    return Results.ValidationProblem(validation.ToDictionary());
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
            .ProducesValidationProblem(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status202Accepted)
            .WithName("ScrapeCourseMaterials")
            .WithSummary("Scrape Course Materials")
            .WithDescription(
                "Initiates course materials parsing. Logs in and then goes to the moodle on the user's behalf in a background process.");


        return app;
    }
}
