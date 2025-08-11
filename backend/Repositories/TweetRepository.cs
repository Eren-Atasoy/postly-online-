using Microsoft.EntityFrameworkCore;
using Postly.CoreAPI.Data;
using Postly.CoreAPI.Models.Entities;
using Postly.CoreAPI.Repositories;

namespace Postly.CoreAPI.Repositories

{
    public class TweetRepository : ITweetRepository
    {
        private readonly PostlyDbContext _context;

        public TweetRepository(PostlyDbContext context)
        {
            _context = context;
        }

        public async Task<ScheduledTweet> CreateAsync(ScheduledTweet tweet)
        {
            _context.ScheduledTweets.Add(tweet);
            await _context.SaveChangesAsync();
            return tweet;
        }

        public async Task<ScheduledTweet?> GetByIdAsync(int id)
        {
            return await _context.ScheduledTweets
                .Include(t => t.User)
                .FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<List<ScheduledTweet>> GetUserTweetsAsync(int userId, int page = 1, int pageSize = 20)
        {
            return await _context.ScheduledTweets
                .Where(t => t.UserId == userId)
                .OrderByDescending(t => t.ScheduledFor)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<ScheduledTweet> UpdateAsync(ScheduledTweet tweet)
        {
            tweet.UpdatedAt = DateTime.UtcNow;
            _context.ScheduledTweets.Update(tweet);
            await _context.SaveChangesAsync();
            return tweet;
        }

        public async Task DeleteAsync(int id)
        {
            var tweet = await _context.ScheduledTweets.FindAsync(id);
            if (tweet != null)
            {
                _context.ScheduledTweets.Remove(tweet);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<List<ScheduledTweet>> GetScheduledTweetsAsync()
        {
            return await _context.ScheduledTweets
                .Where(t => t.Status == TweetStatus.Scheduled && t.ScheduledFor <= DateTime.UtcNow)
                .Include(t => t.User)
                .ToListAsync();
        }

        public async Task<int> GetUserTweetCountThisMonthAsync(int userId)
        {
            var startOfMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);
            var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

            return await _context.ScheduledTweets
                .CountAsync(t => t.UserId == userId &&
                                t.CreatedAt >= startOfMonth &&
                                t.CreatedAt <= endOfMonth);
        }
    }
}