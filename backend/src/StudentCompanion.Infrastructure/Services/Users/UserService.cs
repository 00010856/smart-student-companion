using Microsoft.EntityFrameworkCore;
using StudentCompanion.Core.Entities;
using StudentCompanion.Infrastructure.Persistence;

namespace StudentCompanion.Infrastructure.Services.Users;

public class UserService(ApplicationDbContext context) : IUserService
{
    public async Task<User> GetOrCreateUserAsync(string username)
    {
        return await context.Users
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

        context.Users.Add(user);
        await context.SaveChangesAsync();
        return user;
    }
}
