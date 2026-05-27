namespace StudentCompanion.Core.Entities;

public class Event
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public User User { get; set; }  = null!;

    public int CourseId { get; set; }

    public Course Course { get; set; }  = null!;

    public int? ProfessorId { get; set; }

    public Professor? Professor { get; set; }

    public string Room { get; set; }  = null!;

    public DateTime StartTime { get; set; }

    public DateTime EndTime { get; set; }
    
    public string? Color { get; set; }

    public string SyncHash { get; set; }  = null!;
}
