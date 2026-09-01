namespace Backend.Models;

public class Booking
{
  public int Id { get; set; }
  public int ResourceId { get; set; }
  public int UserId { get; set; }
  public int Date { get; set; }
  public int StartTime { get; set;  }
  public int EndTime { get; set;  }
  
}
