using Postly.CoreAPI.DTOs;

namespace Postly.CoreAPI.Services

{
    public interface ITweetService
    {
        Task<ScheduledTweetDto> ScheduleTweetAsync(int userId, ScheduleTweetRequestDto request);
        Task<List<ScheduledTweetDto>> GetUserTweetsAsync(int userId, int page = 1, int pageSize = 20);
        Task<ScheduledTweetDto> GetTweetAsync(int userId, int tweetId);
        Task<ScheduledTweetDto> UpdateTweetAsync(int userId, int tweetId, UpdateTweetRequestDto request);
        Task DeleteTweetAsync(int userId, int tweetId);
        Task<List<ScheduledTweetDto>> GetPendingTweetsAsync();
    }
}