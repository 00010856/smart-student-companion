using StudentCompanion.CampusNavigation.Endpoints;
using Hangfire;
using SmartStudentCompanion.Api.Endpoints;
using StudentCompanion.Application.Extensions;
using StudentCompanion.Infrastructure.Extensions;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddApplication();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.MapGet("/", () => "Hello World!");
app.UseHangfireDashboard();
app.MapTimetableEndpoints();

app.MapCampusNavigationEndpoints();

app.Run();

