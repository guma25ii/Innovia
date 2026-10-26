using Backend.Models;
using Backend.Dto;
using Backend.Services;
public class BookingService(BookingRepository repo)
{
  private readonly BookingRepository _repo = repo;

    public async Task<List<WeeklyTimeDto>> GetWeeklyTimes(DateOnly date)
  {
    return await _repo.GetWeeklyTimes(date);
  }
    int OpenHour = 7;
    int ClosingHour = 18;
  public async Task<List<TimeOnly>>GetFreeSlots(int resourceId, DateOnly date)
  {

    List<TimeOnly> freeslots = new List<TimeOnly>();
    var now = SwedishTime.Now;
    var today = DateOnly.FromDateTime(now);
    var timeNow = TimeOnly.FromDateTime(now);
    for(int hour = OpenHour; hour < ClosingHour; hour++)
    {
      var startTime = new TimeOnly(hour, 0);
      var endTime = startTime.AddHours(1);
    if (date < today ||
        (date == today &&
        startTime < timeNow))

      {
        continue;
      }
      var hasConflict = await _repo.HasConflictingBooking(resourceId, date, startTime, endTime);
      if (!hasConflict)
      {
        freeslots.Add(startTime);
      }
    }; 
    return freeslots;
  }

  public async Task<BookingResult> CreateBooking(Booking bookingToCreate)
  {
    var validationError = await ValidateBooking(bookingToCreate);
    if (validationError is not null)
      return BookingResult.Failure(validationError);

    var created = await _repo.CreateBooking(bookingToCreate);
    return created
    ? BookingResult.Success()
    : BookingResult.Failure("Failed to save booking");
  }

    public async Task<BookingDto?> GetBooking(int id, string? userId=null)
  {
    return await _repo.GetByIdWithDetails(id, userId);
  }

  public async Task<List<BookingDto>> ListAllBookingsWithDetails(string userId)
  {
    return await _repo.ListAllBookingsWithDetails(userId);
  }

  public async Task<List<AnonymousBookingDto>> ListAllBookingsWithAnonimity()
  {
    return await _repo.ListAllBookingsWithAnonimity();
  }

  public async Task<List<BookingDto>> ListAllBookingsWithDetails()
  {
    return await _repo.ListAllBookingsWithDetails();
  }

  private async Task<string?> ValidateBooking(Booking booking)
    {
        if (!IsFullHour(booking.StartTime) || !IsFullHour(booking.EndTime))
          return "Booking must start and end on full hours";

        if (booking.EndTime <= booking.StartTime)
      return "Starttime have to be before endtime";

    var now = SwedishTime.Now;
    if (booking.Date < DateOnly.FromDateTime(now) ||
        (booking.Date == DateOnly.FromDateTime(now) &&
        booking.StartTime < TimeOnly.FromDateTime(now)))
      return "Can not book already passed time";

    var hasConflict = await _repo.HasConflictingBooking(
        booking.ResourceId, booking.Date, booking.StartTime, booking.EndTime);

    if (hasConflict)
      return "Resource is already booked this time";

    return null;
    }

    private static bool IsFullHour(TimeOnly time) => time.Minute == 0 && time.Second == 0; 


    public async Task<BookingResult> CancelBooking(int id, string userId, bool isAdmin)
  {
    var booking = await _repo.GetById(id);
    if (booking is null)
      return BookingResult.Failure("Can not find booking");
    if (booking.UserId != userId && !isAdmin)
      return BookingResult.Failure("No access");

    var removed = await _repo.CancelBooking(booking);
    return removed
    ? BookingResult.Success()
    : BookingResult.Failure("Could not delete booking");
  }


  public class BookingResult
  {
    public bool Succeeded { get; set; }
    public string? Error { get; set; }

    public static BookingResult Success() => new() { Succeeded = true };
    public static BookingResult Failure(string error) => new() { Succeeded = false, Error = error };
  }
}