import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import twitterService from '../services/twitterService';

const TwitterCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('processing'); // processing, success, error
  const [message, setMessage] = useState('Twitter bağlantısı işleniyor...');

  useEffect(() => {
    const handleCallback = async () => {
      console.log('🐦 Twitter callback started');
      console.log('🔍 Search params:', Object.fromEntries(searchParams.entries()));
      
      const oauthToken = searchParams.get('oauth_token');
      const oauthVerifier = searchParams.get('oauth_verifier');
      const denied = searchParams.get('denied');

      console.log('📋 Extracted params:', { oauthToken, oauthVerifier, denied });

      // User denied authorization
      if (denied) {
        console.log('❌ User denied authorization');
        setStatus('error');
        setMessage('Twitter authorization işlemi iptal edildi.');
        setTimeout(() => navigate('/dashboard'), 3000);
        return;
      }

      // Check if we have required parameters
      if (!oauthToken || !oauthVerifier) {
        console.log('❌ Missing required parameters');
        setStatus('error');
        setMessage('Geçersiz callback parametreleri.');
        setTimeout(() => navigate('/dashboard'), 3000);
        return;
      }

      try {
        console.log('📡 Sending callback to backend...');
        // Handle the OAuth callback
        await twitterService.handleCallback(oauthToken, oauthVerifier);
        
        // Clear any cached connection status to force refresh
        twitterService.clearConnectionCache();
        
        console.log('✅ Twitter callback successful!');
        setStatus('success');
        setMessage('Twitter hesabınız başarıyla bağlandı! 🎉');
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => navigate('/dashboard'), 2000);
        
      } catch (error) {
        console.error('❌ Twitter callback error:', error);
        console.error('❌ Error response:', error.response?.data);
        setStatus('error');
        setMessage(
          error.response?.data?.message ||
          error.userMessage || 
          error.message || 
          'Twitter hesabı bağlanırken bir hata oluştu. Lütfen tekrar deneyin.'
        );
        
        // Redirect to dashboard after 5 seconds
        setTimeout(() => navigate('/dashboard'), 5000);
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  const getIcon = () => {
    switch (status) {
      case 'processing':
        return (
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
        );
      case 'success':
        return (
          <div className="flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full">
            <CheckIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
        );
      case 'error':
        return (
          <div className="flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full">
            <XMarkIcon className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
        );
      default:
        return null;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'processing':
        return 'text-blue-600 dark:text-blue-400';
      case 'success':
        return 'text-green-600 dark:text-green-400';
      case 'error':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getBackgroundColor = () => {
    switch (status) {
      case 'processing':
        return 'bg-blue-50 dark:bg-blue-900/10';
      case 'success':
        return 'bg-green-50 dark:bg-green-900/10';
      case 'error':
        return 'bg-red-50 dark:bg-red-900/10';
      default:
        return 'bg-gray-50 dark:bg-gray-900';
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${getBackgroundColor()}`}>
      <div className="max-w-md w-full mx-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center animate-fade-in">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            {getIcon()}
          </div>

          {/* Status Message */}
          <h2 className={`text-2xl font-bold mb-4 ${getStatusColor()}`}>
            {status === 'processing' && 'İşleniyor...'}
            {status === 'success' && 'Başarılı!'}
            {status === 'error' && 'Hata!'}
          </h2>

          {/* Detailed Message */}
          <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
            {message}
          </p>

          {/* Twitter Logo */}
          <div className="flex justify-center mb-6">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">T</span>
            </div>
          </div>

          {/* Loading Bar (only for processing) */}
          {status === 'processing' && (
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary w-full"
            disabled={status === 'processing'}
          >
            {status === 'processing' ? 'Lütfen bekleyin...' : 'Dashboard\'a Dön'}
          </button>

          {/* Instructions */}
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
            {status === 'processing' && 'Bu işlem birkaç saniye sürebilir...'}
            {status === 'success' && 'Artık sınırsız tweet zamanlayabilirsiniz!'}
            {status === 'error' && 'Daha sonra tekrar deneyebilirsiniz.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TwitterCallback;