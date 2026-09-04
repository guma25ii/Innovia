using Backend.Data;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize (Roles = "Admin")]
[Route("api/admin/[controller]")]
public class AdminController(AppDbContext db, IBookingNotifier notifier) : ControllerBase
{
    private readonly AppDbContext _db = db;
    private readonly IBookingNotifier _notifier = notifier;


    [HttpGet("bookings")]
    [Authorize (Roles = "Admin")]
    public async Task<IActionResult> GetAllBookings()
    {
        var bookings = await _db.Bookings.ToListAsync();
        return Ok(bookings);
    }


    [HttpGet("bookings{id}")]
    [Authorize (Roles = "Admin")]
    public async Task<IActionResult> GetUserBooking(int id)
    {

        var booking = await _db.Bookings.FindAsync(id);
        if (booking is null) return NotFound();
        return Ok(booking);
    }
}
