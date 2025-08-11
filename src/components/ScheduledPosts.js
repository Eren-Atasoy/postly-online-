import React, { useState, useEffect } from 'react';
import {
  CalendarIcon,
  ClockIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import tweetService from '../services/tweetService';

const ScheduledPosts = ({ refreshTrigger }) => {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [selectedPost, setSelectedPost] = useState(null);
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionLoading, setActionLoading] = useState({});

  // Load tweets when component mounts or refreshTrigger changes
  useEffect(() => {
    loadScheduledTweets();
  }, [currentPage, refreshTrigger]);

  const loadScheduledTweets = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await tweetService.getMyTweets(currentPage, 10);
      
      // Handle different response formats
      const tweets = response.tweets || response.data || response;
      const pagination = response.pagination || {};
      
      setScheduledPosts(tweets.map(tweet => tweetService.formatTweetForUI(tweet)));
      setTotalPages(pagination.totalPages || Math.ceil((pagination.totalCount || tweets.length) / 10));
      
    } catch (error) {
      console.error('Failed to load scheduled tweets:', error);
      setError(error.userMessage || error.message || 'Tweet\'ler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Delete tweet
  const handleDeleteTweet = async (tweetId) => {
    if (!window.confirm('Bu tweet\'i silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      setActionLoading(prev => ({ ...prev, [tweetId]: true }));
      await tweetService.deleteTweet(tweetId);
      
      // Remove from local state
      setScheduledPosts(prev => prev.filter(tweet => tweet.id !== tweetId));
      
    } catch (error) {
      console.error('Failed to delete tweet:', error);
      alert(error.userMessage || error.message || 'Tweet silinirken hata oluştu');
    } finally {
      setActionLoading(prev => ({ ...prev, [tweetId]: false }));
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'scheduled':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300';
      case 'posted':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300';
      case 'processing':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300';
    }
  };

  const getEngagementColor = (prediction) => {
    switch (prediction) {
      case 'High':
        return 'text-green-600 dark:text-green-400';
      case 'Medium':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'Low':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'twitter':
        return '🐦';
      case 'instagram':
        return '📷';
      case 'tiktok':
        return '🎵';
      default:
        return '📱';
    }
  };

  const formatDateTime = (date) => {
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  const handlePostAction = (action, postId) => {
    switch (action) {
      case 'delete':
        handleDeleteTweet(postId);
        break;
      case 'preview':
        const post = scheduledPosts.find(p => p.id === postId);
        if (post) {
          setSelectedPost(post);
        }
        break;
      case 'edit':
        // TODO: Implement edit functionality
        console.log('Edit functionality to be implemented');
        break;
      default:
        console.log(`${action} post ${postId}`);
    }
  };

  const CalendarView = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    // Get days in current month
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const postsForDay = scheduledPosts.filter(post => {
        const postDate = new Date(post.scheduledFor);
        return postDate.toDateString() === date.toDateString();
      });
      
      days.push({
        day,
        date,
        posts: postsForDay,
        isToday: date.toDateString() === today.toDateString()
      });
    }

    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h3>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-7 gap-1 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => (
              <div
                key={index}
                className={`min-h-[80px] p-1 border border-gray-100 ${
                  day?.isToday ? 'bg-primary-50 border-primary-200' : ''
                }`}
              >
                {day && (
                  <>
                    <div className={`text-sm font-medium mb-1 ${
                      day.isToday ? 'text-primary-600' : 'text-gray-900'
                    }`}>
                      {day.day}
                    </div>
                    <div className="space-y-1">
                      {day.posts.slice(0, 2).map(post => (
                        <div
                          key={post.id}
                          className="text-xs bg-primary-100 text-primary-800 px-1 py-0.5 rounded truncate cursor-pointer hover:bg-primary-200"
                          onClick={() => setSelectedPost(post)}
                        >
                          {formatDateTime(new Date(post.scheduledFor)).time} - {getPlatformIcon(post.platform)}
                        </div>
                      ))}
                      {day.posts.length > 2 && (
                        <div className="text-xs text-gray-500">
                          +{day.posts.length - 2} more
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Scheduled Posts</h3>
          <div className="flex items-center space-x-2">
            <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="flex space-x-4">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Scheduled Posts</h3>
          <button 
            onClick={loadScheduledTweets}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            title="Refresh"
          >
            <ArrowPathIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            List View
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'calendar'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Calendar View
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && scheduledPosts.length === 0 && (
        <div className="card p-12 text-center">
          <CalendarIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Henüz zamanlanmış tweet yok
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            İlk tweet'inizi oluşturmak için Compose Tweet bölümünü kullanın.
          </p>
        </div>
      )}

      {viewMode === 'calendar' ? (
        <CalendarView />
      ) : (
        <div className="space-y-4">
          {scheduledPosts.map((post) => {
            const { date, time } = formatDateTime(new Date(post.scheduledFor));
            
            return (
              <div key={post.id} className="card-hover">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="text-2xl">{getPlatformIcon(post.platform)}</span>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(post.status)}`}>
                            {post.status}
                          </span>
                          <span className={`text-sm font-medium ${getEngagementColor(post.engagementPrediction)}`}>
                            {post.engagementPrediction} engagement
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <CalendarIcon className="h-4 w-4 mr-1" />
                          {date}
                          <ClockIcon className="h-4 w-4 ml-3 mr-1" />
                          {time}
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-gray-900 mb-3 leading-relaxed">
                      {post.content}
                    </p>
                    
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handlePostAction('edit', post.id)}
                        className="text-gray-600 hover:text-primary-600 flex items-center text-sm"
                      >
                        <PencilIcon className="h-4 w-4 mr-1" />
                        Edit
                      </button>
                      <button
                        onClick={() => handlePostAction('duplicate', post.id)}
                        className="text-gray-600 hover:text-primary-600 flex items-center text-sm"
                      >
                        <ArrowPathIcon className="h-4 w-4 mr-1" />
                        Duplicate
                      </button>
                      <button
                        onClick={() => handlePostAction('preview', post.id)}
                        className="text-gray-600 hover:text-primary-600 flex items-center text-sm"
                      >
                        <EyeIcon className="h-4 w-4 mr-1" />
                        Preview
                      </button>
                      <button
                        onClick={() => handlePostAction('delete', post.id)}
                        className="text-gray-600 hover:text-red-600 flex items-center text-sm"
                      >
                        <TrashIcon className="h-4 w-4 mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    <button className="text-gray-400 hover:text-gray-600">
                      <EllipsisVerticalIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* Pagination */}
      {!loading && !error && scheduledPosts.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Sayfa {currentPage} / {totalPages}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Önceki
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Sonraki
            </button>
          </div>
        </div>
      )}

      {/* Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Post Details</h3>
              <button
                onClick={() => setSelectedPost(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Platform
                </label>
                <div className="flex items-center">
                  <span className="text-xl mr-2">{getPlatformIcon(selectedPost.platform)}</span>
                  <span className="capitalize">{selectedPost.platform}</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scheduled Time
                </label>
                <p className="text-gray-900">
                  {new Date(selectedPost.scheduledFor).toLocaleString()}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Content
                </label>
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                  {selectedPost.content}
                </p>
              </div>
              
              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={() => setSelectedPost(null)}
                  className="btn-secondary"
                >
                  Close
                </button>
                <div className="space-x-2">
                  <button className="btn-outline">Edit</button>
                  <button className="btn-primary">Reschedule</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduledPosts;