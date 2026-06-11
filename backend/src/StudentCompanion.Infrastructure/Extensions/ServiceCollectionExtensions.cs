using System.Text.Json.Serialization;
using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using StudentCompanion.Infrastructure.Persistence;
using StudentCompanion.Infrastructure.Services;
using StudentCompanion.Infrastructure.Services.Materials;
using StudentCompanion.Infrastructure.Services.Notifications;
using StudentCompanion.Infrastructure.Services.Timetables;
using StudentCompanion.Infrastructure.Services.Users;
using StudentCompanion.Scraper;

namespace StudentCompanion.Infrastructure.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services, IConfiguration configuration)
    {
        var postgresConnectionString =
            configuration["PostgreSqlConnection"];

        if (string.IsNullOrWhiteSpace(postgresConnectionString))
        {
            throw new InvalidOperationException(
                "PostgreSql connection string not configured");
        }

        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseNpgsql(postgresConnectionString));

        services.AddHangfire(config =>
        {
            config.UsePostgreSqlStorage(options =>
                options.UseNpgsqlConnection(postgresConnectionString));
            
            GlobalJobFilters.Filters.Add(
                new AutomaticRetryAttribute
                {
                    Attempts = 3
                });
        });

        services.AddHangfireServer();
        
        services.ConfigureHttpJsonOptions(options =>
        {
            options.SerializerOptions.ReferenceHandler =
                ReferenceHandler.IgnoreCycles;
        });
        
        services.AddScoped<ITimetableScraper, TimetableScraper>();
        services.AddScoped<ITimetableService, TimetableService>();
        
        services.AddScoped<ICourseMaterialScraper, CourseMaterialScraper>();
        services.AddScoped<IMaterialService, MaterialService>();
        
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IUserService, UserService>();

        return services;
    }
}
