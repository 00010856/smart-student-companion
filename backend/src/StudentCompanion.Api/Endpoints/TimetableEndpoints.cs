using FluentValidation;
using Hangfire;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentCompanion.Application.Timetable;
using StudentCompanion.Infrastructure.Jobs;
using StudentCompanion.Infrastructure.Persistence;

namespace SmartStudentCompanion.Api.Endpoints;

public static class TimetableEndpoints
{
    public static IEndpointRouteBuilder MapTimetableEndpoints(
        this IEndpointRouteBuilder endpointRouteBuilder)
    {
        var app = endpointRouteBuilder.MapGroup("/api/timetable");

        app.MapPost("/scrape",
            async (GetTimetableRequest request,
                [FromServices] IValidator<GetTimetableRequest> validator
            ) =>
            {
                var result = await validator.ValidateAsync(request);

                if (!result.IsValid)
                {
                    return Results.ValidationProblem(result.ToDictionary());
                }

                var jobId =
                    BackgroundJob.Enqueue<TimetableScraperJob>(x =>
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
            });

        app.MapGet("/{username}",
            async (string username, ApplicationDbContext dbContext) =>
            {
                var events = await dbContext.Events
                    .Where(e => e.User.UniversityUsername == username)
                    .Select(e => new
                    {
                        Course = e.Course.Name,
                        Professor = e.Professor != null
                            ? e.Professor.FullName
                            : "unknown", // lambda compile error
                        e.Room,
                        e.StartTime,
                        e.EndTime,
                        e.Color,
                    })
                    .ToArrayAsync();

                return Results.Ok(new { Events = events });
            });

        return endpointRouteBuilder;
    }
}
