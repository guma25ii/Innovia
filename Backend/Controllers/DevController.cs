using Backend.Data;
using Backend.Dto;
using Backend.Models;
using Backend.Services;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

// TILLFÄLLIG: triggar SignalR-eventen manuellt tills riktig BookingController
// anropar IBookingNotifier själv (annat issue). Mappas bara i Development.
[DevelopmentOnly]
[ApiController]
[Route("api/dev")]
public class DevController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IBookingNotifier _notifier;

    public DevController(AppDbContext db, IBookingNotifier notifier)
    {
        _db = db;
        _notifier = notifier;
    }

    [HttpPost("book/{resourceId:int}")]
    public async Task<IActionResult> Book(int resourceId, int userId = 1)
    {
        var resource = await _db.Resources.FindAsync(resourceId);
        if (resource is null) return NotFound();

        var booking = new Booking
        {
            ResourceId = resourceId,
            UserId = userId,
            Date = 20260901,
            StartTime = 1300,
            EndTime = 1400,
        };
        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync();

        var dto = ToDto(booking, resource.Name);
        await _notifier.BookingCreated(dto);
        return Ok(dto);
    }

    [HttpPost("cancel/{bookingId:int}")]
    public async Task<IActionResult> Cancel(int bookingId)
    {
        var booking = await _db.Bookings.FindAsync(bookingId);
        if (booking is null) return NotFound();

        _db.Bookings.Remove(booking);
        await _db.SaveChangesAsync();

        var resource = await _db.Resources.FindAsync(booking.ResourceId);
        await _notifier.BookingCancelled(ToDto(booking, resource?.Name ?? ""));
        return Ok();
    }

    [HttpDelete("admin/{bookingId:int}")]
    public async Task<IActionResult> AdminDelete(int bookingId)
    {
        var booking = await _db.Bookings.FindAsync(bookingId);
        if (booking is null) return NotFound();

        _db.Bookings.Remove(booking);
        await _db.SaveChangesAsync();

        var resource = await _db.Resources.FindAsync(booking.ResourceId);
        await _notifier.BookingDeleted(ToDto(booking, resource?.Name ?? ""));
        return Ok();
    }

    private static BookingDto ToDto(Booking b, string resourceName) => new()
    {
        Id = b.Id,
        ResourceId = b.ResourceId,
        UserId = b.UserId,
        ResourceName = resourceName,
        Date = b.Date,
        StartTime = b.StartTime,
        EndTime = b.EndTime,
    };
}