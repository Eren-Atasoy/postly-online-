using System;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Postly.CoreAPI.Models.Entities;
using Tweetinvi;
using Tweetinvi.Auth;
using Tweetinvi.Models;
using Tweetinvi.Parameters;

namespace Postly.CoreAPI.Services
{
    public class TwitterService : ITwitterService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<TwitterService> _logger;
        private readonly Postly.CoreAPI.Services.IAuthenticationRequestStore _authRequestStore;

        public TwitterService(IConfiguration configuration, ILogger<TwitterService> logger, Postly.CoreAPI.Services.IAuthenticationRequestStore? authRequestStore = null)
        {
            _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
            _authRequestStore = authRequestStore ?? new Postly.CoreAPI.Services.LocalAuthenticationRequestStore();
        }

        // To fix the CS0136 error, we need to ensure that the variable name 'appClient' is not reused within the same scope.
        // Below are the corrected sections of the code where 'appClient' was causing the issue.

        public async Task<(string AuthorizationUrl, string AuthenticationRequestId)> GetAuthenticationUrlAsync()
        {
            var apiKey = _configuration["TwitterApi:ApiKey"];
            var apiSecret = _configuration["TwitterApi:ApiSecret"];
            var callbackUrl = _configuration["TwitterApi:CallbackUrl"];

            if (string.IsNullOrWhiteSpace(apiKey) || string.IsNullOrWhiteSpace(apiSecret) || string.IsNullOrWhiteSpace(callbackUrl))
                throw new InvalidOperationException("Twitter API credentials or callback URL missing in configuration.");

            var twitterClient = new TwitterClient(apiKey, apiSecret); // Renamed 'appClient' to 'twitterClient'

            var requestId = Guid.NewGuid().ToString();
            var redirectUrl = _authRequestStore.AppendAuthenticationRequestIdToCallbackUrl(callbackUrl, requestId);

            var authenticationRequest = await twitterClient.Auth.RequestAuthenticationUrlAsync(redirectUrl); // Updated variable name here
            if (authenticationRequest == null)
                throw new InvalidOperationException("Failed to create Twitter authentication URL");

            await _authRequestStore.AddAuthenticationTokenAsync(requestId, authenticationRequest);

            _logger.LogInformation("Twitter auth URL created. RequestId={RequestId}", requestId);
            return (authenticationRequest.AuthorizationURL, requestId);
        }

        /// <summary>
        /// Public: Callback query string alarak kullanıcıyı doğrular (örn. Request.QueryString.Value)
        /// </summary>
        public async Task<UserTwitterConnection?> AuthenticateUserAsync(int userId, string oauthToken, string oauthVerifier)
        {
            try
            {
                var apiKey = _configuration["TwitterApi:ApiKey"];
                var apiSecret = _configuration["TwitterApi:ApiSecret"];

                if (string.IsNullOrWhiteSpace(apiKey) || string.IsNullOrWhiteSpace(apiSecret))
                    throw new InvalidOperationException("Twitter API credentials missing in configuration.");

                _logger.LogInformation("Processing Twitter callback for user {UserId} with token {OAuthToken}", userId, oauthToken);

                // Get the stored authentication request using the oauth token
                var storedAuthRequest = await _authRequestStore.GetAuthenticationTokenAsync(oauthToken);
                if (storedAuthRequest == null)
                {
                    _logger.LogWarning("No stored authentication request found for token {OAuthToken}", oauthToken);

                    // Fallback: try direct credential exchange
                    var twitterClient = new TwitterClient(apiKey, apiSecret); // Renamed 'appClient' to 'twitterClient'
                    var authRequest = new SimpleAuthRequest
                    {
                        AuthorizationKey = oauthToken,
                        AuthorizationSecret = "",
                        ConsumerKey = apiKey,
                        ConsumerSecret = apiSecret,
                        VerifierCode = oauthVerifier
                    };

                    var userCredentials = await twitterClient.Auth.RequestCredentialsFromVerifierCodeAsync(oauthVerifier, authRequest); // Updated variable name here

                    if (userCredentials == null)
                    {
                        _logger.LogWarning("Failed to get user credentials from Twitter for user {UserId}", userId);
                        return null;
                    }

                    return await CreateUserConnectionAsync(userId, userCredentials);
                }

                // Use stored authentication request for proper OAuth flow  
                var twitterClientWithStoredRequest = new TwitterClient(apiKey, apiSecret); // Renamed 'appClient' to 'twitterClientWithStoredRequest'
                var credentials = await twitterClientWithStoredRequest.Auth.RequestCredentialsFromVerifierCodeAsync(oauthVerifier, storedAuthRequest); // Updated variable name here
                if (credentials == null)
                {
                    _logger.LogWarning("Failed to exchange verifier for credentials for user {UserId}", userId);
                    return null;
                }

                // Clean up the stored request
                await _authRequestStore.RemoveAuthenticationTokenAsync(oauthToken);

                return await CreateUserConnectionAsync(userId, credentials);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during AuthenticateUserAsync for user {UserId}", userId);
                return null;
            }
        }

        private async Task<UserTwitterConnection> CreateUserConnectionAsync(int userId, ITwitterCredentials credentials)
        {
            // Get authenticated user information
            var userClient = new TwitterClient(credentials);
            var twitterUser = await userClient.Users.GetAuthenticatedUserAsync();

            if (twitterUser == null)
            {
                throw new InvalidOperationException("Failed to get Twitter user info");
            }

            _logger.LogInformation("Successfully authenticated Twitter user {TwitterUsername} for user {UserId}",
                twitterUser.ScreenName, userId);

            return new UserTwitterConnection
            {
                UserId = userId,
                TwitterUserId = twitterUser.Id.ToString(),
                TwitterUsername = twitterUser.ScreenName,
                TwitterDisplayName = twitterUser.Name,
                TwitterProfileImage = twitterUser.ProfileImageUrl,
                AccessToken = credentials.AccessToken,
                AccessTokenSecret = credentials.AccessTokenSecret,
                IsActive = true,
                ConnectedAt = DateTime.UtcNow,
                LastUsedAt = DateTime.UtcNow,
                TotalTweetsPosted = 0
            };
        }

        public async Task<TwitterPostResult> PostTweetWithUserCredentialsAsync(ScheduledTweet tweet, UserTwitterConnection connection)
        {
            try
            {
                // Try API v2 first, then fallback to v1.1 or simulation
                try
                {
                    return await PostTweetV2Async(tweet, connection);
                }
                catch (Exception v2Ex)
                {
                    _logger.LogWarning("API v2 failed, trying fallback: {Error}", v2Ex.Message);

                    // Development mode: simulate tweet posting
                    if (_configuration["Environment"] == "Development")
                    {
                        _logger.LogInformation("🧪 DEVELOPMENT MODE: Simulating tweet post for user {UserId}: {Content}",
                            connection.UserId, tweet.Content);

                        connection.TotalTweetsPosted++;
                        connection.LastTweetAt = DateTime.UtcNow;
                        connection.LastUsedAt = DateTime.UtcNow;

                        return new TwitterPostResult
                        {
                            Success = true,
                            TwitterTweetId = $"simulated_{DateTime.UtcNow.Ticks}",
                            ShouldRetry = false,
                            PostedVia = "simulated_user_account"
                        };
                    }

                    throw; // Re-throw if not in development
                }
                var userClient = new TwitterClient(
                    _configuration["TwitterApi:ApiKey"],
                    _configuration["TwitterApi:ApiSecret"],
                    connection.AccessToken,
                    connection.AccessTokenSecret
                );

                var publishedTweet = await userClient.Tweets.PublishTweetAsync(tweet.Content);
                if (publishedTweet != null)
                {
                    connection.TotalTweetsPosted++;
                    connection.LastTweetAt = DateTime.UtcNow;
                    connection.LastUsedAt = DateTime.UtcNow;

                    return new TwitterPostResult
                    {
                        Success = true,
                        TwitterTweetId = publishedTweet.Id.ToString(),
                        ShouldRetry = false,
                        PostedVia = "user_account"
                    };
                }

                return new TwitterPostResult { Success = false, ErrorMessage = "Failed to publish tweet", ShouldRetry = true };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error posting tweet for user {UserId}", connection.UserId);
                return new TwitterPostResult { Success = false, ErrorMessage = ex.Message, ShouldRetry = ShouldRetryBasedOnError(ex) };
            }
        }

        private async Task<TwitterPostResult> PostTweetV2Async(ScheduledTweet tweet, UserTwitterConnection connection)
        {
            try
            {
                using var httpClient = new HttpClient();
                string authType = "";

                // Try OAuth 2.0 Bearer Token first, fallback to OAuth 1.0a
                var bearerToken = await GetBearerTokenAsync(connection);
                if (!string.IsNullOrEmpty(bearerToken))
                {
                    httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {bearerToken}");
                    authType = "OAuth 2.0 Bearer";
                    _logger.LogInformation("🔑 Using OAuth 2.0 Bearer Token for API v2");
                }
                else
                {
                    // Fallback to OAuth 1.0a
                    var authHeader = GenerateOAuth1Header(
                        "POST",
                        "https://api.twitter.com/2/tweets",
                        connection.AccessToken,
                        connection.AccessTokenSecret
                    );
                    httpClient.DefaultRequestHeaders.Add("Authorization", authHeader);
                    authType = "OAuth 1.0a";
                    _logger.LogInformation("🔑 Using OAuth 1.0a for API v2 (fallback)");
                }

                var tweetData = new
                {
                    text = tweet.Content
                };

                var jsonContent = System.Text.Json.JsonSerializer.Serialize(tweetData);
                var content = new StringContent(jsonContent, System.Text.Encoding.UTF8, "application/json");

                _logger.LogInformation("🚀 Attempting API v2 tweet post for user {UserId}: {Content} (Auth: {AuthType})",
                    connection.UserId, tweet.Content, authType);

                _logger.LogInformation("📝 Request Body: {RequestBody}", jsonContent);

                var response = await httpClient.PostAsync("https://api.twitter.com/2/tweets", content);
                var responseContent = await response.Content.ReadAsStringAsync();

                _logger.LogInformation("📊 Response Status: {StatusCode}", response.StatusCode);
                _logger.LogInformation("📄 Response Content: {ResponseContent}", responseContent);

                if (response.IsSuccessStatusCode)
                {
                    try
                    {
                        var responseJson = System.Text.Json.JsonDocument.Parse(responseContent);

                        // API v2 standard response format: {"data": {"id": "123", "text": "content"}}
                        if (responseJson.RootElement.TryGetProperty("data", out var dataElement) &&
                            dataElement.TryGetProperty("id", out var idElement))
                        {
                            var tweetId = idElement.GetString();
                            var tweetText = dataElement.TryGetProperty("text", out var textElement)
                                ? textElement.GetString()
                                : tweet.Content;

                            connection.TotalTweetsPosted++;
                            connection.LastTweetAt = DateTime.UtcNow;
                            connection.LastUsedAt = DateTime.UtcNow;

                            _logger.LogInformation("✅ API v2 tweet posted successfully: {TweetId} - {TweetText}",
    tweetId, tweetText?.Substring(0, Math.Min(50, tweetText?.Length ?? 0)));

                            return new TwitterPostResult
                            {
                                Success = true,
                                TwitterTweetId = tweetId,
                                ShouldRetry = false,
                                PostedVia = "api_v2"
                            };
                        }
                        else
                        {
                            _logger.LogWarning("⚠️ API v2 response missing expected 'data.id' field: {Response}", responseContent);
                            return new TwitterPostResult
                            {
                                Success = false,
                                ErrorMessage = "Invalid API v2 response format",
                                ShouldRetry = false
                            };
                        }
                    }
                    catch (Exception parseEx)
                    {
                        _logger.LogError(parseEx, "❌ Failed to parse API v2 response: {Response}", responseContent);
                        return new TwitterPostResult
                        {
                            Success = false,
                            ErrorMessage = $"Response parsing error: {parseEx.Message}",
                            ShouldRetry = false
                        };
                    }
                }

                _logger.LogError("❌ API v2 tweet failed: {StatusCode} - {Response}", response.StatusCode, responseContent);

                return new TwitterPostResult
                {
                    Success = false,
                    ErrorMessage = $"API v2 error: {response.StatusCode} - {responseContent}",
                    ShouldRetry = response.StatusCode == System.Net.HttpStatusCode.TooManyRequests
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "💥 API v2 tweet posting failed for user {UserId}", connection.UserId);
                throw;
            }
        }

        private async Task<string?> GetBearerTokenAsync(UserTwitterConnection connection)
        {
            try
            {
                // For OAuth 2.0, we would need to exchange the OAuth 1.0a tokens 
                // for a Bearer token, but this is complex and not always supported
                // For now, return null to fallback to OAuth 1.0a

                // In production, you would implement:
                // 1. Check if bearer token is cached
                // 2. If not, exchange OAuth 1.0a tokens for bearer token
                // 3. Cache and return bearer token

                return null; // Force OAuth 1.0a for now
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to get Bearer token, falling back to OAuth 1.0a");
                return null;
            }
        }

        private string GenerateOAuth1Header(string method, string url, string accessToken, string accessTokenSecret)
        {
            var apiKey = _configuration["TwitterApi:ApiKey"];
            var apiSecret = _configuration["TwitterApi:ApiSecret"];

            var nonce = Guid.NewGuid().ToString("N");
            var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString();

            var parameters = new Dictionary<string, string>
            {
                { "oauth_consumer_key", apiKey ?? "" },
                { "oauth_nonce", nonce },
                { "oauth_signature_method", "HMAC-SHA1" },
                { "oauth_timestamp", timestamp },
                { "oauth_token", accessToken ?? "" },
                { "oauth_version", "1.0" }
            };

            // Create signature base string
            var sortedParams = parameters.OrderBy(x => x.Key)
                .Select(x => $"{Uri.EscapeDataString(x.Key)}={Uri.EscapeDataString(x.Value)}")
                .ToArray();

            var paramString = string.Join("&", sortedParams);
            var signatureBase = $"{method.ToUpper()}&{Uri.EscapeDataString(url)}&{Uri.EscapeDataString(paramString)}";

            _logger.LogDebug("🔐 Signature Base: {SignatureBase}", signatureBase);

            // Create signing key
            var signingKey = $"{Uri.EscapeDataString(apiSecret ?? "")}&{Uri.EscapeDataString(accessTokenSecret ?? "")}";

            // Generate signature
            using var hmac = new System.Security.Cryptography.HMACSHA1(System.Text.Encoding.UTF8.GetBytes(signingKey));
            var signature = Convert.ToBase64String(hmac.ComputeHash(System.Text.Encoding.UTF8.GetBytes(signatureBase)));

            parameters.Add("oauth_signature", signature ?? "");

            // Build authorization header
            var authParams = parameters.OrderBy(x => x.Key)
                .Select(x => $"{Uri.EscapeDataString(x.Key)}=\"{Uri.EscapeDataString(x.Value)}\"")
                .ToArray();

            return $"OAuth {string.Join(", ", authParams)}";
        }

        public async Task<TwitterPostResult> PostTweetAsync(ScheduledTweet tweet)
        {
            try
            {
                var appClient = new TwitterClient(
                    _configuration["TwitterApi:ApiKey"],
                    _configuration["TwitterApi:ApiSecret"],
                    _configuration["TwitterApi:AccessToken"],
                    _configuration["TwitterApi:AccessTokenSecret"]
                );

                var publishedTweet = await appClient.Tweets.PublishTweetAsync(tweet.Content);
                if (publishedTweet != null)
                {
                    return new TwitterPostResult
                    {
                        Success = true,
                        TwitterTweetId = publishedTweet.Id.ToString(),
                        ShouldRetry = false,
                        PostedVia = "app_account"
                    };
                }

                return new TwitterPostResult { Success = false, ErrorMessage = "Failed to publish tweet", ShouldRetry = true };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error posting tweet via app account");
                return new TwitterPostResult { Success = false, ErrorMessage = ex.Message, ShouldRetry = ShouldRetryBasedOnError(ex) };
            }
        }

        public async Task<TwitterUser?> GetTwitterUserInfoAsync(UserTwitterConnection connection)
        {
            try
            {
                var client = new TwitterClient(
                    _configuration["TwitterApi:ApiKey"],
                    _configuration["TwitterApi:ApiSecret"],
                    connection.AccessToken,
                    connection.AccessTokenSecret
                );

                var user = await client.Users.GetAuthenticatedUserAsync();
                if (user != null)
                {
                    return new TwitterUser
                    {
                        Id = user.Id.ToString(),
                        Username = user.ScreenName,
                        DisplayName = user.Name,
                        ProfileImageUrl = user.ProfileImageUrl
                    };
                }

                return null;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting Twitter user info");
                return null;
            }
        }

        public async Task<string?> UploadMediaAsync(byte[] mediaData, string mediaType, UserTwitterConnection connection)
        {
            try
            {
                var client = new TwitterClient(
                    _configuration["TwitterApi:ApiKey"],
                    _configuration["TwitterApi:ApiSecret"],
                    connection.AccessToken,
                    connection.AccessTokenSecret
                );

                var media = await client.Upload.UploadTweetImageAsync(mediaData);
                return media?.Id?.ToString();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading media");
                return null;
            }
        }

        public async Task<bool> ValidateConnectionAsync(UserTwitterConnection connection)
        {
            var info = await GetTwitterUserInfoAsync(connection);
            return info != null;
        }

        private bool ShouldRetryBasedOnError(Exception ex)
        {
            var message = ex.Message.ToLowerInvariant();
            return message.Contains("rate limit") ||
                   message.Contains("timeout") ||
                   message.Contains("service unavailable") ||
                   message.Contains("internal server error") ||
                   message.Contains("temporarily unavailable");
        }

        // --------------------
        // Explicit interface implementations for backwards-compatibility
        // (If your ITwitterService expects Task<string> GetAuthenticationUrlAsync() and/or
        //  AuthenticateUserAsync(int, string, string), these satisfy the interface.)
        // --------------------

        // If interface expects Task<string> GetAuthenticationUrlAsync()
        async Task<string> ITwitterService.GetAuthenticationUrlAsync()
        {
            var (url, _) = await GetAuthenticationUrlAsync();
            return url;
        }

        // If interface expects Task<UserTwitterConnection?> AuthenticateUserAsync(int userId, string oauthToken, string oauthVerifier)
        async Task<UserTwitterConnection?> ITwitterService.AuthenticateUserAsync(int userId, string oauthToken, string oauthVerifier)
        {
            // Reconstruct minimal callback query string expected by RequestCredentialsParameters.FromCallbackUrlAsync(...)
            var callbackQueryString = $"?oauth_token={Uri.EscapeDataString(oauthToken)}&oauth_verifier={Uri.EscapeDataString(oauthVerifier)}";
            return await AuthenticateUserAsync(userId, oauthToken, oauthVerifier);
        }

        // If interface already matches ValidateConnectionAsync signature, the public method covers it.
    }

    public class SimpleAuthRequest : IAuthenticationRequest
    {
        public string AuthorizationURL { get; set; } = "";
        public string AuthorizationKey { get; set; } = "";
        public string AuthorizationSecret { get; set; } = "";
        public string VerifierCode { get; set; } = "";
        public string ConsumerKey { get; set; } = "";
        public string ConsumerSecret { get; set; } = "";

        // Constructor for easy initialization
        public SimpleAuthRequest(string authorizationKey = "", string authorizationSecret = "", string consumerKey = "", string consumerSecret = "")
        {
            AuthorizationKey = authorizationKey;
            AuthorizationSecret = authorizationSecret;
            ConsumerKey = consumerKey;
            ConsumerSecret = consumerSecret;
        }
    }
    // DTO'lar (kendi proje tiplerinle çakışıyorsa kullanma)
    public class TwitterPostResult
    {
        public bool Success { get; set; }
        public string? TwitterTweetId { get; set; }
        public string? ErrorMessage { get; set; }
        public bool ShouldRetry { get; set; }
        public string PostedVia { get; set; } = "app_account";
    }

    public class TwitterUser
    {
        public string Id { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string ProfileImageUrl { get; set; } = string.Empty;
    }
}
