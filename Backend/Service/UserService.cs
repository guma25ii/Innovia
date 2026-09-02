using Microsoft.AspNetCore.Identity;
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

    public async Task<UserCreatedOrLoggedIn> RegisterUser(CreateUserDto user)
    {
	if (user.Password == null)
	    throw new Exception("Password cant be null");

        bool userExists = await _repo.FindUserAsync(user.UserName);


        if (userExists == true)
            throw new ArgumentException("This user already exists");

	bool emailExists = await _repo.FindUserAsync(user.Email);

	if(emailExists == true)
	    throw new ArgumentException("This email already exists");

	User createdUser = new User{
	    Email = user.Email,
	    UserName = user.UserName,
	};

        var hash = _hasher.HashPassword(createdUser, user.Password);
	    
	createdUser.PasswordHash = hash;

        UserCreatedOrLoggedIn createUser = await _repo.CreateUser(createdUser);

	return createUser;
    }

}
