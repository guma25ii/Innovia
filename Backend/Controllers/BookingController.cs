using Microsoft.AspNetCore.Mvc;
using Backend.Models;
using Backend.Dto;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BookingControllerController : ControllerBase
{
    [HttpGet("{id}")]
    public async Task<IActionResult> GetMyBookings()
    {
        return Ok();
    }

    [HttpPost]
    public async Task<IActionResult> CreateBooking([FromBody] CreateBookingDto dto)
    {
        var booking = new Booking
        {
            Id = dto.Id,
            UserId = dto.UserId,
            ResourceId = dto.ResourceId,
            ResourceName = dto.ResourceName,
            Date = dto.Date,
            StartTime = dto.StartTime,
            EndTime = dto.EndTime
        };

        return Ok(booking);
    }

    [HttpDelete("{id}")]
    public IActionResult CancelBooking(int id)
    {
        return NoContent();
    }

}
