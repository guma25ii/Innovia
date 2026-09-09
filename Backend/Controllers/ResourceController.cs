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
public class ResourceControllerController(AppDbContext db, IBookingNotifier notifier) : ControllerBase
{

    private readonly AppDbContext _db = db;
    private readonly IBookingNotifier _notifier = notifier;

    [HttpGet("resources")]
    public async Task<IActionResult> GetAllResources()
    {
        var resources = await _db.Resources
        .Select(r => new ResourceDto
        {
            Id = r.Id,
            Name = r.Name,
            Type = r.Type
        })

        .ToListAsync();

        return Ok(resources);
    }
}

