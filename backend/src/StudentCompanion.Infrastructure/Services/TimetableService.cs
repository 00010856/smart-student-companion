using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using StudentCompanion.Application.Exceptions;
using StudentCompanion.Application.Timetable;
using StudentCompanion.Core.Entities;
using StudentCompanion.Infrastructure.Persistence;
using StudentCompanion.Scraper;

namespace StudentCompanion.Infrastructure.Services;

public class TimetableService : ITimetableService
{
    private readonly ApplicationDbContext _context;
    private readonly ITimetableScraper _scraper;
    private readonly ILogger<TimetableService> _logger;

    public TimetableService(ApplicationDbContext context,
        ITimetableScraper scraper, ILogger<TimetableService> logger)
    {
        _context = context;
        _scraper = scraper;
        _logger = logger;
    }

    public async Task SyncAsync(GetTimetableRequest request)
    {
        List<ScrapedEvent> scrapedEvents;
        try
        {
            scrapedEvents = await _scraper.ScrapeUserTimetable(request);
        }
        catch (InvalidCredentialsException ex)
        {
            await InsertFailedNotification(request.Username, ex.Message);
            return;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, ex.Message);
            await InsertFailedNotification(request.Username,
                "Something went wrong, please try again later");
            return;
        }

        var courses = await _context.Courses
            .ToDictionaryAsync(x => x.Name.ToLowerInvariant());

        var professors = await _context.Professors
            .ToDictionaryAsync(x => x.FullName.ToLowerInvariant());

        var existingHashes = await _context.Events
            .Select(x => x.SyncHash)
            .ToHashSetAsync();

        var user = await GetOrCreateUserAsync(request.Username);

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

        var notification = new Notification
        {
            CreatedAt = DateTime.Now,
            UserId = user.Id,
            Message =
                $"Successfully read your timetable from week {ISOWeek.GetWeekOfYear(request.FromDate)} " +
                $"to week {ISOWeek.GetWeekOfYear(request.ToDate)}"
        };
        _context.Notifications.Add(notification);
        var inserted = await _context.SaveChangesAsync();
        _logger.LogInformation("{Inserted} rows affected.", inserted);
    }

    private async Task InsertFailedNotification(string username, string message)
    {
        var userId = (await GetOrCreateUserAsync(username)).Id;

        var notification = new Notification()
        {
            CreatedAt = DateTime.Now,
            Message = message,
            UserId = userId,
        };
        await _context.Notifications.AddAsync(notification);
        await _context.SaveChangesAsync();
    }

    private async Task<User> GetOrCreateUserAsync(string username)
    {
        return await _context.Users
            .FirstOrDefaultAsync(x =>
                x.UniversityUsername ==
                username) ?? await CreateUser(username);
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
