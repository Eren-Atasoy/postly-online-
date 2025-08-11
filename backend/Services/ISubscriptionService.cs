using Postly.CoreAPI.DTOs;
using Postly.CoreAPI.Models.Entities;

namespace Postly.CoreAPI.Services

{
    public interface ISubscriptionService
    {
        Task<SubscriptionLimitDto> GetSubscriptionLimitsAsync(int userId);
        Task<bool> CanScheduleTweetAsync(int userId);
        Task<bool> ValidateSubscriptionLimitAsync(int userId);
        int GetMonthlyLimit(SubscriptionPlan plan);
    }
}