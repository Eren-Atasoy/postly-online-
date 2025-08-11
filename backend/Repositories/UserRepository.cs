using Microsoft.EntityFrameworkCore;
using Postly.CoreAPI.Data;
using Postly.CoreAPI.Models.Entities;
using Postly.CoreAPI.Repositories;


namespace Postly.CoreAPI.Repositories

{
    public class UserRepository : IUserRepository
    {
        private readonly PostlyDbContext _context;

        public UserRepository(PostlyDbContext context)
        {
            _context = context;
        }

        public async Task<User?> GetByIdAsync(int id)
        {
            return await _context.Users
                .Include(u => u.ScheduledTweets)
                .FirstOrDefaultAsync(u => u.Id == id);
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());
        }

        public async Task<User> CreateAsync(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<User> UpdateAsync(User user)
        {
            user.UpdatedAt = DateTime.UtcNow;
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task DeleteAsync(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user != null)
            {
                _context.Users.Remove(user);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            return await _context.Users
                .AnyAsync(u => u.Email.ToLower() == email.ToLower());
        }

        public async Task<int> GetMonthlyTweetCountAsync(int userId, DateTime startDate, DateTime endDate)
        {
            return await _context.ScheduledTweets
                .CountAsync(t => t.UserId == userId &&
                                t.CreatedAt >= startDate &&
                                t.CreatedAt <= endDate);
        }
    }
}