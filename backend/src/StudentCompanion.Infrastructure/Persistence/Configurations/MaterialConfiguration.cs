using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Persistence.Configurations;

public class MaterialConfiguration : IEntityTypeConfiguration<Material>
{
    public void Configure(EntityTypeBuilder<Material> builder)
    {
        builder.Property(x => x.Title).HasMaxLength(300);
        builder.HasIndex(x => new { x.CourseId, x.Title }).IsUnique();
    }
}
