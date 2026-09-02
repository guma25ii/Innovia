using Backend.Models;

namespace Backend.Repository;

public class UserRepository()
{
    public async Task<User> FindUserAsync(string userName)
    {
        //NOTE: This function is used to find and return a user;
        return user;
    }

    public async Task<bool> DoesUserExist(string userName, string email)
    {
        //NOTE: This function will be later used to see if a user exists;
    }

    public async Task<UserCreatedOrLoggedIn> CreateUser(User user)
    {
    }
}

