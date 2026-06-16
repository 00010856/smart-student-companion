using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Persistence.Configurations;

public class EventConfiguration : IEntityTypeConfiguration<Event>
{
    public void Configure(EntityTypeBuilder<Event> builder)
    {
        builder
            .HasIndex(x => new
            {
                x.UserId,
                x.SyncHash
            })
            .IsUnique();

        builder.HasIndex(x => x.SyncHash).IsUnique();

        builder.Property(x => x.Color).HasMaxLength(40);
        builder.Property(x => x.Room).HasMaxLength(40);

        builder.Property(x => x.Title).HasMaxLength(500);

        builder.Property(x => x.SyncHash).HasMaxLength(300);
        
        builder
            .Property(x => x.StartTime)
            .HasColumnType("timestamp without time zone");
        
        builder
            .Property(x => x.EndTime)
            .HasColumnType("timestamp without time zone");
    }
}
