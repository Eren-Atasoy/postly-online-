
using Postly.CoreAPI.Models.Entities;

namespace Postly.CoreAPI.Repositories

{
    public interface ITweetRepository
    {
        Task<ScheduledTweet> CreateAsync(ScheduledTweet tweet);
        Task<ScheduledTweet?> GetByIdAsync(int id);
        Task<List<ScheduledTweet>> GetUserTweetsAsync(int userId, int page = 1, int pageSize = 20);
        Task<ScheduledTweet> UpdateAsync(ScheduledTweet tweet);
        Task DeleteAsync(int id);
        Task<List<ScheduledTweet>> GetScheduledTweetsAsync();
        Task<int> GetUserTweetCountThisMonthAsync(int userId);
    }
}