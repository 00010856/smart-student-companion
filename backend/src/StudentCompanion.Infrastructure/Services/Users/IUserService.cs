using StudentCompanion.Core.Entities;

namespace StudentCompanion.Infrastructure.Services.Users;

public interface IUserService
{
    Task<User> GetOrCreateUserAsync(string username);
}
