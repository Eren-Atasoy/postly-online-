
namespace Postly.CoreAPI.DTOs
{
    public class UserDto
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string SubscriptionPlan { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public SubscriptionLimitDto SubscriptionLimits { get; set; } = null!;
    }

    public class SubscriptionLimitDto
    {
        public int MonthlyTweets { get; set; }
        public int UsedTweets { get; set; }
        public int RemainingTweets { get; set; }
        public string PlanName { get; set; } = string.Empty;
    }
}