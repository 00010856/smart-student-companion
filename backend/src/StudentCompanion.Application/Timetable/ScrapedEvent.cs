namespace StudentCompanion.Application.Timetable;

public class ScrapedEvent
{
    public string CourseName { get; set; } = null!;

    public string ProfessorName { get; set; } = null!;

    public string Room { get; set; } = null!;

    public string Color { get; set; } = null!;

    public string Date { get; set; } = null!;  // Date only, for example: "2026-05-25"

    public string StartTime { get; set; } = null!;  // only time values for example "14:30"

    public string EndTime { get; set; } = null!; // same, for example "17:00"
}
