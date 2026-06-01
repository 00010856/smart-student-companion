namespace SmartStudentCompanion.Api.ResponseResults;

public class GetTimetableResult
{
    public TimetableResponse[] Events { get; set; } = [];
}

public class TimetableResponse
{
    public string Course { get; set; } = null!;

    public string Professor { get; set; } = null!;

    public string Room { get; set; } = null!;

    public DateTime StartTime { get; set; }

    public DateTime EndTime { get; set; }

    public string? Color { get; set; }
}
