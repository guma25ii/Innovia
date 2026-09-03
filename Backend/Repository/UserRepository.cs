using Backend.Models;
using Backend.Data;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repository;

public class UserRepository(AppDbContext db)
{
    public async Task<User?> FindUserAsync(string userName)
    {
        return await db.Users.SingleOrDefaultAsync(user => user.UserName == userName);
    }

    public async Task<bool> DoesUserExist(string userName, string email)
    {
        return await db.Users.AnyAsync(user =>
            user.UserName == userName || user.Email == email);
    }

    public async Task<UserCreatedOrLoggedIn> CreateUser(User user)
    {
        db.Users.Add(user);
        await db.SaveChangesAsync();

        return new UserCreatedOrLoggedIn
        {
            UserName = user.UserName ?? string.Empty,
            Succeded = true
        };
    }
}
