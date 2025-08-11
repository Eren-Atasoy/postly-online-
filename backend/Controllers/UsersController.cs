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
    public class UsersController : ControllerBase
    {
        private readonly ISubscriptionService _subscriptionService;

        public UsersController(ISubscriptionService subscriptionService)
        {
            _subscriptionService = subscriptionService;
        }

        /// <summary>
        /// Get current user's profile information
        /// </summary>
        /// <returns>User profile with subscription details</returns>
        [HttpGet("me")]
        public async Task<ActionResult<UserDto>> GetCurrentUser()
        {
            try
            {
                var userId = GetCurrentUserId();
                var subscriptionLimits = await _subscriptionService.GetSubscriptionLimitsAsync(userId);

                // In a real implementation, you'd get the full user details from the user service
                // For now, we'll return basic info from the token claims
                var userDto = new UserDto
                {
                    Id = userId,
                    Email = User.FindFirst(ClaimTypes.Email)?.Value ?? "",
                    SubscriptionLimits = subscriptionLimits
                };

                return Ok(userDto);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while fetching user data", details = ex.Message });
            }
        }

        /// <summary>
        /// Get current user's subscription limits
        /// </summary>
        /// <returns>Subscription limits and usage</returns>
        [HttpGet("subscription")]
        public async Task<ActionResult<SubscriptionLimitDto>> GetSubscriptionLimits()
        {
            try
            {
                var userId = GetCurrentUserId();
                var limits = await _subscriptionService.GetSubscriptionLimitsAsync(userId);
                return Ok(limits);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while fetching subscription data", details = ex.Message });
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