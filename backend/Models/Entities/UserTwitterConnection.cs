using System.ComponentModel.DataAnnotations;

namespace Postly.CoreAPI.Models.Entities
{
    public class UserTwitterConnection
    {
        public int Id { get; set; }

        public int UserId { get; set; }
        public User User { get; set; } = null!;

        [Required]
        public string TwitterUserId { get; set; } = string.Empty;

        [Required]
        public string TwitterUsername { get; set; } = string.Empty;

        [Required]
        public string TwitterDisplayName { get; set; } = string.Empty;

        public string? TwitterProfileImage { get; set; }

        [Required]
        public string AccessToken { get; set; } = string.Empty;

        [Required]
        public string AccessTokenSecret { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public DateTime ConnectedAt { get; set; } = DateTime.UtcNow;
        public DateTime LastUsedAt { get; set; } = DateTime.UtcNow;

        // İstatistikler
        public int TotalTweetsPosted { get; set; } = 0;
        public DateTime? LastTweetAt { get; set; }
    }
}