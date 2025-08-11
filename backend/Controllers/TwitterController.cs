using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Postly.CoreAPI.Repositories;
using Postly.CoreAPI.Services;
using System.Security.Claims;
using System.Text.Json.Serialization;

namespace Postly.CoreAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TwitterController : ControllerBase
    {
        private readonly ITwitterService _twitterService;
        private readonly IUserTwitterConnectionRepository _connectionRepository;
        private readonly IConfiguration _configuration;

        public TwitterController(
            ITwitterService twitterService,
            IUserTwitterConnectionRepository connectionRepository,
            IConfiguration configuration)
        {
            _twitterService = twitterService;
            _connectionRepository = connectionRepository;
            _configuration = configuration;
        }

        /// <summary>
        /// Get Twitter OAuth URL to connect user's account
        /// </summary>
        [HttpGet("connect")]
        public async Task<ActionResult> GetConnectUrl()
        {
            try
            {
                var authUrl = await _twitterService.GetAuthenticationUrlAsync();
                return Ok(new
                {
                    authUrl,
                    message = "Twitter hesabınızı bağlamak için bu URL'i kullanın",
                    instructions = "Yeni pencerede açılacak, authorize ettikten sonra otomatik bağlanacak"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Twitter bağlantı URL'si alınamadı", details = ex.Message });
            }
        }

        /// <summary>
        /// Test endpoint to verify authentication
        /// </summary>
        [HttpGet("test")]
        public ActionResult Test()
        {
            try
            {
                var userId = GetCurrentUserId();
                return Ok(new { message = "Authentication working", userId, timestamp = DateTime.UtcNow });
            }
            catch (Exception ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Test Twitter callback with sample data
        /// </summary>
        [HttpPost("test-callback")]
        public async Task<ActionResult> TestCallback()
        {
            try
            {
                var userId = GetCurrentUserId();

                // Test configuration
                var apiKey = _configuration["TwitterApi:ApiKey"];
                var apiSecret = _configuration["TwitterApi:ApiSecret"];

                return Ok(new
                {
                    message = "Twitter callback test",
                    userId,
                    hasApiKey = !string.IsNullOrEmpty(apiKey),
                    hasApiSecret = !string.IsNullOrEmpty(apiSecret),
                    timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message, details = ex.ToString() });
            }
        }

        /// <summary>
        /// Handle Twitter OAuth callback
        /// </summary>
        [HttpPost("callback")]
        public async Task<ActionResult> HandleCallback([FromBody] TwitterCallbackRequest request)
        {
            try
            {
                // Input validation
                if (request == null)
                {
                    return BadRequest(new { message = "Callback request is null" });
                }

                if (string.IsNullOrEmpty(request.OauthToken))
                {
                    return BadRequest(new { message = "OAuth token is missing" });
                }

                if (string.IsNullOrEmpty(request.OauthVerifier))
                {
                    return BadRequest(new { message = "OAuth verifier is missing" });
                }

                var userId = GetCurrentUserId();

                // Log the attempt
                Console.WriteLine($"🔍 Twitter callback attempt - UserId: {userId}, Token: {request.OauthToken?.Substring(0, Math.Min(10, request.OauthToken.Length))}...");

                var connection = await _twitterService.AuthenticateUserAsync(userId, request.OauthToken, request.OauthVerifier);

                if (connection != null)
                {
                    // Check if user already has a Twitter connection (including inactive ones)
                    var existingConnection = await _connectionRepository.GetByUserIdIncludeInactiveAsync(userId);
                    if (existingConnection != null)
                    {
                        // Update existing connection instead of creating new one
                        existingConnection.TwitterUserId = connection.TwitterUserId;
                        existingConnection.TwitterUsername = connection.TwitterUsername;
                        existingConnection.TwitterDisplayName = connection.TwitterDisplayName;
                        existingConnection.TwitterProfileImage = connection.TwitterProfileImage;
                        existingConnection.AccessToken = connection.AccessToken;
                        existingConnection.AccessTokenSecret = connection.AccessTokenSecret;
                        existingConnection.IsActive = true;
                        existingConnection.ConnectedAt = DateTime.UtcNow;
                        existingConnection.LastUsedAt = DateTime.UtcNow;

                        await _connectionRepository.UpdateAsync(existingConnection);
                        connection = existingConnection;
                        Console.WriteLine($"🔄 Updated existing Twitter connection for user {userId}: @{connection.TwitterUsername}");
                    }
                    else
                    {
                        // Create new connection
                        await _connectionRepository.CreateAsync(connection);
                        Console.WriteLine($"🆕 Created new Twitter connection for user {userId}: @{connection.TwitterUsername}");
                    }

                    Console.WriteLine($"✅ Twitter connection successful for user {userId}: @{connection.TwitterUsername}");

                    return Ok(new
                    {
                        message = "Twitter hesabınız başarıyla bağlandı!",
                        username = connection.TwitterUsername,
                        displayName = connection.TwitterDisplayName,
                        connectedAt = connection.ConnectedAt,
                        success = true
                    });
                }

                Console.WriteLine($"❌ Twitter authentication failed for user {userId}");
                return BadRequest(new { message = "Twitter hesabı bağlanamadı. Lütfen tekrar deneyin." });
            }
            catch (UnauthorizedAccessException ex)
            {
                Console.WriteLine($"❌ Unauthorized: {ex.Message}");
                return Unauthorized(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                Console.WriteLine($"❌ Invalid Operation: {ex.Message}");
                return BadRequest(new { message = ex.Message, details = ex.ToString() });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Twitter callback error: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new
                {
                    message = "Twitter hesabı bağlanırken hata oluştu",
                    details = ex.Message,
                    type = ex.GetType().Name,
                    stackTrace = ex.StackTrace?.Split('\n').Take(5).ToArray() // İlk 5 satır
                });
            }
        }

        /// <summary>
        /// Get user's Twitter connection status
        /// </summary>
        [HttpGet("status")]
        public async Task<ActionResult> GetConnectionStatus()
        {
            try
            {
                var userId = GetCurrentUserId();
                var connection = await _connectionRepository.GetByUserIdAsync(userId);

                if (connection != null)
                {
                    // Bağlantıyı doğrula
                    var isValid = await _twitterService.ValidateConnectionAsync(connection);

                    if (!isValid)
                    {
                        connection.IsActive = false;
                        await _connectionRepository.UpdateAsync(connection);
                    }

                    return Ok(new
                    {
                        connected = isValid,
                        username = connection.TwitterUsername,
                        displayName = connection.TwitterDisplayName,
                        profileImage = connection.TwitterProfileImage,
                        connectedAt = connection.ConnectedAt,
                        totalTweets = connection.TotalTweetsPosted,
                        lastTweetAt = connection.LastTweetAt,
                        benefits = new
                        {
                            unlimitedTweets = true,
                            ownAccount = true,
                            noApiLimits = true
                        }
                    });
                }

                return Ok(new
                {
                    connected = false,
                    message = "Twitter hesabınız bağlı değil",
                    limitation = "Aylık 50 tweet limitiniz var",
                    suggestion = "Sınırsız tweet için Twitter hesabınızı bağlayın"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Twitter durumu kontrol edilemedi", details = ex.Message });
            }
        }

        /// <summary>
        /// Disconnect Twitter account
        /// </summary>
        [HttpDelete("disconnect")]
        public async Task<ActionResult> DisconnectTwitter()
        {
            try
            {
                var userId = GetCurrentUserId();
                var connection = await _connectionRepository.GetByUserIdAsync(userId);

                if (connection != null)
                {
                    await _connectionRepository.DeleteAsync(connection.Id);
                    return Ok(new { message = "Twitter hesabınız başarıyla bağlantısı kesildi" });
                }

                return NotFound(new { message = "Bağlı Twitter hesabı bulunamadı" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Twitter bağlantısı kesilemedi", details = ex.Message });
            }
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                throw new UnauthorizedAccessException("Geçersiz kullanıcı token'ı");
            }
            return userId;
        }
    }

    public class TwitterCallbackRequest
    {
        [JsonPropertyName("oauthToken")]
        public string OauthToken { get; set; } = string.Empty;

        [JsonPropertyName("oauthVerifier")]
        public string OauthVerifier { get; set; } = string.Empty;
    }
}