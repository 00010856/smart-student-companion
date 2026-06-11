using StudentCompanion.Application.CourseMaterials;
using StudentCompanion.Infrastructure.Services;
using StudentCompanion.Infrastructure.Services.Materials;

namespace StudentCompanion.Infrastructure.Jobs;

public class CourseMaterialJob(IMaterialService materialService)
{
    public async Task ExecuteAsync(GetCourseMaterialsRequest request)
    {
        await materialService.ExtractCourseMaterialsAsync(request);
    }
}
