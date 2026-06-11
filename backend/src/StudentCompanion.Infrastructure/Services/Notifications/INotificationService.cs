using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Services.Notifications;

public interface INotificationService
{
     Task InsertFailedNotification(string username, string message);
     Task InsertSuccessNotification(string username, string message);
     Task InsertWarningNotification(string username, string message);
}
