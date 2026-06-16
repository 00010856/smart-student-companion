using FluentValidation;
using Hangfire;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartStudentCompanion.Api.ResponseResults;
using StudentCompanion.Application.Timetable;
using StudentCompanion.Infrastructure.Jobs;
using StudentCompanion.Infrastructure.Persistence;

namespace SmartStudentCompanion.Api.Endpoints;

public static class TimetableEndpoints
{
    public static IEndpointRouteBuilder MapTimetableEndpoints(
        this IEndpointRouteBuilder endpointRouteBuilder)
    {
        var app = endpointRouteBuilder.MapGroup("/api/timetable")
            .WithTags("Timetable Endpoints");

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
                })
            .ProducesValidationProblem(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status202Accepted)
            .WithName("ParseTimetable")
            .WithSummary("Parse timetable")
            .WithDescription(
                "Initiates timetable parsing. Logs in and then goes to the timetable on the user's behalf in a background process.");

        app.MapGet("/{username}",
                async (string username, ApplicationDbContext dbContext) =>
                {
                    var events = await dbContext.Events
                        .Where(e => e.User.UniversityUsername == username)
                        .Select(e => new TimetableResponse
                        {
                            Course = e.Course == null
                                ? e.Title ?? "A temp event"
                                : e.Course.Name,
                            Professor = e.Professor != null
                                ? e.Professor.FullName
                                : "No professor assigned for this class.",
                            Room = e.Room,
                            StartTime = e.StartTime,
                            EndTime = e.EndTime,
                            Color = e.Color,
                        })
                        .ToArrayAsync();

                    return Results.Ok(new GetTimetableResult
                        { Events = events });
                })
            .Produces<GetTimetableResult>(StatusCodes.Status200OK)
            .WithName("GetTimetableEvents")
            .WithSummary("Get timetable events")
            .WithDescription(
                "Reads a user's timetable events from the database. Always returns a successful response; if the user is not found, an empty Events array is returned.");

        return endpointRouteBuilder;
    }
}
