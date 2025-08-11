import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import TweetComposer from '../components/TweetComposer';
import ScheduledPosts from '../components/ScheduledPosts';
import DashboardStats from '../components/DashboardStats';
import TwitterConnection from '../components/TwitterConnection';
import { useAuth } from '../contexts/AuthContext';
import {
  HomeIcon,
  CalendarIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  PlusIcon,
  BellIcon,
  UserIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { user, logout } = useAuth();

  // Function to trigger refresh of scheduled posts
  const handleTweetScheduled = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const navigation = [
    { id: 'overview', name: 'Overview', icon: HomeIcon },
    { id: 'compose', name: 'Compose', icon: PlusIcon },
    { id: 'scheduled', name: 'Scheduled', icon: CalendarIcon },
    { id: 'analytics', name: 'Analytics', icon: ChartBarIcon },
    { id: 'settings', name: 'Settings', icon: Cog6ToothIcon },
  ];

  const platformPlaceholders = [
    {
      name: 'Instagram',
      icon: '📷',
      status: 'Coming Soon',
      description: 'Schedule posts, stories, and reels',
      color: 'from-pink-500 to-purple-600'
    },
    {
      name: 'TikTok',
      icon: '🎵',
      status: 'Coming Soon',
      description: 'Schedule video content and manage uploads',
      color: 'from-gray-800 to-gray-900'
    }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Hoş geldin, {user?.firstName || 'User'}! 👋
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Sosyal medya hesaplarınızla neler oluyor, inceleyin.
              </p>
            </div>
            <DashboardStats refreshTrigger={refreshTrigger} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TwitterConnection />
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Hızlı İstatistikler</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Plan:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{user?.subscriptionPlan || 'Free'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Üyelik:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'compose':
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Compose New Post</h1>
              <p className="text-gray-600 dark:text-gray-300">Create and schedule your next social media post.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <TweetComposer onTweetScheduled={handleTweetScheduled} />
              </div>
              <div className="space-y-6">
                {/* Platform Selection */}
                <div className="card">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Select Platform</h3>
                  <div className="space-y-3">
                    <label className="flex items-center p-3 border-2 border-primary-500 bg-primary-50 rounded-lg cursor-pointer">
                      <input
                        type="radio"
                        name="platform"
                        value="twitter"
                        checked
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                      />
                      <span className="ml-3 text-xl">🐦</span>
                      <div className="ml-3">
                                                    <div className="font-medium text-gray-900 dark:text-white">Twitter</div>
                            <div className="text-sm text-gray-600 dark:text-gray-300">Available now</div>
                      </div>
                    </label>
                    
                    {platformPlaceholders.map((platform, index) => (
                      <div key={index} className="p-3 border-2 border-gray-200 rounded-lg opacity-60 relative">
                        <div className="flex items-center">
                          <span className="text-xl">{platform.icon}</span>
                          <div className="ml-3">
                            <div className="font-medium text-gray-900 dark:text-white">{platform.name}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-300">{platform.description}</div>
                          </div>
                        </div>
                        <span className="absolute top-2 right-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full font-medium">
                          {platform.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Suggestions */}
                <div className="card">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 AI Suggestions</h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-primary-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        "Post between 2-4 PM for maximum engagement based on your audience activity."
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        "Adding an emoji can increase engagement by up to 25%! 🚀"
                      </p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        "Try asking a question to boost replies and conversations."
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'scheduled':
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Zamanlanmış Tweetler</h1>
                <p className="text-gray-600 dark:text-gray-300">Yaklaşan sosyal medya gönderilerinizi yönetin ve takip edin.</p>
              </div>
              <button
                onClick={() => setActiveTab('compose')}
                className="btn-primary flex items-center"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Yeni Tweet
              </button>
            </div>
            <ScheduledPosts refreshTrigger={refreshTrigger} />
          </div>
        );
      case 'analytics':
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Analytics</h1>
              <p className="text-gray-600">Track your performance and grow your audience.</p>
            </div>
            
            {/* Analytics Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="card text-center py-12">
                <ChartBarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Detailed Analytics</h3>
                <p className="text-gray-600 mb-6">
                  Get insights into your post performance, audience growth, and engagement metrics.
                </p>
                <button className="btn-primary">
                  Coming Soon
                </button>
              </div>
              
              <div className="card text-center py-12">
                <div className="text-4xl mb-4">📊</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Advanced Reports</h3>
                <p className="text-gray-600 mb-6">
                  Generate custom reports and export your data for deeper analysis.
                </p>
                <button className="btn-primary">
                  Coming Soon
                </button>
              </div>
            </div>

            {/* Platform-specific coming soon */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {platformPlaceholders.map((platform, index) => (
                <div key={index} className={`card bg-gradient-to-br ${platform.color} text-white relative overflow-hidden`}>
                  <div className="relative z-10">
                    <div className="flex items-center mb-4">
                      <span className="text-3xl mr-3">{platform.icon}</span>
                      <div>
                        <h3 className="text-xl font-bold">{platform.name} Analytics</h3>
                        <p className="text-white/80">{platform.description}</p>
                      </div>
                    </div>
                    <div className="bg-white/20 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-2xl font-bold">--</div>
                          <div className="text-sm text-white/80">Followers</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold">--</div>
                          <div className="text-sm text-white/80">Engagement</div>
                        </div>
                      </div>
                    </div>
                    <button className="w-full bg-white/20 hover:bg-white/30 text-white py-2 px-4 rounded-lg transition-colors">
                      {platform.status}
                    </button>
                  </div>
                  <div className="absolute -bottom-4 -right-4 text-6xl opacity-20">
                    {platform.icon}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Ayarlar</h1>
              <p className="text-gray-600 dark:text-gray-300">Hesabınızı, tercihlerinizi ve bağlı sosyal medya hesaplarınızı yönetin.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                {/* Account Settings */}
                <div className="card p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Hesap Bilgileri</h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Ad
                        </label>
                        <input
                          type="text"
                          defaultValue={user?.firstName || ''}
                          className="input-field"
                          disabled
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Soyad
                        </label>
                        <input
                          type="text"
                          defaultValue={user?.lastName || ''}
                          className="input-field"
                          disabled
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        E-posta
                      </label>
                      <input
                        type="email"
                        defaultValue={user?.email || ''}
                        className="input-field"
                        disabled
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Abonelik Planı
                      </label>
                      <input
                        type="text"
                        defaultValue={user?.subscriptionPlan || 'Free'}
                        className="input-field"
                        disabled
                      />
                    </div>
                  </div>
                </div>

                {/* Twitter Connection */}
                <TwitterConnection />
              </div>

              <div className="space-y-6">
                {/* Subscription Info */}
                <div className="card p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Abonelik Bilgileri</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Mevcut Plan:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{user?.subscriptionPlan || 'Free'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Üyelik Tarihi:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('tr-TR') : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="card p-6 border-red-200 dark:border-red-800">
                  <h3 className="text-lg font-semibold text-red-900 dark:text-red-400 mb-6">Tehlikeli Bölge</h3>
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Bu işlemler geri alınamaz. Lütfen dikkatli olun.
                    </p>
                    <button
                      onClick={logout}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors duration-200"
                    >
                      Çıkış Yap
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Header isLoggedIn={true} />
      
      <div className="flex">
        {/* Sidebar */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:pt-16">
          <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-colors duration-200">
            <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
              <nav className="mt-5 flex-1 px-2 space-y-1">
                {navigation.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-all duration-300 hover:scale-105 ${
                      activeTab === item.id
                        ? 'bg-primary-100 dark:bg-primary-900 text-primary-900 dark:text-primary-100 scale-105 shadow-md'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <item.icon
                      className={`mr-3 flex-shrink-0 h-6 w-6 ${
                        activeTab === item.id ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'
                      }`}
                    />
                    {item.name}
                  </button>
                ))}
              </nav>
            </div>
            
            {/* User Profile in Sidebar */}
            <div className="flex-shrink-0 flex border-t border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                  <UserIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {user?.subscriptionPlan || 'Free'} Plan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:pl-64 flex flex-col flex-1">
          <main className="flex-1">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {renderContent()}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-2 transition-colors duration-200">
        <div className="flex justify-around">
          {navigation.slice(0, 4).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
                activeTab === item.id
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              <item.icon className="h-6 w-6 mb-1" />
              <span className="text-xs">{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;