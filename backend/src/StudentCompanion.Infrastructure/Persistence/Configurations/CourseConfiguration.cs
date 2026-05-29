using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Persistence.Configurations;

public class CourseConfiguration : IEntityTypeConfiguration<Course>
{
    public void Configure(EntityTypeBuilder<Course> builder)
    {
        builder
            .HasMany(x => x.Professors)
            .WithMany(x => x.Courses)
            .UsingEntity(j => j.ToTable("CourseProfessors"));
        
        builder.Property(x => x.Name).HasMaxLength(50);
    }
}
