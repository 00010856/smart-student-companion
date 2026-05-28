using StudentCompanion.Application.Timetable;
using StudentCompanion.Infrastructure.Services;

namespace StudentCompanion.Infrastructure.Jobs;

public class TimetableScraperJob(ITimetableService timetableService)
{
    public async Task ExecuteAsync(GetTimetableRequest request)
    {
        await timetableService.SyncAsync(request);
    }
}
