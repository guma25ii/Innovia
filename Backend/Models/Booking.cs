namespace Backend.Models;

public class Booking
{
  public int Id { get; set; }
  public int ResourceId { get; set; }
  public string UserId { get; set; } = string.Empty;
  public User? User { get; set; }
  public int Date { get; set; }
  public int StartTime { get; set;  }
  public int EndTime { get; set;  }
  public string ResourceName { get; set; } = string.Empty;
}
