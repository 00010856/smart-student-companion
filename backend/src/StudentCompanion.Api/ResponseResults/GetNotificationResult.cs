namespace SmartStudentCompanion.Api.ResponseResults;

public class GetNotificationResult
{
    public int Id { get; set; }

    public DateTime CreatedAt { get; set; }

    public string Message { get; set; } = string.Empty;

    public bool IsRead { get; set; }
}
