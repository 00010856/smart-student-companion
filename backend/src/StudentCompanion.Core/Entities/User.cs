namespace StudentCompanion.Core.Entities;

public class User
{
    public int Id { get; set; }

    public string Email { get; set; }  = null!;

    public string UniversityUsername { get; set; }  = null!;

    public DateTime LastSyncAt { get; set; }

    public ICollection<Event> Events { get; set; }
        = new List<Event>();

    public ICollection<Notification> Notifications { get; set; }
        = new List<Notification>();
}
