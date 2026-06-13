using StudentCompanion.Application.Timetable;

namespace StudentCompanion.Infrastructure.Services.Timetables;

public interface ITimetableService
{
    Task SyncAsync(GetTimetableRequest request);
}
