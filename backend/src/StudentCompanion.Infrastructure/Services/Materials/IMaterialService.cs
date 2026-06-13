using StudentCompanion.Application.CourseMaterials;

namespace StudentCompanion.Infrastructure.Services.Materials;

public interface IMaterialService
{
    Task ExtractCourseMaterialsAsync(GetCourseMaterialsRequest request);
}
