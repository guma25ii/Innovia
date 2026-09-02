using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Backend.Repository;
using Backend.Models;

public class UserService
{
    private readonly UserRepository _repo;
    private readonly PasswordHasher<User> _hasher;

    public UserService(UserRepository repo)
    {
        _repo = repo;
        _hasher = new PasswordHasher<User>();
    }

    public async Task<IActionResult> RegisterUser(string email, string username, string password)
    {
        bool userExists = await _repo.FindUserAsync(username);

        if (userExists == true)
            throw new ArgumentException("This user already exists");

        var hash = _hasher.HashPassword(User, password);

        bool createUser = await _repo.CreateUser(email, username, password);
    }
}
