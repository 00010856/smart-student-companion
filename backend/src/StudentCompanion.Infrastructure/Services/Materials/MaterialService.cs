using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using StudentCompanion.Application.CourseMaterials;
using StudentCompanion.Application.Exceptions;
using StudentCompanion.Core.Entities;
using StudentCompanion.Infrastructure.Persistence;
using StudentCompanion.Infrastructure.Services.Notifications;
using StudentCompanion.Infrastructure.Services.Users;
using StudentCompanion.Scraper;

namespace StudentCompanion.Infrastructure.Services.Materials;

public class MaterialService : IMaterialService
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<MaterialService> _logger;
    private readonly INotificationService _notificationService;
    private readonly ICourseMaterialScraper _courseMaterialScraper;

    public MaterialService(ApplicationDbContext context,
        ILogger<MaterialService> logger,
        INotificationService notificationService,
        ICourseMaterialScraper courseMaterialScraper)
    {
        _context = context;
        _logger = logger;
        _notificationService = notificationService;
        _courseMaterialScraper = courseMaterialScraper;
    }

    public async Task ExtractCourseMaterialsAsync(
        GetCourseMaterialsRequest request)
    {
        List<ScrapedFile> scrapedMaterials;
        try
        {
            scrapedMaterials =
                await _courseMaterialScraper.ScrapeCourseMaterials(request);
        }
        catch (InvalidCredentialsException ex)
        {
            await _notificationService.InsertFailedNotification(
                request.Username, ex.Message);
            return;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, ex.Message);
            await _notificationService.InsertFailedNotification(
                request.Username,
                "Something went wrong, please try again later");
            return;
        }

        var course = await _context.Courses
            .FirstOrDefaultAsync(x => x.Name == request.CourseName);

        if (course is null)
        {
            var message =
                $"Course {request.CourseName} not found in the Moodle";
            _logger.LogWarning(message);
            await _notificationService.InsertFailedNotification(
                request.Username, message);
            return;
        }

        var existingMaterialUrls =
            await _context.Materials.Where(m => m.CourseId == course.Id)
                .Select(m => m.Url)
                .ToHashSetAsync();

        // URL represents a unique path /courseName/fileName (same scraping, must not reinsert docs)
        var materials = scrapedMaterials
            .Where(m =>
                !existingMaterialUrls.Contains($"{course.Name}/{m.FileName}"))
            .Select(m => new Material
            {
                CourseId = course.Id,
                Title = m.FileName,
                Url = $"{course.Name}/{m.FileName}"
            });

        await _context.AddRangeAsync(materials);
        var inserted = await _context.SaveChangesAsync();
        _logger.LogInformation("{Inserted} rows affected.", inserted);

        var successMessage =
            $"Inserted {inserted} new materials for course {course.Name}.";
        _logger.LogInformation(successMessage);
        await _notificationService.InsertSuccessNotification(
            request.Username, successMessage);
    }
}
