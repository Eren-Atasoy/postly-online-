import React, { useState, useEffect } from 'react';
import { CalendarIcon, ClockIcon, PhotoIcon, LinkIcon, MapPinIcon, FaceSmileIcon } from '@heroicons/react/24/outline';
import tweetService from '../services/tweetService';
import { useAuth } from '../contexts/AuthContext';

const TweetComposer = ({ onTweetScheduled }) => {
  const [tweetText, setTweetText] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [threadMode, setThreadMode] = useState(false);
  const [tweets, setTweets] = useState(['']);
  const [subscriptionLimits, setSubscriptionLimits] = useState(null);
  const { user, getSubscriptionLimits } = useAuth();

  const maxChars = 280;
  const remainingChars = maxChars - tweetText.length;

  // Load subscription limits on component mount
  useEffect(() => {
    loadSubscriptionLimits();
  }, []);

  const loadSubscriptionLimits = async () => {
    try {
      const limits = await getSubscriptionLimits();
      setSubscriptionLimits(limits);
    } catch (error) {
      console.error('Failed to load subscription limits:', error);
    }
  };

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const handleTweetSubmit = async () => {
    if (!tweetText.trim()) {
      setError('Tweet içeriği boş olamaz');
      return;
    }

    if (!scheduleDate || !scheduleTime) {
      setError('Lütfen tarih ve saat seçin');
      return;
    }

    // Combine date and time
    const scheduledFor = new Date(`${scheduleDate}T${scheduleTime}`);
    
    // Check if the date is in the future
    if (scheduledFor <= new Date()) {
      setError('Gelecekteki bir tarih ve saat seçin');
      return;
    }

    setIsScheduling(true);
    setError('');
    setSuccess('');

    try {
      const tweetData = {
        content: tweetText.trim(),
        scheduledFor: scheduledFor.toISOString(),
        mediaUrls: [], // TODO: Handle media uploads
        isThread: threadMode,
        threadOrder: threadMode ? 1 : null
      };

      const result = await tweetService.scheduleTweet(tweetData);
      
      setSuccess('Tweet başarıyla zamanlandı! 🎉');
      
      // Reset form
      setTweetText('');
      setScheduleDate('');
      setScheduleTime('');
      setThreadMode(false);
      setTweets(['']);

      // Refresh subscription limits
      await loadSubscriptionLimits();

      // Notify parent component
      if (onTweetScheduled) {
        onTweetScheduled(result);
      }

    } catch (error) {
      console.error('Tweet scheduling failed:', error);
      setError(error.userMessage || error.message || 'Tweet zamanlanamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsScheduling(false);
    }
  };

  const addTweetToThread = () => {
    setTweets([...tweets, '']);
  };

  const updateTweetInThread = (index, text) => {
    const updatedTweets = tweets.map((tweet, i) => (i === index ? text : tweet));
    setTweets(updatedTweets);
  };

  const removeTweetFromThread = (index) => {
    if (tweets.length > 1) {
      setTweets(tweets.filter((_, i) => i !== index));
    }
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    
    const date = tomorrow.toISOString().split('T')[0];
    const time = '09:00';
    
    return { date, time };
  };

  const setOptimalTime = () => {
    const { date, time } = getCurrentDateTime();
    setScheduleDate(date);
    setScheduleTime(time);
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Compose Tweet</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setThreadMode(!threadMode)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              threadMode
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Thread Mode
          </button>
          <button
            onClick={setOptimalTime}
            className="btn-secondary text-sm px-3 py-1 flex items-center"
          >
            <ClockIcon className="h-4 w-4 mr-1" />
            Optimal Time
          </button>
        </div>
      </div>

      {/* Subscription Limits Display */}
      {subscriptionLimits && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-blue-800 dark:text-blue-300">
              Bu ay kullanılan: {subscriptionLimits.usedTweets || 0} / {subscriptionLimits.monthlyTweets === -1 ? 'Sınırsız' : subscriptionLimits.monthlyTweets}
            </span>
            {subscriptionLimits.monthlyTweets !== -1 && (
              <span className="text-blue-600 dark:text-blue-400 font-medium">
                Kalan: {subscriptionLimits.remainingTweets || 0}
              </span>
            )}
          </div>
          {subscriptionLimits.monthlyTweets !== -1 && (
            <div className="mt-2 w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${Math.min(100, ((subscriptionLimits.usedTweets || 0) / subscriptionLimits.monthlyTweets) * 100)}%` 
                }}
              ></div>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm animate-fade-in">
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mb-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm animate-fade-in">
          {success}
        </div>
      )}

      {!threadMode ? (
        // Single Tweet Mode
        <div className="space-y-4">
          <div className="relative">
            <textarea
              value={tweetText}
              onChange={(e) => setTweetText(e.target.value)}
              placeholder="What's happening?"
              className="textarea-field min-h-[120px] text-lg"
              maxLength={maxChars}
            />
            <div className="absolute bottom-3 right-3 flex items-center space-x-2">
              <span className={`text-sm ${remainingChars < 20 ? 'text-red-500' : 'text-gray-500'}`}>
                {remainingChars}
              </span>
              <div className={`w-6 h-6 rounded-full border-2 relative ${
                remainingChars < 20 ? 'border-red-500' : 'border-gray-300'
              }`}>
                <div
                  className={`absolute inset-0 rounded-full ${
                    remainingChars < 20 ? 'bg-red-500' : 'bg-primary-500'
                  }`}
                  style={{
                    transform: `rotate(${((maxChars - remainingChars) / maxChars) * 360}deg)`,
                    clipPath: 'polygon(50% 0%, 100% 0%, 100% 50%, 50% 50%)'
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* Media and Options */}
          <div className="flex items-center justify-between py-3 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              <button className="text-primary-600 hover:text-primary-700 transition-colors">
                <PhotoIcon className="h-5 w-5" />
              </button>
              <button className="text-primary-600 hover:text-primary-700 transition-colors">
                <FaceSmileIcon className="h-5 w-5" />
              </button>
              <button className="text-primary-600 hover:text-primary-700 transition-colors">
                <MapPinIcon className="h-5 w-5" />
              </button>
              <button className="text-primary-600 hover:text-primary-700 transition-colors">
                <LinkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        // Thread Mode
        <div className="space-y-4">
          {tweets.map((tweet, index) => (
            <div key={index} className="relative">
              <div className="flex items-start space-x-3">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-medium text-sm">{index + 1}</span>
                  </div>
                  {index < tweets.length - 1 && (
                    <div className="w-0.5 h-16 bg-gray-300 mt-2"></div>
                  )}
                </div>
                <div className="flex-1">
                  <textarea
                    value={tweet}
                    onChange={(e) => updateTweetInThread(index, e.target.value)}
                    placeholder={`Tweet ${index + 1}`}
                    className="textarea-field min-h-[80px]"
                    maxLength={maxChars}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-sm ${
                      maxChars - tweet.length < 20 ? 'text-red-500' : 'text-gray-500'
                    }`}>
                      {maxChars - tweet.length} characters remaining
                    </span>
                    {tweets.length > 1 && (
                      <button
                        onClick={() => removeTweetFromThread(index)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          <button
            onClick={addTweetToThread}
            className="w-full border-2 border-dashed border-gray-300 rounded-lg py-4 text-gray-500 hover:border-primary-300 hover:text-primary-600 transition-colors"
          >
            + Add another tweet
          </button>
        </div>
      )}

      {/* Scheduling Section */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center">
          <CalendarIcon className="h-5 w-5 mr-2" />
          Schedule Options
        </h4>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="schedule-date" className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <input
              id="schedule-date"
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="input-field"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div>
            <label htmlFor="schedule-time" className="block text-sm font-medium text-gray-700 mb-2">
              Time
            </label>
            <input
              id="schedule-time"
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {scheduleDate && scheduleTime && (
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-4">
            <div className="flex items-center">
              <CalendarIcon className="h-5 w-5 text-primary-600 mr-2" />
              <span className="text-primary-800 font-medium">
                Scheduled for {new Date(`${scheduleDate}T${scheduleTime}`).toLocaleString()}
              </span>
            </div>
            <p className="text-primary-700 text-sm mt-1">
              Your tweet will be automatically posted at this time
            </p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button className="btn-secondary">
              Save as Draft
            </button>
            <button className="btn-outline">
              Preview
            </button>
          </div>
          
          <button
            onClick={handleTweetSubmit}
            disabled={(!tweetText.trim() && !threadMode) || !scheduleDate || !scheduleTime || isScheduling}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {isScheduling ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Zamanlanıyor...
              </>
            ) : (
              <>
                <CalendarIcon className="h-4 w-4 mr-2" />
                {threadMode ? 'Thread Zamanla' : 'Tweet Zamanla'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TweetComposer;