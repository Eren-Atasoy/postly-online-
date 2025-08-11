using System.ComponentModel.DataAnnotations;

namespace Postly.CoreAPI.DTOs
{
    public class ScheduleTweetRequestDto
    {
        [Required]
        [StringLength(280, MinimumLength = 1)]
        public string Content { get; set; } = string.Empty;

        [Required]
        public DateTime ScheduledFor { get; set; }

        public List<string>? MediaUrls { get; set; }
        public bool IsThread { get; set; } = false;
        public int? ThreadOrder { get; set; }
    }

    public class ScheduledTweetDto
    {
        public int Id { get; set; }
        public string Content { get; set; } = string.Empty;
        public DateTime ScheduledFor { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public List<string>? MediaUrls { get; set; }
        public bool IsThread { get; set; }
        public int? ThreadOrder { get; set; }
    }

    public class UpdateTweetRequestDto
    {
        [StringLength(280, MinimumLength = 1)]
        public string? Content { get; set; }

        public DateTime? ScheduledFor { get; set; }
    }
}