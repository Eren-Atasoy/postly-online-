using Postly.CoreAPI.Models.Entities;

namespace Postly.CoreAPI.Services
{
    public interface ITwitterService
    {
        // Tweet posting
        Task<TwitterPostResult> PostTweetAsync(ScheduledTweet tweet);
        Task<TwitterPostResult> PostTweetWithUserCredentialsAsync(ScheduledTweet tweet, UserTwitterConnection connection);

        // OAuth authentication
        Task<string> GetAuthenticationUrlAsync();
        Task<UserTwitterConnection?> AuthenticateUserAsync(int userId, string oauthToken, string oauthVerifier);

        // Account management
        Task<bool> ValidateConnectionAsync(UserTwitterConnection connection);
        Task<TwitterUser?> GetTwitterUserInfoAsync(UserTwitterConnection connection);

        // Media upload
        Task<string?> UploadMediaAsync(byte[] mediaData, string mediaType, UserTwitterConnection connection);
    }


}