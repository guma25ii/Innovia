using Backend.Models;
using Microsoft.AspNetCore.Identity;

namespace Backend.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (db.Resources.Any())
        {
        db.Resources.AddRange(
            new Resource { Id = 1, Type = ResourceType.MeetingRoom, Name = "Mötesrum A" },
            new Resource { Id = 2, Type = ResourceType.MeetingRoom, Name = "Mötesrum B" },
            new Resource { Id = 3, Type = ResourceType.VRHeadset, Name = "VR-headset 1" },
            new Resource { Id = 4, Type = ResourceType.AIServer, Name = "AI-server Alpha" }
            );
        }

            
        if (!db.Users.Any(u => u.Role == "Admin"))
        {
            var hasher = new PasswordHasher<User>();
            
            var admin = new User
            {
                UserName = "admin",
                Email = "admin@example.com",
                Role = "Admin"
            };
            admin.PasswordHash = hasher.HashPassword(admin, "Admin123!");
            db.Users.Add(admin);
        }

        db.SaveChanges();
    }
}
