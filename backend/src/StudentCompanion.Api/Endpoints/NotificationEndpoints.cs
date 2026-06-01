using Microsoft.EntityFrameworkCore;
using StudentCompanion.Infrastructure.Persistence;

namespace SmartStudentCompanion.Api.Endpoints;

// NOTE: Global filter is already applied to only filter the unread notifications by default.
public static class NotificationEndpoints
{
    public static IEndpointRouteBuilder MapNotificationEndpoints(
        this IEndpointRouteBuilder endpointRouteBuilder)
    {
        var app = endpointRouteBuilder.MapGroup("/api/notification");

        app.MapGet("/{username}",
            async (string username, ApplicationDbContext dbContext) =>
            {
                var notifications =
                    await dbContext.Notifications.Where(n =>
                            n.User.UniversityUsername == username)
                        .Select(n => new
                        {
                            n.Id,
                            n.CreatedAt,
                            n.Message
                        })
                        .OrderByDescending(n => n.CreatedAt)
                        .ToListAsync();

                return Results.Ok(notifications);
            });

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
            });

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
            });

        return app;
    }
}
