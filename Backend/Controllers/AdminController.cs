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
public class AdminController(AppDbContext db, IBookingNotifier notifier, AdminService service) : ControllerBase
{
    private readonly AppDbContext _db = db;
    private readonly IBookingNotifier _notifier = notifier;
    private readonly AdminService _service = service;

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

    //Bara admin kan registrera ny admin
    [Authorize (Roles = "Admin")]
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] CreateUserDto user)
    {
        try
        {
            await _service.RegisterUser(user);
        }
        catch (ArgumentException)
        {
            return StatusCode(409, "Invalid username or password");
        }
        LoginUserDto login = new LoginUserDto {
            UserName = user.UserName,
            Password = user.Password!,
        };

        LoginResponseDto result = await _service.LoginUser(login);

        return Ok(result);
    }


    //Anrop för vad admin kan göra 

    [Authorize (Roles = "Admin")]
    [HttpGet("bookings")]
    public async Task<IActionResult> GetAllBookings()
    {
        var bookings = await _db.Bookings.ToListAsync();
        return Ok(bookings);
    }


    [Authorize (Roles = "Admin")]
    [HttpGet("bookings/{id}")]
    public async Task<IActionResult> GetUserBooking(int id)
    {

        var booking = await _db.Bookings.FindAsync(id);
        if (booking is null) return NotFound();
        return Ok(booking);
    }
}
