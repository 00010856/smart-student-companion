using StudentCompanion.Core.Entities;
using StudentCompanion.Infrastructure.Persistence;
using StudentCompanion.Infrastructure.Services.Users;

namespace StudentCompanion.Infrastructure.Services.Notifications;

public class NotificationService(
    ApplicationDbContext context,
    IUserService userService) : INotificationService
{
    private async Task InsertNotification(string username, string message,
        NotificationType notificationType)
    {
        var userId = (await userService.GetOrCreateUserAsync(username)).Id;

        var notification = new Notification
        {
            CreatedAt = DateTime.Now,
            Message = message,
            UserId = userId,
            Type = notificationType
        };
        await context.Notifications.AddAsync(notification);
        await context.SaveChangesAsync();
    }

    public Task InsertFailedNotification(string username, string message) =>
        InsertNotification(username, message, NotificationType.Error);

    public Task InsertSuccessNotification(string username, string message) =>
        InsertNotification(username, message, NotificationType.Success);

    public Task InsertWarningNotification(string username, string message) =>
        InsertNotification(username, message, NotificationType.Warning);
}
