using System.Security.Claims;
using Backend.Data;
using Backend.Dto;
using Backend.Models;
using Backend.Repository;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class BookingController(BookingService service, IBookingNotifier notifier, ResourceRepository resource) : ControllerBase
{

    private readonly BookingService _service = service;
    private readonly IBookingNotifier _notifier = notifier;
    private readonly ResourceRepository _resource = resource;


    [HttpGet]
    public async Task<IActionResult> GetMyBookings()
    {

        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        var bookings = await _service.ListBookings(currentUserId!, isAdmin);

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
        var booking = await _service.GetBooking(id);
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

        var resource = await _resource.GetById(dto.ResourceId);
        if (resource is null) return NotFound();

        var booking = new Booking
        {
            UserId = currentUserId!,
            ResourceId = dto.ResourceId,
            Date = dto.Date,
            StartTime = dto.StartTime,
            EndTime = dto.EndTime
        };

        var result = await _service.CreateBooking(booking);
        if (!result.Succeeded)
            return BadRequest(result.Error);

        try
        {
            await _notifier.BookingCreated(ToDto(booking, resource.Name));
        }
        catch
        {
           Console.WriteLine("Notification failed for created booking");
        }

        return CreatedAtAction(nameof(GetMyBooking), new { id= booking.Id }, booking);
    }


  [HttpDelete("{id}")]
    public async Task<IActionResult> CancelBooking(int id)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");
        var booking = await _service.GetBooking(id);

        if (booking is null)
        {
            return NotFound();
        }

        var resource = await _resource.GetById(booking.ResourceId);

        var result = await _service.CancelBooking(id, currentUserId!, isAdmin);
        if (!result.Succeeded)
            return BadRequest(result.Error);

        try
        {
            await _notifier.BookingCancelled(ToDto(booking, resource?.Name ?? ""));
        }
        catch
        {
            Console.WriteLine("Notification failed for cancelbooking");
        }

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
