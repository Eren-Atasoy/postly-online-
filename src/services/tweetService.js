// Tweet management service for scheduling, fetching, and managing tweets
import httpClient from '../utils/httpClient';

class TweetService {
  // Schedule a new tweet
  async scheduleTweet(tweetData) {
    try {
      const payload = {
        content: tweetData.content,
        scheduledFor: tweetData.scheduledFor,
        mediaUrls: tweetData.mediaUrls || [],
        isThread: tweetData.isThread || false,
        threadOrder: tweetData.threadOrder || null
      };

      const response = await httpClient.post('/tweets/schedule', payload);
      return response.data;
    } catch (error) {
      console.error('Failed to schedule tweet:', error);
      throw error;
    }
  }

  // Get user's tweets with pagination
  async getMyTweets(page = 1, pageSize = 20) {
    try {
      const response = await httpClient.get(`/tweets/mine?page=${page}&pageSize=${pageSize}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch tweets:', error);
      throw error;
    }
  }

  // Get a specific tweet by ID
  async getTweet(id) {
    try {
      const response = await httpClient.get(`/tweets/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch tweet:', error);
      throw error;
    }
  }

  // Update a scheduled tweet
  async updateTweet(id, updates) {
    try {
      const payload = {
        content: updates.content,
        scheduledFor: updates.scheduledFor,
        mediaUrls: updates.mediaUrls || []
      };

      const response = await httpClient.put(`/tweets/${id}`, payload);
      return response.data;
    } catch (error) {
      console.error('Failed to update tweet:', error);
      throw error;
    }
  }

  // Delete a scheduled tweet
  async deleteTweet(id) {
    try {
      await httpClient.delete(`/tweets/${id}`);
      return true;
    } catch (error) {
      console.error('Failed to delete tweet:', error);
      throw error;
    }
  }

  // Get tweet statistics and dashboard data
  async getTweetStats() {
    try {
      // This might be a combined endpoint or separate calls
      const [tweetsResponse, limitsResponse] = await Promise.all([
        httpClient.get('/tweets/mine?page=1&pageSize=5'), // Recent tweets
        httpClient.get('/users/subscription')
      ]);

      const recentTweets = tweetsResponse.data.tweets || tweetsResponse.data;
      const limits = limitsResponse.data;

      // Calculate stats
      const scheduledCount = recentTweets.filter(t => t.status === 'Scheduled').length;
      const postedCount = recentTweets.filter(t => t.status === 'Posted').length;
      const failedCount = recentTweets.filter(t => t.status === 'Failed').length;

      return {
        totalScheduled: scheduledCount,
        totalPosted: postedCount,
        totalFailed: failedCount,
        monthlyUsed: limits.usedTweets || 0,
        monthlyLimit: limits.monthlyTweets || 0,
        remainingTweets: limits.remainingTweets || 0,
        recentTweets: recentTweets.slice(0, 5) // Last 5 tweets
      };
    } catch (error) {
      console.error('Failed to fetch tweet stats:', error);
      throw error;
    }
  }

  // Get tweets for calendar view
  async getTweetsForCalendar(startDate, endDate) {
    try {
      const response = await httpClient.get('/tweets/my', {
        params: {
          startDate: startDate?.toISOString(),
          endDate: endDate?.toISOString(),
          page: 1,
          pageSize: 100 // Get more for calendar view
        }
      });

      return response.data.tweets || response.data;
    } catch (error) {
      console.error('Failed to fetch calendar tweets:', error);
      throw error;
    }
  }

  // Helper method to format tweet data for UI
  formatTweetForUI(tweet) {
    return {
      ...tweet,
      scheduledForFormatted: new Date(tweet.scheduledFor).toLocaleString(),
      createdAtFormatted: new Date(tweet.createdAt).toLocaleString(),
      statusColor: this.getStatusColor(tweet.status),
      statusIcon: this.getStatusIcon(tweet.status)
    };
  }

  // Get status color for UI
  getStatusColor(status) {
    switch (status) {
      case 'Scheduled':
        return 'text-blue-600 bg-blue-100';
      case 'Posted':
        return 'text-green-600 bg-green-100';
      case 'Failed':
        return 'text-red-600 bg-red-100';
      case 'Processing':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  }

  // Get status icon for UI
  getStatusIcon(status) {
    switch (status) {
      case 'Scheduled':
        return '⏰';
      case 'Posted':
        return '✅';
      case 'Failed':
        return '❌';
      case 'Processing':
        return '🔄';
      default:
        return '❓';
    }
  }
}

// Create singleton instance
const tweetService = new TweetService();
export default tweetService;