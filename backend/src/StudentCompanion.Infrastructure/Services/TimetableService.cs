using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using StudentCompanion.Application.Timetable;
using StudentCompanion.Core.Entities;
using StudentCompanion.Infrastructure.Persistence;
using StudentCompanion.Scraper;

namespace StudentCompanion.Infrastructure.Services;

public class TimetableService : ITimetableService
{
    private readonly ApplicationDbContext _context;
    private readonly ITimetableScraper _scraper;

    public TimetableService(ApplicationDbContext context,
        ITimetableScraper scraper)
    {
        _context = context;
        _scraper = scraper;
    }

    public async Task SyncAsync(GetTimetableRequest request)
    {
        List<ScrapedEvent> scrapedEvents;
        try
        {
            scrapedEvents = await _scraper.ScrapeUserTimetable(request);
        }
        catch  (Exception ex)
        {
            Console.WriteLine(ex.Message);
            // save to the Notifications (in the upcoming PR), and return 
            return;
        }

        var courses = await _context.Courses
            .ToDictionaryAsync(x => x.Name.ToLowerInvariant());

        var professors = await _context.Professors
            .ToDictionaryAsync(x => x.FullName.ToLowerInvariant());

        var existingHashes = await _context.Events
            .Select(x => x.SyncHash)
            .ToHashSetAsync();

        var user =
            await _context.Users
                .FirstOrDefaultAsync(x =>
                    x.UniversityUsername ==
                    request.Username);

        if (user is null)
        {
            user = await CreateUser(request.Username);
        }


        foreach (var scrapedEvent in scrapedEvents)
        {
            var start =
                DateTime.Parse(
                    $"{scrapedEvent.Date} {scrapedEvent.StartTime}",
                    CultureInfo.InvariantCulture);

            var end =
                DateTime.Parse(
                    $"{scrapedEvent.Date} {scrapedEvent.EndTime}",
                    CultureInfo.InvariantCulture);

            var hash =
                GenerateHash(
                    request.Username,
                    scrapedEvent,
                    start, end);

            if (existingHashes.Contains(hash))
            {
                continue;
            }

            var course =
                GetOrCreateCourseAsync(
                    scrapedEvent.CourseName,
                    courses);

            var professor =
                GetOrCreateProfessorAsync(
                    scrapedEvent.ProfessorName,
                    professors);

            user.LastSyncAt = DateTime.Now;

            var entity = new Event
            {
                UserId = user.Id,

                Course = course,

                Professor = professor,

                Room = scrapedEvent.Room,

                Color = scrapedEvent.Color,

                StartTime = start,

                EndTime = end,

                SyncHash = hash
            };

            _context.Events.Add(entity);
        }

        var inserted = await _context.SaveChangesAsync();
        Console.WriteLine($"{inserted} rows affected.");
    }

    private async Task<User> CreateUser(string universityUsername)
    {
        var user = new User
        {
            UniversityUsername = universityUsername,
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return user;
    }


    private static string Normalize(string value)
    {
        return value
            .Trim()
            .ToLowerInvariant();
    }

    private Professor GetOrCreateProfessorAsync(
        string professorName,
        Dictionary<string, Professor> cache)
    {
        var normalized =
            Normalize(professorName);

        if (cache.TryGetValue(
                normalized,
                out var existing))
        {
            return existing;
        }

        var professor = new Professor
        {
            FullName = normalized
        };

        _context.Professors.Add(professor);

        cache[normalized] = professor;

        return professor;
    }

    private Course GetOrCreateCourseAsync(
        string courseName,
        Dictionary<string, Course> cache)
    {
        var normalized =
            Normalize(courseName);

        if (cache.TryGetValue(
                normalized,
                out var existing))
        {
            return existing;
        }

        var course = new Course()
        {
            Name = normalized
        };

        _context.Courses.Add(course);

        cache[normalized] = course;

        return course;
    }

    private static string GenerateHash(
        string username,
        ScrapedEvent e,
        DateTime start,
        DateTime end)
    {
        var raw =
            $"{username}|{e.CourseName}|{e.ProfessorName}|{e.Room}|{start}|{end}";

        return Convert.ToHexString(
            SHA256.HashData(
                Encoding.UTF8.GetBytes(raw)));
    }
}
