using System.Security.Claims;
using Backend.Data;
using Backend.Dto;
using Backend.Models;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class BookingController(AppDbContext db, IBookingNotifier notifier) : ControllerBase
{

    private readonly AppDbContext _db = db;
    private readonly IBookingNotifier _notifier = notifier;


    [HttpGet]
    public async Task<IActionResult> GetMyBookings()
    {

        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        var bookings = isAdmin
        ? await _db.Bookings.ToListAsync()
        : await _db.Bookings.Where(b => b.UserId == currentUserId).ToListAsync();

        return Ok(bookings);
    }

    [HttpGet("all")]
    public async Task<IActionResult> GetAllBookings()
    {
        var bookings = await _db.Bookings
            .Join(_db.Resources,
            b => b.ResourceId,
            r => r.Id,
            (b, r) => new BookingDto
            {
                Id = b.Id,
                ResourceId = b.ResourceId,
                ResourceName = r.Name,
                Date = b.Date,
                StartTime = b.StartTime,
                EndTime = b.EndTime
            })
        .ToListAsync();

        return Ok(bookings);
    }


    [HttpGet("{id}")]
    public async Task<IActionResult> GetMyBooking(int id)
    {
        var booking = await _db.Bookings.FindAsync(id);
        if (booking is null) return NotFound();

        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");
        if (booking.UserId != currentUserId && !isAdmin)
            return Forbid();

        return Ok(booking);
    }

    [HttpPost]
    public async Task<IActionResult> CreateBooking([FromBody] CreateBookingDto dto)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var resource = await _db.Resources.FindAsync(dto.ResourceId);
        if (resource is null) return NotFound();

        var booking = new Booking
        {
            UserId = currentUserId!,
            ResourceId = dto.ResourceId,
            Date = dto.Date,
            StartTime = dto.StartTime,
            EndTime = dto.EndTime
        };

        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync();
        await _notifier.BookingCreated(ToDto(booking, resource.Name));

        return CreatedAtAction(nameof(GetMyBooking), new { id= booking.Id }, booking);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> CancelBooking(int id)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var booking = await _db.Bookings.FindAsync(id);

        if (booking is null)
        {
            return NotFound();
        }

        var isAdmin = User.IsInRole("Admin");
        if (booking.UserId != currentUserId && !isAdmin)
            return Forbid();

        _db.Bookings.Remove(booking);
        await _db.SaveChangesAsync();

        var resource = await _db.Resources.FindAsync(booking.ResourceId);
        await _notifier.BookingCancelled(ToDto(booking, resource?.Name ?? ""));

        return NoContent();
    }

  private static BookingDto ToDto(Booking b, string resourceName) => new()
    {
        Id = b.Id,
        ResourceId = b.ResourceId,
        ResourceName = resourceName,
        Date = b.Date,
        StartTime = b.StartTime,
        EndTime = b.EndTime,
    };

}
