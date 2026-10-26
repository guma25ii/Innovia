namespace Backend.Services;

// Servern (DigitalOcean) går på UTC, men bokningar och öppettider är i svensk tid.
// All logik som behöver "nu" ska därför använda SwedishTime.Now i stället för DateTime.Now/UtcNow.
public static class SwedishTime
{
    private static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Europe/Stockholm");

    // Aktuell tid i Sverige, med sommar- och vintertid inräknad.
    public static DateTime Now => TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Zone);
}
