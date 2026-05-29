using StudentCompanion.Application.Timetable;

namespace StudentCompanion.Scraper;

public interface ITimetableScraper
{
    Task<List<ScrapedEvent>> ScrapeUserTimetable(GetTimetableRequest request);
}
