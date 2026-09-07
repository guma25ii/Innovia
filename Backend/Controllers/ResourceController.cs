using Backend.Data;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class ResourceControllerController(AppDbContext db, IBookingNotifier notifier) : ControllerBase
{

    private readonly AppDbContext _db = db;
    private readonly IBookingNotifier _notifier = notifier;

    [HttpGet("resources")]
    public async Task<IActionResult> GetAllResources()
    {
        var resources = await _db.Resources.ToListAsync();
        return Ok(resources);
    }
}

