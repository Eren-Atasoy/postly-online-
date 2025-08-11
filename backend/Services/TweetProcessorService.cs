using Microsoft.EntityFrameworkCore;
using Postly.CoreAPI.Data;
using Postly.CoreAPI.Models.Entities;
using Postly.CoreAPI.Repositories;
using Postly.CoreAPI.Services;


namespace Postly.CoreAPI.Services
{
    public class TweetProcessorService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<TweetProcessorService> _logger;

        public TweetProcessorService(IServiceProvider serviceProvider, ILogger<TweetProcessorService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Tweet Processor Service started");

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await ProcessScheduledTweets();
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error in Tweet Processor Service");
                }

                // Her 1 dakikada bir kontrol et
                await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);
            }
        }

        private async Task ProcessScheduledTweets()
        {
            using var scope = _serviceProvider.CreateScope();
            var tweetRepository = scope.ServiceProvider.GetRequiredService<ITweetRepository>();
            var twitterService = scope.ServiceProvider.GetRequiredService<ITwitterService>();
            var dbContext = scope.ServiceProvider.GetRequiredService<PostlyDbContext>();

            // Zamanı gelen scheduled tweet'leri al
            var pendingTweets = await tweetRepository.GetScheduledTweetsAsync();

            _logger.LogInformation("Processing {Count} scheduled tweets", pendingTweets.Count);

            foreach (var tweet in pendingTweets)
            {
                try
                {
                    // Status'u processing olarak işaretle
                    tweet.Status = TweetStatus.Processing;
                    await tweetRepository.UpdateAsync(tweet);

                    TwitterPostResult result;

                    // User'ın Twitter connection'ı var mı kontrol et
                    var userConnection = await dbContext.UserTwitterConnections
                        .FirstOrDefaultAsync(c => c.UserId == tweet.UserId && c.IsActive);

                    if (userConnection != null)
                    {
                        // User'ın kendi hesabından at
                        result = await twitterService.PostTweetWithUserCredentialsAsync(tweet, userConnection);
                    }
                    else
                    {
                        // Ana hesaptan at
                        result = await twitterService.PostTweetAsync(tweet);
                    }

                    // Sonucu işle
                    await HandleTweetResult(tweet, result, tweetRepository);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing tweet {TweetId}", tweet.Id);
                    await HandleTweetError(tweet, ex.Message, tweetRepository);
                }
            }
        }

        private async Task HandleTweetResult(ScheduledTweet tweet, TwitterPostResult result, ITweetRepository tweetRepository)
        {
            if (result.Success)
            {
                tweet.Status = TweetStatus.Posted;
                tweet.TwitterTweetId = result.TwitterTweetId;
                tweet.PostedAt = DateTime.UtcNow;
                tweet.ErrorMessage = null;

                _logger.LogInformation("Tweet {TweetId} posted successfully as {TwitterTweetId}",
                    tweet.Id, result.TwitterTweetId);
            }
            else
            {
                tweet.RetryCount++;
                tweet.ErrorMessage = result.ErrorMessage;

                if (result.ShouldRetry && tweet.RetryCount < tweet.MaxRetries)
                {
                    tweet.Status = TweetStatus.Retrying;
                    // Bir sonraki retry'ı 5 dakika sonra yap
                    tweet.ScheduledFor = DateTime.UtcNow.AddMinutes(5);

                    _logger.LogWarning("Tweet {TweetId} failed, will retry ({RetryCount}/{MaxRetries})",
                        tweet.Id, tweet.RetryCount, tweet.MaxRetries);
                }
                else
                {
                    tweet.Status = TweetStatus.Failed;
                    _logger.LogError("Tweet {TweetId} permanently failed: {Error}",
                        tweet.Id, result.ErrorMessage);
                }
            }

            await tweetRepository.UpdateAsync(tweet);
        }

        private async Task HandleTweetError(ScheduledTweet tweet, string errorMessage, ITweetRepository tweetRepository)
        {
            tweet.RetryCount++;
            tweet.ErrorMessage = errorMessage;

            if (tweet.RetryCount < tweet.MaxRetries)
            {
                tweet.Status = TweetStatus.Retrying;
                tweet.ScheduledFor = DateTime.UtcNow.AddMinutes(5);
            }
            else
            {
                tweet.Status = TweetStatus.Failed;
            }

            await tweetRepository.UpdateAsync(tweet);
        }
    }
}