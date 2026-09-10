using static System.Runtime.InteropServices.JavaScript.JSType;
namespace Backend.Dto;

public class CreateBookingDto
{
  public int Id { get; set; }
  public int ResourceId { get; set; }
  public string Name { get; set; } = string.Empty;
  public DateOnly Date { get; set; }
  public TimeOnly StartTime { get; set; }
  public int DurationHours { get; set; }
}
