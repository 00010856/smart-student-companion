using Microsoft.EntityFrameworkCore;
using SmartStudentCompanion.Api.ResponseResults;
using StudentCompanion.Infrastructure.Persistence;

namespace SmartStudentCompanion.Api.Endpoints;

// NOTE: Global filter is already applied to only filter the unread notifications by default.
public static class NotificationEndpoints
{
    public static IEndpointRouteBuilder MapNotificationEndpoints(
        this IEndpointRouteBuilder endpointRouteBuilder)
    {
        var app = endpointRouteBuilder.MapGroup("/api/notification")
            .WithTags("Notification Endpoints");

        app.MapGet("/{username}",
                async (string username, ApplicationDbContext dbContext) =>
                {
                    var notifications =
                        await dbContext.Notifications
                            .IgnoreQueryFilters()
                            .Where(n => n.User.UniversityUsername == username)
                            .Select(n => new GetNotificationResult
                            {
                                Id = n.Id,
                                CreatedAt = n.CreatedAt,
                                Message = n.Message,
                                IsRead = n.IsRead,
                            })
                            .OrderByDescending(n => n.CreatedAt)
                            .ToArrayAsync();

                    return Results.Ok(notifications);
                })
            .Produces<GetNotificationResult[]>(StatusCodes.Status200OK)
            .WithName("GetNotifications")
            .WithSummary("Get user notifications")
            .WithDescription(
                "Only returns an array of unread notifications, in descending order by the CreatedAt property. Always returns an array, if the user is not found, an empty array is returned. Simple and fast.");

        app.MapPost("/{username}/read-all",
                async (string username, ApplicationDbContext dbContext) =>
                {
                    var user =
                        await dbContext.Users.FirstOrDefaultAsync(u =>
                            u.UniversityUsername == username);

                    if (user is null)
                        return Results.NotFound();

                    await dbContext.Notifications
                        .Where(n => n.UserId == user.Id)
                        .ExecuteUpdateAsync(builder =>
                        {
                            builder.SetProperty(x => x.IsRead, true);
                        });

                    return Results.NoContent();
                })
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound)
            .WithName("ReadAllNotifications")
            .WithSummary("Mark notifications as read")
            .WithDescription(
                "Mark all user's notifications as read. Returns 404 if user is not found.");

        app.MapPatch("/{username}/{notificationId:int}",
                async (string username, int notificationId,
                    ApplicationDbContext dbContext) =>
                {
                    var user =
                        await dbContext.Users.FirstOrDefaultAsync(u =>
                            u.UniversityUsername == username);

                    if (user is null)
                        return Results.NotFound();

                    var notification =
                        await dbContext.Notifications.FindAsync(notificationId);

                    if (notification is null || notification.UserId != user.Id)
                        return Results.NotFound();

                    notification.IsRead = true;
                    await dbContext.SaveChangesAsync();
                    return Results.NoContent();
                })
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound)
            .WithName("ReadNotification")
            .WithSummary("Mark a notification as read")
            .WithDescription(
                "Mark a user's notification as read. Returns 404 if the user is not found or a notification is not found or already read.");

        return app;
    }
}
