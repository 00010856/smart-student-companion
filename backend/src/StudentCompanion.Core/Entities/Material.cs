namespace StudentCompanion.Core.Entities;

public class Material
{
    public int Id { get; set; }

    public int CourseId { get; set; }

    public Course Course { get; set; }  = null!;

    public string Title { get; set; }  = null!;

    public string Url { get; set; }  = null!;

    public DateTime? Deadline { get; set; }

    public bool IsImportant { get; set; }
}
