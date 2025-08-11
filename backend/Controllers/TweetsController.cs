using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Postly.CoreAPI.DTOs;
using Postly.CoreAPI.Models.Entities;
using Postly.CoreAPI.Services;

namespace Postly.CoreAPI.Controllers

{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    [Produces("application/json")]
    public class TweetsController : ControllerBase
    {
        private readonly ITweetService _tweetService;

        public TweetsController(ITweetService tweetService)
        {
            _tweetService = tweetService;
        }

        /// <summary>
        /// Schedule a new tweet
        /// </summary>
        /// <param name="request">Tweet content and scheduling details</param>
        /// <returns>Scheduled tweet information</returns>
        [HttpPost("schedule")]
        public async Task<ActionResult<ScheduledTweetDto>> ScheduleTweet([FromBody] ScheduleTweetRequestDto request)
        {
            try
            {
                var userId = GetCurrentUserId();
                var scheduledTweet = await _tweetService.ScheduleTweetAsync(userId, request);
                return CreatedAtAction(nameof(GetTweet), new { id = scheduledTweet.Id }, scheduledTweet);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while scheduling the tweet", details = ex.Message });
            }
        }

        /// <summary>
        /// Get current user's scheduled tweets
        /// </summary>
        /// <param name="page">Page number (default: 1)</param>
        /// <param name="pageSize">Number of items per page (default: 20)</param>
        /// <returns>List of user's scheduled tweets</returns>
        [HttpGet("mine")]
        public async Task<ActionResult<List<ScheduledTweetDto>>> GetMyTweets([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            try
            {
                if (page < 1) page = 1;
                if (pageSize < 1 || pageSize > 100) pageSize = 20;

                var userId = GetCurrentUserId();
                var tweets = await _tweetService.GetUserTweetsAsync(userId, page, pageSize);
                return Ok(tweets);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while fetching tweets", details = ex.Message });
            }
        }

        /// <summary>
        /// Get a specific scheduled tweet
        /// </summary>
        /// <param name="id">Tweet ID</param>
        /// <returns>Tweet details</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<ScheduledTweetDto>> GetTweet(int id)
        {
            try
            {
                var userId = GetCurrentUserId();
                var tweet = await _tweetService.GetTweetAsync(userId, id);
                return Ok(tweet);
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while fetching the tweet", details = ex.Message });
            }
        }

        /// <summary>
        /// Update a scheduled tweet
        /// </summary>
        /// <param name="id">Tweet ID</param>
        /// <param name="request">Updated tweet content</param>
        /// <returns>Updated tweet information</returns>
        [HttpPut("{id}")]
        public async Task<ActionResult<ScheduledTweetDto>> UpdateTweet(int id, [FromBody] UpdateTweetRequestDto request)
        {
            try
            {
                var userId = GetCurrentUserId();
                var updatedTweet = await _tweetService.UpdateTweetAsync(userId, id, request);
                return Ok(updatedTweet);
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while updating the tweet", details = ex.Message });
            }
        }

        /// <summary>
        /// Cancel/delete a scheduled tweet
        /// </summary>
        /// <param name="id">Tweet ID</param>
        /// <returns>Success confirmation</returns>
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteTweet(int id)
        {
            try
            {
                var userId = GetCurrentUserId();
                await _tweetService.DeleteTweetAsync(userId, id);
                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while deleting the tweet", details = ex.Message });
            }
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                throw new UnauthorizedAccessException("Invalid user token");
            }
            return userId;
        }
    }
}