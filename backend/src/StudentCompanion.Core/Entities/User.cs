namespace StudentCompanion.Core.Entities;

public class User
{
    public int Id { get; set; }

    public string Email { get; set; }

    public string UniversityUsername { get; set; }

    public DateTime LastSyncAt { get; set; }

    public ICollection<Event> Events { get; set; }
        = new List<Event>();

    public ICollection<Notification> Notifications { get; set; }
        = new List<Notification>();
}
