using Postly.CoreAPI.Models.Entities;

namespace Postly.CoreAPI.Repositories

{
    public interface IUserTwitterConnectionRepository
    {
        Task<UserTwitterConnection?> GetByUserIdAsync(int userId);
        Task<UserTwitterConnection?> GetByUserIdIncludeInactiveAsync(int userId);
        Task<UserTwitterConnection?> GetByTwitterUserIdAsync(string twitterUserId);
        Task<UserTwitterConnection> CreateAsync(UserTwitterConnection connection);
        Task<UserTwitterConnection> UpdateAsync(UserTwitterConnection connection);
        Task DeleteAsync(int id);
        Task<bool> UserHasConnectionAsync(int userId);
        Task<List<UserTwitterConnection>> GetActiveConnectionsAsync();
    }
}