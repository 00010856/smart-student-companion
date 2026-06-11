using Hangfire;
using SmartStudentCompanion.Api.Endpoints;
using StudentCompanion.Application.Extensions;
using StudentCompanion.Infrastructure.Extensions;
using StudentCompanion.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddApplication();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();

app.MapStaticAssets().ShortCircuit();

app.MapGet("/", () => "Hello MIAGE 2IS!");

app.UseHangfireDashboard();
app.MapTimetableEndpoints();
app.MapNotificationEndpoints();

app.MapCampusNavigationEndpoints();
app.MapMaterialsEndpoints();

app.Run();
