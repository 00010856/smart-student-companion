using StudentCompanion.Application.Timetable;
using StudentCompanion.Infrastructure.Services;
using StudentCompanion.Infrastructure.Services.Timetables;

namespace StudentCompanion.Infrastructure.Jobs;

public class TimetableScraperJob(ITimetableService timetableService)
{
    public async Task ExecuteAsync(GetTimetableRequest request)
    {
        await timetableService.SyncAsync(request);
    }
}
