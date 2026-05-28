using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Persistence;

public class ApplicationDbContext : DbContext
{
    private const string DbConnection = "DefaultConnection";

    public DbSet<User> Users { get; set; }

    public DbSet<Course> Courses { get; set; }

    public DbSet<Professor> Professors { get; set; }

    public DbSet<Material> Materials { get; set; }

    public DbSet<Event> Events { get; set; }

    public DbSet<Notification> Notifications { get; set; }

    public ApplicationDbContext()
    {
    }

    public ApplicationDbContext(DbContextOptions options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(ApplicationDbContext).Assembly);
    }
}
