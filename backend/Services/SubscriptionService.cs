using Postly.CoreAPI.DTOs;
using Postly.CoreAPI.Models.Entities;
using Postly.CoreAPI.Repositories;
using Postly.CoreAPI.Services;

namespace Postly.CoreAPI.Services
{
    public class SubscriptionService : ISubscriptionService
    {
        private readonly IUserRepository _userRepository;
        private readonly ITweetRepository _tweetRepository;
        private readonly IConfiguration _configuration;

        public SubscriptionService(
            IUserRepository userRepository,
            ITweetRepository tweetRepository,
            IConfiguration configuration)
        {
            _userRepository = userRepository;
            _tweetRepository = tweetRepository;
            _configuration = configuration;
        }

        public async Task<SubscriptionLimitDto> GetSubscriptionLimitsAsync(int userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
            {
                throw new ArgumentException("User not found");
            }

            var monthlyLimit = GetMonthlyLimit(user.SubscriptionPlan);
            var usedTweets = await _tweetRepository.GetUserTweetCountThisMonthAsync(userId);

            return new SubscriptionLimitDto
            {
                MonthlyTweets = monthlyLimit,
                UsedTweets = usedTweets,
                RemainingTweets = Math.Max(0, monthlyLimit - usedTweets),
                PlanName = _configuration[$"SubscriptionLimits:{user.SubscriptionPlan}:Name"] ?? user.SubscriptionPlan.ToString()
            };
        }

        public async Task<bool> CanScheduleTweetAsync(int userId)
        {
            var limits = await GetSubscriptionLimitsAsync(userId);
            return limits.RemainingTweets > 0;
        }

        public async Task<bool> ValidateSubscriptionLimitAsync(int userId)
        {
            return await CanScheduleTweetAsync(userId);
        }

        public int GetMonthlyLimit(SubscriptionPlan plan)
        {
            var limitKey = $"SubscriptionLimits:{plan}:MonthlyTweets";
            return _configuration.GetValue<int>(limitKey, plan switch
            {
                SubscriptionPlan.Free => 500,        // 500 writes/month
                SubscriptionPlan.Basic => 50000,     // 50,000 writes/month  
                SubscriptionPlan.Pro => 300000,      // 300,000 writes/month
                _ => 500
            });
        }
    }
}