using Microsoft.AspNetCore.Identity;

namespace Backend.Models;

public class User : IdentityUser
{
    public string Role { get; set; } = "User";
    // NOTE: This class will be used for being able to save booking and have a list of previously saved bookings
}

public class CreateUserDto
{
    public string Email { get; set; } = "";
    public string UserName { get; set; } = "";
    public string? Password { get; set; }
}

public class LoginUserDto
{
    public string UserName { get; set; } = "";
    public string Password { get; set; } = "";
}

public class LoginResponseDto
{
    public string UserName { get; set; } = "";
    public string AccessToken { get; set; } = "";
}
