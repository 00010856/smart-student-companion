using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Persistence.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasIndex(x => x.UniversityUsername).IsUnique();
        builder.Property(x => x.UniversityUsername).HasMaxLength(50);
        
        builder
            .Property(x => x.LastSyncAt)
            .HasColumnType("timestamp without time zone");
    }
}
