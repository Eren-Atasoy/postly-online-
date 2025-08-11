import React, { useState, useEffect } from 'react';
import {
  CalendarIcon,
  ChartBarIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  EyeIcon,
  HeartIcon,
  ShareIcon,
  ChatBubbleLeftIcon
} from '@heroicons/react/24/outline';
import tweetService from '../services/tweetService';
import { useAuth } from '../contexts/AuthContext';

const DashboardStats = ({ refreshTrigger }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [error, setError] = useState('');
  const { getSubscriptionLimits } = useAuth();

  useEffect(() => {
    loadStats();
  }, [refreshTrigger]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadStats = async () => {
    try {
      setLoading(true);
      setError('');

      console.log('Loading dashboard stats...');
      
      const [tweetStats, subscriptionLimits] = await Promise.all([
        tweetService.getTweetStats(),
        getSubscriptionLimits()
      ]);
      
      console.log('Tweet stats:', tweetStats);
      console.log('Subscription limits:', subscriptionLimits);

      const statsData = [
        {
          title: 'Zamanlanmış Tweetler',
          value: tweetStats.totalScheduled || 0,
          change: tweetStats.totalScheduled > 0 ? 'Aktif' : 'Henüz yok',
          changeType: tweetStats.totalScheduled > 0 ? 'positive' : 'neutral',
          icon: CalendarIcon,
          gradient: 'from-blue-500 to-cyan-500'
        },
        {
          title: 'Gönderilen Tweetler',
          value: tweetStats.totalPosted || 0,
          change: tweetStats.totalPosted > 0 ? 'Başarılı' : 'Henüz yok',
          changeType: tweetStats.totalPosted > 0 ? 'positive' : 'neutral',
          icon: ChartBarIcon,
          gradient: 'from-green-500 to-emerald-500'
        },
        {
          title: 'Aylık Kullanım',
          value: `${subscriptionLimits.usedTweets || 0}/${subscriptionLimits.monthlyTweets === -1 ? '∞' : subscriptionLimits.monthlyTweets}`,
          change: `${subscriptionLimits.remainingTweets || 0} kalan`,
          changeType: subscriptionLimits.remainingTweets > 10 ? 'positive' : subscriptionLimits.remainingTweets > 0 ? 'warning' : 'negative',
          icon: ClockIcon,
          gradient: 'from-purple-500 to-pink-500'
        },
        {
          title: 'Başarısız Tweetler',
          value: tweetStats.totalFailed || 0,
          change: tweetStats.totalFailed === 0 ? 'Mükemmel!' : 'İnceleme gerekli',
          changeType: tweetStats.totalFailed === 0 ? 'positive' : 'negative',
          icon: ArrowTrendingUpIcon,
          gradient: 'from-orange-500 to-red-500'
        }
      ];

      setStats(statsData);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
      console.error('Error details:', error.response?.data);
      setError(`İstatistikler yüklenirken hata oluştu: ${error.response?.data?.message || error.message}`);
      
      // Fallback to default stats
      setStats([
        {
          title: 'Zamanlanmış Tweetler',
          value: '0',
          change: 'Henüz yok',
          changeType: 'neutral',
          icon: CalendarIcon,
          gradient: 'from-blue-500 to-cyan-500'
        },
        {
          title: 'Gönderilen Tweetler',
          value: '0',
          change: 'Henüz yok',
          changeType: 'neutral',
          icon: ChartBarIcon,
          gradient: 'from-green-500 to-emerald-500'
        },
        {
          title: 'Aylık Kullanım',
          value: '0/500',
          change: '500 kalan',
          changeType: 'positive',
          icon: ClockIcon,
          gradient: 'from-purple-500 to-pink-500'
        },
        {
          title: 'Başarısız Tweetler',
          value: '0',
          change: 'Mükemmel!',
          changeType: 'positive',
          icon: ArrowTrendingUpIcon,
          gradient: 'from-orange-500 to-red-500'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const recentMetrics = [
    {
      platform: 'Twitter',
      icon: '🐦',
      metrics: [
        { label: 'Views', value: '2.8K', icon: EyeIcon },
        { label: 'Likes', value: '156', icon: HeartIcon },
        { label: 'Retweets', value: '23', icon: ShareIcon },
        { label: 'Replies', value: '8', icon: ChatBubbleLeftIcon }
      ]
    }
  ];

  const upcomingPosts = [
    {
      id: 1,
      content: "Excited to share our latest feature update! 🚀",
      platform: '🐦',
      time: 'Today, 2:00 PM',
      engagement: 'High'
    },
    {
      id: 2,
      content: "Monday motivation: Success is the sum of small efforts...",
      platform: '🐦',
      time: 'Tomorrow, 9:00 AM',
      engagement: 'Medium'
    },
    {
      id: 3,
      content: "Weekend plans? Share your favorite productivity tips! 💡",
      platform: '🐦',
      time: 'Saturday, 10:15 AM',
      engagement: 'High'
    }
  ];

  const getEngagementColor = (engagement) => {
    switch (engagement) {
      case 'High':
        return 'text-green-600 bg-green-100';
      case 'Medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'Low':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="card p-6 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                </div>
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card-hover group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stat.value}</p>
                <p className={`text-sm mt-1 ${
                  stat.changeType === 'positive' 
                    ? 'text-green-600 dark:text-green-400' 
                    : stat.changeType === 'negative' 
                    ? 'text-red-600 dark:text-red-400' 
                    : stat.changeType === 'warning'
                    ? 'text-yellow-600 dark:text-yellow-400'
                    : 'text-gray-600 dark:text-gray-400'
                }`}>
                  {stat.change}
                </p>
              </div>
              <div className={`w-12 h-12 bg-gradient-to-r ${stat.gradient} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Performance */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Performance</h3>
          
          {recentMetrics.map((platform, index) => (
            <div key={index} className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{platform.icon}</span>
                <span className="font-medium text-gray-900">{platform.platform}</span>
                <span className="text-sm text-gray-500">Last 7 days</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {platform.metrics.map((metric, metricIndex) => (
                  <div key={metricIndex} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <metric.icon className="h-4 w-4 text-gray-600" />
                      <span className="text-sm text-gray-600">{metric.label}</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          <div className="mt-6 pt-4 border-t border-gray-200">
            <button className="btn-outline w-full">
              View Detailed Analytics
            </button>
          </div>
        </div>

        {/* Upcoming Posts */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Next Posts</h3>
            <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View All
            </button>
          </div>
          
          <div className="space-y-4">
            {upcomingPosts.map((post) => (
              <div key={post.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="text-xl flex-shrink-0">{post.platform}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 line-clamp-2 mb-1">
                    {post.content}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">{post.time}</span>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getEngagementColor(post.engagement)}`}>
                      {post.engagement}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-200">
            <button className="btn-primary w-full">
              Create New Post
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors group">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <CalendarIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">Schedule Post</span>
          </button>
          
          <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors group">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <ChartBarIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">View Analytics</span>
          </button>
          
          <button className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors group">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <ClockIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">Optimal Times</span>
          </button>
          
          <button className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors group">
            <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <ArrowTrendingUpIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">Growth Tips</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;