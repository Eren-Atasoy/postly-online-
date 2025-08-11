using System.ComponentModel.DataAnnotations;

namespace Postly.CoreAPI.Models.Entities
{
    public class ScheduledTweet
    {
        public int Id { get; set; }

        [Required]
        [StringLength(280)] // Twitter character limit
        public string Content { get; set; } = string.Empty;

        public DateTime ScheduledFor { get; set; }

        public TweetStatus Status { get; set; } = TweetStatus.Scheduled;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Foreign key
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        // Twitter-specific fields
        public string? TwitterTweetId { get; set; } // Gerçek tweet ID
        public string? ErrorMessage { get; set; }    // Hata mesajı
        public DateTime? PostedAt { get; set; }      // Gerçek post zamanı
        public int RetryCount { get; set; } = 0;     // Retry sayısı
        public int MaxRetries { get; set; } = 3;     // Max retry limit

        // Optional: Add metadata for future features
        public string? MediaUrls { get; set; } // JSON array of media URLs
        public bool IsThread { get; set; } = false;
        public int? ThreadOrder { get; set; }
        public int? ParentTweetId { get; set; }
    }

    public enum TweetStatus
    {
        Scheduled = 0,
        Processing = 1,
        Posted = 2,
        Failed = 3,
        Cancelled = 4,
        Retrying = 5
    }
}