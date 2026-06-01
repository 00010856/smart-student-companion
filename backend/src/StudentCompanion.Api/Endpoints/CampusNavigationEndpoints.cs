using StudentCompanion.Application.CampusNavigation;

namespace SmartStudentCompanion.Api.Endpoints;

/// <summary>
/// Registers the Campus Navigation HTTP endpoints on the API host.
/// </summary>  
public static class CampusNavigationEndpoints
{
    public static IEndpointRouteBuilder MapCampusNavigationEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api")
            .WithTags("Campus Navigation Endpoints");

        group.MapGet("/campuses", () => Results.Ok(CampusData.Campuses))
            .WithName("GetCampuses")
            .WithSummary("List all campuses with their coordinates.");

        group.MapGet("/rooms/{code}", (string code) =>
            {
                var location = RoomCodeParser.Parse(code);
                return location.Recognized
                    ? Results.Ok(location)
                    : Results.NotFound(location);
            })
            .WithName("GetRoomLocation")
            .WithSummary(
                "Resolve a room code (e.g. MF410) to its campus/building/floor/room.");

        group.MapGet("/navigation/route", (string from, string to) =>
            {
                var origin = RoomCodeParser.Parse(from);
                var destination = RoomCodeParser.Parse(to);
                var estimate = WalkTimeCalculator.Estimate(origin, destination);
                return estimate.TotalMinutes is null
                    ? Results.BadRequest(estimate)
                    : Results.Ok(estimate);
            })
            .WithName("GetRoute")
            .WithSummary(
                "Estimate walking time between two room codes (e.g. from=MF410&to=AR152).");

        return app;
    }
}
