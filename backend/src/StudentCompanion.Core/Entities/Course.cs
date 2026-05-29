namespace StudentCompanion.Core.Entities;

public class Course
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;
    
    public ICollection<Event> Events { get; set; }
        = new List<Event>();

    public ICollection<Professor> Professors { get; set; }
        = new List<Professor>();

    public ICollection<Material> Materials { get; set; }
        = new List<Material>();
}
