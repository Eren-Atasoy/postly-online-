using Microsoft.EntityFrameworkCore;

using Postly.CoreAPI.Data;
using Postly.CoreAPI.Models.Entities;
using Postly.CoreAPI.Repositories;

namespace Postly.CoreAPI.Repositories
{
    public class UserTwitterConnectionRepository : IUserTwitterConnectionRepository
    {
        private readonly PostlyDbContext _context;

        public UserTwitterConnectionRepository(PostlyDbContext context)
        {
            _context = context;
        }

        public async Task<UserTwitterConnection?> GetByUserIdAsync(int userId)
        {
            return await _context.UserTwitterConnections
                .Include(c => c.User)
                .FirstOrDefaultAsync(c => c.UserId == userId && c.IsActive);
        }

        public async Task<UserTwitterConnection?> GetByUserIdIncludeInactiveAsync(int userId)
        {
            return await _context.UserTwitterConnections
                .Include(c => c.User)
                .FirstOrDefaultAsync(c => c.UserId == userId);
        }

        public async Task<UserTwitterConnection?> GetByTwitterUserIdAsync(string twitterUserId)
        {
            return await _context.UserTwitterConnections
                .Include(c => c.User)
                .FirstOrDefaultAsync(c => c.TwitterUserId == twitterUserId && c.IsActive);
        }

        public async Task<UserTwitterConnection> CreateAsync(UserTwitterConnection connection)
        {
            // Eski bağlantıları deaktive et
            var existingConnections = await _context.UserTwitterConnections
                .Where(c => c.UserId == connection.UserId)
                .ToListAsync();

            foreach (var existing in existingConnections)
            {
                existing.IsActive = false;
            }

            _context.UserTwitterConnections.Add(connection);
            await _context.SaveChangesAsync();
            return connection;
        }

        public async Task<UserTwitterConnection> UpdateAsync(UserTwitterConnection connection)
        {
            _context.UserTwitterConnections.Update(connection);
            await _context.SaveChangesAsync();
            return connection;
        }

        public async Task DeleteAsync(int id)
        {
            var connection = await _context.UserTwitterConnections.FindAsync(id);
            if (connection != null)
            {
                connection.IsActive = false; // Soft delete
                await _context.SaveChangesAsync();
            }
        }

        public async Task<bool> UserHasConnectionAsync(int userId)
        {
            return await _context.UserTwitterConnections
                .AnyAsync(c => c.UserId == userId && c.IsActive);
        }

        public async Task<List<UserTwitterConnection>> GetActiveConnectionsAsync()
        {
            return await _context.UserTwitterConnections
                .Where(c => c.IsActive)
                .Include(c => c.User)
                .ToListAsync();
        }
    }
}