using StudentCompanion.Application.CourseMaterials;

namespace StudentCompanion.Scraper;

public interface ICourseMaterialScraper
{
    Task<List<ScrapedFile>> ScrapeCourseMaterials(GetCourseMaterialsRequest request);
}
