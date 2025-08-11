import React, { useState, useEffect } from 'react';
import { LinkIcon, CheckBadgeIcon, XMarkIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import twitterService from '../services/twitterService';
import { useAuth } from '../contexts/AuthContext';

const TwitterConnection = () => {
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      setLoading(true);
      const status = await twitterService.getConnectionStatus();
      setConnectionStatus(status);
      twitterService.cacheConnectionStatus(status);
    } catch (error) {
      console.error('Connection status check failed:', error);
      setConnectionStatus({ isConnected: false });
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      setActionLoading(true);
      await twitterService.connectWithPopup();
      await checkConnectionStatus(); // Refresh status after connection
    } catch (error) {
      console.error('Twitter connection failed:', error);
      alert(error.message || 'Twitter bağlantısı başarısız. Lütfen tekrar deneyin.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Twitter bağlantısını kesmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      setActionLoading(true);
      await twitterService.disconnect();
      twitterService.clearConnectionCache();
      setConnectionStatus({ isConnected: false });
    } catch (error) {
      console.error('Disconnect failed:', error);
      alert('Bağlantı kesilemedi. Lütfen tekrar deneyin.');
    } finally {
      setActionLoading(false);
    }
  };

  const openConnectInNewTab = async () => {
    try {
      const { authUrl } = await twitterService.getConnectUrl();
      window.open(authUrl, '_blank');
    } catch (error) {
      console.error('Failed to get connect URL:', error);
      alert('Twitter bağlantısı başlatılamadı');
    }
  };

  if (loading) {
    return (
      <div className="card p-6">
        <div className="animate-pulse">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            <div className="flex-1">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const formattedConnection = twitterService.formatConnectionForUI(connectionStatus);
  const benefits = twitterService.getConnectionBenefits(user?.subscriptionPlan);

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Twitter Bağlantısı
        </h3>
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">T</span>
          </div>
        </div>
      </div>

      {/* Connection Status */}
      <div className="flex items-center space-x-4 mb-6">
        <div className={`flex items-center justify-center w-12 h-12 rounded-lg ${
          formattedConnection.isConnected 
            ? 'bg-green-100 dark:bg-green-900/20' 
            : 'bg-gray-100 dark:bg-gray-800'
        }`}>
          {formattedConnection.isConnected ? (
            <CheckBadgeIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
          ) : (
            <LinkIcon className="w-6 h-6 text-gray-400" />
          )}
        </div>
        
        <div className="flex-1">
          <p className={`font-medium ${formattedConnection.statusColor}`}>
            {formattedConnection.displayText}
          </p>
          {formattedConnection.isConnected && (
            <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
              <p>Bağlantı: {formattedConnection.connectedAtFormatted}</p>
              <p>Gönderilen Tweet: {connectionStatus.totalTweetsPosted || 0}</p>
            </div>
          )}
        </div>
        
        <span className="text-2xl">
          {formattedConnection.statusIcon}
        </span>
      </div>

      {/* Benefits */}
      {!formattedConnection.isConnected && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-3">
            Twitter hesabınızı bağlayarak:
          </h4>
          <ul className="space-y-2">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-center text-sm text-blue-800 dark:text-blue-300">
                <CheckBadgeIcon className="w-4 h-4 mr-2 text-blue-600 dark:text-blue-400" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        {formattedConnection.isConnected ? (
          <button
            onClick={handleDisconnect}
            disabled={actionLoading}
            className="w-full px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {actionLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                İşleniyor...
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <XMarkIcon className="w-4 h-4 mr-2" />
                Bağlantıyı Kes
              </div>
            )}
          </button>
        ) : (
          <>
            <button
              onClick={handleConnect}
              disabled={actionLoading}
              className="btn-primary w-full"
            >
              {actionLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Bağlanıyor...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <LinkIcon className="w-4 h-4 mr-2" />
                  Twitter'ı Bağla
                </div>
              )}
            </button>
            
            {/* Alternative option for popup blockers */}
            <button
              onClick={openConnectInNewTab}
              className="w-full px-4 py-2 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
            >
              <div className="flex items-center justify-center">
                <ArrowTopRightOnSquareIcon className="w-4 h-4 mr-2" />
                Yeni Sekmede Bağla
              </div>
            </button>
          </>
        )}
      </div>

      {/* Plan Information */}
      {!formattedConnection.isConnected && user?.subscriptionPlan === 'Free' && (
        <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-sm text-yellow-800 dark:text-yellow-300">
            💡 <strong>Free Plan:</strong> Twitter hesabınızı bağlamadan sadece {user.subscriptionLimits?.monthlyTweets || 500} tweet/ay gönderebilirsiniz.
          </p>
        </div>
      )}

      {/* Success Message */}
      {formattedConnection.isConnected && (
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-sm text-green-800 dark:text-green-300">
            🎉 Harika! Artık kendi Twitter hesabınızın limitlerini kullanarak sınırsız tweet zamanlayabilirsiniz.
          </p>
        </div>
      )}
    </div>
  );
};

export default TwitterConnection;