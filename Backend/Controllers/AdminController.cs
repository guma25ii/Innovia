using Backend.Data;
using Backend.Models;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AdminController(AppDbContext db, IBookingNotifier notifier, UserService service) : ControllerBase
{
    private readonly AppDbContext _db = db;
    private readonly IBookingNotifier _notifier = notifier;
    private readonly UserService _service = service;

    //Login för Admin

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginUserDto user)
    {
        try
        {
            LoginResponseDto result = await _service.LoginUser(user);
            return Ok(result);
        }
        catch (UnauthorizedAccessException)
        {
            return Unauthorized("Invalid username or password");
        }
    }


    //Anrop för vad admin kan göra 

    [HttpGet("bookings")]
    [Authorize (Roles = "Admin")]
    public async Task<IActionResult> GetAllBookings()
    {
        var bookings = await _db.Bookings.ToListAsync();
        return Ok(bookings);
    }


    [HttpGet("bookings/{id}")]
    [Authorize (Roles = "Admin")]
    public async Task<IActionResult> GetUserBooking(int id)
    {

        var booking = await _db.Bookings.FindAsync(id);
        if (booking is null) return NotFound();
        return Ok(booking);
    }
}
