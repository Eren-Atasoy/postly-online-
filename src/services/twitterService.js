import httpClient from '../utils/httpClient';

const twitterService = {
  async getConnectUrl() {
    try {
      const response = await httpClient.get('/twitter/connect');
      return response.data;
    } catch (error) {
      console.error('Error getting Twitter connect URL:', error);
      throw error;
    }
  },

  async handleCallback(oauthToken, oauthVerifier) {
    try {
      console.log('🔍 Callback parameters:', { oauthToken, oauthVerifier });
      console.log('🔑 Auth token:', localStorage.getItem('token'));

      const response = await httpClient.post('/twitter/callback', {
        oauthToken,
        oauthVerifier
      });

      console.log('✅ Callback response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Callback error:', error);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Error data:', error.response?.data);
      throw error;
    }
  },

  async getConnectionStatus() {
    try {
      const response = await httpClient.get('/twitter/status');
      return response.data;
    } catch (error) {
      console.error('Error getting Twitter connection status:', error);
      throw error;
    }
  },

  async disconnect() {
    try {
      await httpClient.delete('/twitter/disconnect');
    } catch (error) {
      console.error('Error disconnecting Twitter:', error);
      throw error;
    }
  },

  // Connect with popup functionality
  async connectWithPopup() {
    try {
      const { authUrl } = await this.getConnectUrl();
      
      return new Promise((resolve, reject) => {
        const popup = window.open(
          authUrl,
          'twitter_auth',
          'width=600,height=600,scrollbars=yes,resizable=yes'
        );

        if (!popup) {
          reject(new Error('Popup engellenmiş olabilir. Lütfen popup engelleyiciyi devre dışı bırakın.'));
          return;
        }

        // Check for popup close or completion
        const checkClosed = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkClosed);
            // Wait a bit for callback to process, then resolve
            setTimeout(() => resolve(), 2000);
          }
        }, 1000);

        // Timeout after 5 minutes
        setTimeout(() => {
          clearInterval(checkClosed);
          if (!popup.closed) {
            popup.close();
          }
          reject(new Error('Bağlantı zaman aşımına uğradı'));
        }, 300000);
      });
    } catch (error) {
      console.error('Connect with popup failed:', error);
      throw error;
    }
  },

  // Format connection data for UI display
  formatConnectionForUI(connectionStatus) {
    if (!connectionStatus) {
      return {
        isConnected: false,
        displayText: 'Bağlantı durumu kontrol ediliyor...',
        statusColor: 'text-gray-500 dark:text-gray-400',
        statusIcon: '⏳',
        connectedAtFormatted: null
      };
    }

    if (connectionStatus.connected || connectionStatus.isConnected) {
      const connectedAt = connectionStatus.connectedAt 
        ? new Date(connectionStatus.connectedAt).toLocaleDateString('tr-TR')
        : 'Bilinmiyor';

      return {
        isConnected: true,
        displayText: `@${connectionStatus.username || connectionStatus.twitterUsername}`,
        statusColor: 'text-green-600 dark:text-green-400',
        statusIcon: '✅',
        connectedAtFormatted: connectedAt
      };
    }

    return {
      isConnected: false,
      displayText: 'Twitter hesabınız bağlı değil',
      statusColor: 'text-gray-600 dark:text-gray-400',
      statusIcon: '❌',
      connectedAtFormatted: null
    };
  },

  // Get connection benefits based on subscription plan
  getConnectionBenefits(subscriptionPlan = 'Free') {
    const benefits = [
      'Kendi hesabınızdan tweet paylaşımı',
      'Sınırsız tweet gönderimi',
      'Kendi hesabınızın limitlerini kullanma',
      'Daha yüksek API limitleri'
    ];

    if (subscriptionPlan === 'Free') {
      benefits.push('500 tweet/ay limitinden kurtulma');
    }

    return benefits;
  },

  // Cache connection status
  cacheConnectionStatus(status) {
    try {
      localStorage.setItem('twitter_connection_cache', JSON.stringify({
        ...status,
        cachedAt: Date.now()
      }));
    } catch (error) {
      console.error('Failed to cache connection status:', error);
    }
  },

  // Get cached connection status
  getCachedConnectionStatus() {
    try {
      const cached = localStorage.getItem('twitter_connection_cache');
      if (!cached) return null;

      const parsedCache = JSON.parse(cached);
      const isExpired = Date.now() - parsedCache.cachedAt > 5 * 60 * 1000; // 5 minutes

      return isExpired ? null : parsedCache;
    } catch (error) {
      console.error('Failed to get cached connection status:', error);
      return null;
    }
  },

  // Clear connection cache
  clearConnectionCache() {
    try {
      localStorage.removeItem('twitter_connection_cache');
    } catch (error) {
      console.error('Failed to clear connection cache:', error);
    }
  }
};

export default twitterService;