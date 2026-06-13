using StudentCompanion.Application.CourseMaterials;

namespace StudentCompanion.Scraper;

public interface ICourseMaterialScraper
{
    Task<List<string>> ScrapeCourseMaterials(GetCourseMaterialsRequest request);
}
