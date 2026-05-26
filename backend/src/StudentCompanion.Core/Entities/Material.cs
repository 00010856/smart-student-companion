namespace StudentCompanion.Core.Entities;

public class Material
{
    public int Id { get; set; }

    public int CourseId { get; set; }

    public Course Course { get; set; }

    public string Title { get; set; }

    public string Url { get; set; }

    public DateTime? Deadline { get; set; }

    public bool IsImportant { get; set; }
}
