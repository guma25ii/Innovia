using Backend.Models;
using Microsoft.AspNetCore.Identity;

namespace Backend.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (!db.Resources.Any())
        {
        db.Resources.AddRange(
            new Resource { Id = 1, Type = ResourceType.MeetingRoom, Name = "Mötesrum A" },
            new Resource { Id = 2, Type = ResourceType.MeetingRoom, Name = "Mötesrum B" },
            new Resource { Id = 3, Type = ResourceType.VRHeadset, Name = "VR-headset 1" },
            new Resource { Id = 4, Type = ResourceType.AIServer, Name = "AI-server Alpha" },
            new Resource { Id = 5, Type = ResourceType.Desk, Name = "Desk #1" },
            new Resource { Id = 6, Type = ResourceType.Desk, Name = "Desk #2" }
            );
        }

        if (!db.Users.Any(u => u.Role == Role.Admin))
        {
            var hasher = new PasswordHasher<User>();
            var admin = new User
            {
                Email = "admin@example.com",
                UserName = "admin",
                Role = Role.Admin
            };
            admin.PasswordHash = hasher.HashPassword(admin, "Admin123!");
            db.Users.Add(admin);
        }

        db.SaveChanges();
    }
}
