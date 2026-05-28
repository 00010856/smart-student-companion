using StudentCompanion.Application.Timetable;

namespace StudentCompanion.Infrastructure.Services;

public interface ITimetableService
{
    Task SyncAsync(GetTimetableRequest request);
}
