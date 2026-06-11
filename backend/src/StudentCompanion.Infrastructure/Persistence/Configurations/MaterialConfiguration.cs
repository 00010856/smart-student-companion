using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Persistence.Configurations;

public class MaterialConfiguration : IEntityTypeConfiguration<Material>
{
    public void Configure(EntityTypeBuilder<Material> builder)
    {
        builder.Property(x => x.Title).HasMaxLength(300);
        builder.Property(x => x.Url).HasMaxLength(300);

        builder.HasIndex(x => x.Url).IsUnique();

        builder
            .Property(x => x.Deadline)
            .HasColumnType("timestamp without time zone");
    }
}
