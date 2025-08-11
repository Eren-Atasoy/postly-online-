using System.Text.Json;
using AutoMapper;
using Postly.CoreAPI.DTOs;
using Postly.CoreAPI.Models.Entities;
using Postly.CoreAPI.Repositories;
using Postly.CoreAPI.Services;


namespace Postly.CoreAPI.Services

{
    public class TweetService : ITweetService
    {
        private readonly ITweetRepository _tweetRepository;
        private readonly ISubscriptionService _subscriptionService;
        private readonly IUserTwitterConnectionRepository _connectionRepository;
        private readonly IMapper _mapper;

        public TweetService(
            ITweetRepository tweetRepository,
            ISubscriptionService subscriptionService,
            IUserTwitterConnectionRepository connectionRepository,
            IMapper mapper)
        {
            _tweetRepository = tweetRepository;
            _subscriptionService = subscriptionService;
            _connectionRepository = connectionRepository;
            _mapper = mapper;
        }

        public async Task<ScheduledTweetDto> ScheduleTweetAsync(int userId, ScheduleTweetRequestDto request)
        {
            // Subscription limit kontrolü
            if (!await _subscriptionService.CanScheduleTweetAsync(userId))
            {
                throw new InvalidOperationException("Aylık tweet limitinizi aştınız. Upgrade yapın veya Twitter hesabınızı bağlayın.");
            }

            // Twitter bağlantısı var mı kontrol et
            var hasTwitterConnection = await _connectionRepository.UserHasConnectionAsync(userId);

            if (!hasTwitterConnection)
            {
                // Twitter bağlantısı yoksa app limitini kontrol et
                var monthlyAppLimit = 50; // Free plan için
                var currentMonthUsage = await GetAppMonthlyUsage();

                if (currentMonthUsage >= monthlyAppLimit)
                {
                    throw new InvalidOperationException(
                        "Aylık app limitini aştık. Sınırsız tweet için Twitter hesabınızı bağlayın: /api/twitter/connect"
                    );
                }
            }

            // Tweet'i schedule et
            var scheduledTweet = new ScheduledTweet
            {
                Content = request.Content,
                ScheduledFor = request.ScheduledFor,
                UserId = userId,
                IsThread = request.IsThread,
                ThreadOrder = request.ThreadOrder,
                MediaUrls = request.MediaUrls != null ? JsonSerializer.Serialize(request.MediaUrls) : null
            };

            var createdTweet = await _tweetRepository.CreateAsync(scheduledTweet);
            return _mapper.Map<ScheduledTweetDto>(createdTweet);
        }
        public async Task<List<ScheduledTweetDto>> GetUserTweetsAsync(int userId, int page = 1, int pageSize = 20)
        {
            var tweets = await _tweetRepository.GetUserTweetsAsync(userId, page, pageSize);
            return _mapper.Map<List<ScheduledTweetDto>>(tweets);
        }

        public async Task<ScheduledTweetDto> GetTweetAsync(int userId, int tweetId)
        {
            var tweet = await _tweetRepository.GetByIdAsync(tweetId);
            if (tweet == null || tweet.UserId != userId)
            {
                throw new ArgumentException("Tweet not found");
            }

            return _mapper.Map<ScheduledTweetDto>(tweet);
        }

        public async Task<ScheduledTweetDto> UpdateTweetAsync(int userId, int tweetId, UpdateTweetRequestDto request)
        {
            var tweet = await _tweetRepository.GetByIdAsync(tweetId);
            if (tweet == null || tweet.UserId != userId)
            {
                throw new ArgumentException("Tweet not found");
            }

            if (tweet.Status != TweetStatus.Scheduled)
            {
                throw new InvalidOperationException("Can only update scheduled tweets");
            }

            // Update fields if provided
            if (!string.IsNullOrEmpty(request.Content))
            {
                tweet.Content = request.Content;
            }

            if (request.ScheduledFor.HasValue)
            {
                if (request.ScheduledFor <= DateTime.UtcNow.AddMinutes(5))
                {
                    throw new ArgumentException("Scheduled time must be at least 5 minutes in the future");
                }
                tweet.ScheduledFor = request.ScheduledFor.Value;
            }

            var updatedTweet = await _tweetRepository.UpdateAsync(tweet);
            return _mapper.Map<ScheduledTweetDto>(updatedTweet);
        }

        public async Task DeleteTweetAsync(int userId, int tweetId)
        {
            var tweet = await _tweetRepository.GetByIdAsync(tweetId);
            if (tweet == null || tweet.UserId != userId)
            {
                throw new ArgumentException("Tweet not found");
            }

            if (tweet.Status != TweetStatus.Scheduled)
            {
                throw new InvalidOperationException("Can only delete scheduled tweets");
            }

            await _tweetRepository.DeleteAsync(tweetId);
        }

        public async Task<List<ScheduledTweetDto>> GetPendingTweetsAsync()
        {
            var tweets = await _tweetRepository.GetScheduledTweetsAsync();
            return _mapper.Map<List<ScheduledTweetDto>>(tweets);
        }

        private Task<int> GetAppMonthlyUsage()
        {
            // Bu ay app tarafından atılan tweet sayısını al
            // Tüm kullanıcıların bu ay app account ile attığı tweet sayısı
            var startOfMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);
            var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

            // Bu implementasyon repository'de daha specific bir method gerektirebilir
            // Şimdilik basit bir yaklaşım
            return Task.FromResult(0); // TODO: Implement proper app usage tracking
        }
    }
}