using System.Linq.Expressions;
using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
public class BookingRepository(AppDbContext db)
{
  private readonly AppDbContext _db = db;

  public async Task<List<Booking>> ListBookings()
  {
    return await _db.Bookings.ToListAsync();
  }

  public async Task<bool> CreateBooking(Booking bookingToCreate)
  {

    _db.Bookings.Add(bookingToCreate);
    await _db.SaveChangesAsync();
    return true;
  }

  public async Task<Booking?> GetById(int id)
{
    return await _db.Bookings.FindAsync(id);
}

public async Task<bool> CancelBooking(Booking booking)
{
    _db.Bookings.Remove(booking);
    await _db.SaveChangesAsync();
    return true;
}

  public async Task<bool> HasConflictingBooking(int resourceId, DateOnly date, TimeOnly startTime, int durationHours)
  {
    var endTime = startTime.AddHours(durationHours);

    return await _db.Bookings.AnyAsync(b =>
        b.ResourceId == resourceId &&
        b.Date == date &&
        b.StartTime < endTime &&
        b.StartTime.AddHours(b.DurationHours) > startTime);
  }

}
