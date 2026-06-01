using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Persistence.Configurations;

public class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> builder)
    {
        builder.Property(x => x.Message).HasMaxLength(1000);
        
        builder
            .Property(x => x.CreatedAt)
            .HasColumnType("timestamp without time zone");

        builder.HasQueryFilter(x => !x.IsRead);
    }
}
