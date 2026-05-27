namespace StudentCompanion.Core.Entities;

public class Professor
{
    public int Id { get; set; }

    public string FullName { get; set; }  = null!;

    public ICollection<Course> Courses { get; set; }
        = new List<Course>();

    public ICollection<Event> Events { get; set; }
        = new List<Event>();
}
