using Microsoft.EntityFrameworkCore;
using Postly.CoreAPI.Models.Entities;

namespace Postly.CoreAPI.Data
{
    public class PostlyDbContext : DbContext
    {
        public PostlyDbContext(DbContextOptions<PostlyDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<ScheduledTweet> ScheduledTweets { get; set; }
        public DbSet<UserTwitterConnection> UserTwitterConnections { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User configuration
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
                entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
                entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
                entity.Property(e => e.PasswordHash).IsRequired();
                entity.Property(e => e.SubscriptionPlan).HasConversion<string>();
            });

            // ScheduledTweet configuration
            modelBuilder.Entity<ScheduledTweet>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Content).IsRequired().HasMaxLength(280);
                entity.Property(e => e.Status).HasConversion<string>();
                entity.HasOne(e => e.User)
                      .WithMany(u => u.ScheduledTweets)
                      .HasForeignKey(e => e.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // UserTwitterConnection configuration
            modelBuilder.Entity<UserTwitterConnection>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.TwitterUserId).IsUnique();
                entity.HasOne(e => e.User)
                      .WithOne(u => u.TwitterConnection)
                      .HasForeignKey<UserTwitterConnection>(e => e.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
}