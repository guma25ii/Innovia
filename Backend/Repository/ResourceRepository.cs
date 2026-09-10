using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repository;

public class ResourceRepository(AppDbContext db)
{
  private readonly AppDbContext _db = db;

  public async Task<List<Resource>> ListResources()
  {
    return await _db.Resources.ToListAsync();
  }

  public async Task<Resource?> GetById(int id)
{
    return await _db.Resources.FindAsync(id);
}
}
