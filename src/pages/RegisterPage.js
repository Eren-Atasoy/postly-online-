import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon, UserPlusIcon, CheckIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('Free');
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Şifreler eşleşmiyor');
      setIsLoading(false);
      return;
    }
    
    try {
      console.log('Register data:', {
        ...formData,
        subscriptionPlan: selectedPlan
      });
      
      await register({
        ...formData,
        subscriptionPlan: selectedPlan
      });
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      console.error('Error response:', error.response?.data);
      setError(error.userMessage || error.message || error.response?.data?.message || 'Kayıt işlemi başarısız. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const plans = [
    {
      id: 'Free',
      name: 'Free Plan',
      price: '₺0/ay',
      features: ['500 tweet/ay', 'App hesabı kullanımı', 'Temel zamanlama'],
      popular: false
    },
    {
      id: 'Basic',
      name: 'Basic Plan',
      price: '₺200/ay',
      features: ['50,000 tweet/ay', 'Twitter hesabı bağlantısı', 'Sınırsız zamanlama'],
      popular: true
    },
    {
      id: 'Pro',
      name: 'Pro Plan',
      price: '₺5,000/ay',
      features: ['300,000 tweet/ay', 'Öncelikli destek', 'Gelişmiş analitikler', 'Tam API erişimi']
    }
  ];

  const passwordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const getPasswordStrengthText = () => {
    const strength = passwordStrength(formData.password);
    if (strength === 0) return { text: '', color: '' };
    if (strength <= 2) return { text: 'Weak', color: 'text-red-500' };
    if (strength <= 3) return { text: 'Fair', color: 'text-yellow-500' };
    if (strength <= 4) return { text: 'Good', color: 'text-blue-500' };
    return { text: 'Strong', color: 'text-green-500' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-200">
      <div className="flex flex-col lg:flex-row">
        {/* Header for mobile */}
        <div className="lg:hidden text-center py-8 px-4">
          <Link to="/" className="inline-flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">P</span>
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">Postly</span>
          </Link>
        </div>

        {/* Left Side - Form */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-md w-full space-y-8">
            {/* Header for desktop */}
            <div className="text-center hidden lg:block">
              <Link to="/" className="inline-flex items-center space-x-2 mb-8">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">P</span>
                </div>
                <span className="text-2xl font-bold text-gray-900 dark:text-white">Postly</span>
              </Link>
              
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Start your free trial
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Create your account and start scheduling in minutes
              </p>
            </div>

            {/* Mobile header */}
            <div className="text-center lg:hidden">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Start your free trial
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Create your account and start scheduling in minutes
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm animate-fade-in">
                {error}
              </div>
            )}

            {/* Plan Selection */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Choose your plan</h3>
              <div className="grid grid-cols-1 gap-3">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`relative rounded-lg border p-4 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                      selectedPlan === plan.id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 ring-2 ring-primary-500 scale-105 shadow-lg'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800'
                    }`}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    {plan.popular && (
                      <span className="absolute -top-2 left-4 bg-primary-500 text-white px-2 py-1 text-xs font-medium rounded animate-bounce-subtle">
                        Most Popular
                      </span>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <input
                          type="radio"
                          name="plan"
                          value={plan.id}
                          checked={selectedPlan === plan.id}
                          onChange={() => setSelectedPlan(plan.id)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                        />
                        <div className="ml-3">
                          <div className="flex items-center">
                            <span className="font-medium text-gray-900 dark:text-white">{plan.name}</span>
                            <span className="ml-2 text-lg font-bold text-primary-600 dark:text-primary-400">{plan.price}</span>
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {plan.features.join(' • ')}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                14-day free trial • No credit card required • Cancel anytime
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    First name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Last name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className="input-field pr-10"
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    )}
                  </button>
                </div>
                {formData.password && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-300">Password strength:</span>
                      <span className={getPasswordStrengthText().color}>
                        {getPasswordStrengthText().text}
                      </span>
                    </div>
                    <div className="mt-1 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-200 ${
                          passwordStrength(formData.password) <= 2
                            ? 'bg-red-500'
                            : passwordStrength(formData.password) <= 3
                            ? 'bg-yellow-500'
                            : passwordStrength(formData.password) <= 4
                            ? 'bg-blue-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${(passwordStrength(formData.password) / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`input-field pr-10 ${
                      formData.confirmPassword && formData.password !== formData.confirmPassword
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                        : ''
                    }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showConfirmPassword ? (
                      <EyeSlashIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    )}
                  </button>
                </div>
                {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">Passwords do not match</p>
                )}
              </div>

              <div className="flex items-start">
                <input
                  id="agree-terms"
                  name="agree-terms"
                  type="checkbox"
                  required
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mt-1"
                />
                <label htmlFor="agree-terms" className="ml-2 block text-sm text-gray-600 dark:text-gray-300">
                  Kabul ediyorum{' '}
                  <button 
                    type="button"
                    onClick={() => window.open('/terms', '_blank')}
                    className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 font-medium underline"
                  >
                    Kullanım Şartları
                  </button>{' '}
                  ve{' '}
                  <button 
                    type="button"
                    onClick={() => window.open('/privacy', '_blank')}
                    className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 font-medium underline"
                  >
                    Gizlilik Politikası
                  </button>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading || formData.password !== formData.confirmPassword}
                className="w-full btn-primary py-3 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating account...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <UserPlusIcon className="h-5 w-5 mr-2" />
                    Start free trial
                  </div>
                )}
              </button>
            </form>

            {/* Sign in link */}
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-300">
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Benefits */}
        <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary-600 to-purple-700 text-white items-center justify-center p-12">
          <div className="max-w-md">
            <div className="mb-8">
              <h3 className="text-3xl font-bold mb-6">
                Join 10,000+ creators saving time daily
              </h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                      <CheckIcon className="h-4 w-4" />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold">14-day free trial</h4>
                    <p className="text-sm opacity-90">No credit card required to start</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                      <CheckIcon className="h-4 w-4" />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold">Cancel anytime</h4>
                    <p className="text-sm opacity-90">No long-term commitments</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                      <CheckIcon className="h-4 w-4" />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold">24/7 support</h4>
                    <p className="text-sm opacity-90">We're here when you need help</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 bg-white/20 rounded-full border-2 border-white"></div>
                  <div className="w-8 h-8 bg-white/20 rounded-full border-2 border-white"></div>
                  <div className="w-8 h-8 bg-white/20 rounded-full border-2 border-white"></div>
                </div>
                <span className="ml-3 text-sm font-medium">+10,000 users</span>
              </div>
              <p className="text-sm opacity-90">
                "The best social media tool I've ever used. It's saved me countless hours and helped me grow my following by 300%!"
              </p>
              <div className="mt-3">
                <p className="font-medium">Lisa Chen</p>
                <p className="text-xs opacity-75">Digital Marketing Manager</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;