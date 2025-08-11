using Postly.CoreAPI.Models.Entities;


namespace Postly.CoreAPI.Repositories
{
    public interface IUserRepository
    {
        Task<User?> GetByIdAsync(int id);
        Task<User?> GetByEmailAsync(string email);
        Task<User> CreateAsync(User user);
        Task<User> UpdateAsync(User user);
        Task DeleteAsync(int id);
        Task<bool> EmailExistsAsync(string email);
        Task<int> GetMonthlyTweetCountAsync(int userId, DateTime startDate, DateTime endDate);
    }
}