using Backend.Models;

namespace Backend.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (db.Resources.Any()) return;

        db.Resources.AddRange(
            new Resource { Id = 1, Type = ResourceType.MeetingRoom, Name = "Mötesrum A" },
            new Resource { Id = 2, Type = ResourceType.MeetingRoom, Name = "Mötesrum B" },
            new Resource { Id = 3, Type = ResourceType.VRHeadset,   Name = "VR-headset 1" },
            new Resource { Id = 4, Type = ResourceType.AIServer,    Name = "AI-server Alpha" });

        db.SaveChanges();
    }
}
