using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using StudentCompanion.Application.Timetable;

namespace StudentCompanion.Application.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddApplication(
        this IServiceCollection services)
    {
        services.AddValidatorsFromAssemblyContaining<GetTimetableRequest>();
        return services;
    }
}
