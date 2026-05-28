using StudentCompanion.Application.Timetable;
using StudentCompanion.Infrastructure.Services;

namespace StudentCompanion.Infrastructure.Jobs;

public class TimetableScraperJob(ITimetableService timetableScraper)
{
    public async Task ExecuteAsync(GetTimetableRequest request)
    {
        await timetableScraper.SyncAsync(request);
    }
}
