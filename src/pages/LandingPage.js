import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { 
  ClockIcon, 
  CalendarIcon, 
  ChartBarIcon, 
  ShieldCheckIcon,
  SparklesIcon,
  RocketLaunchIcon,
  CheckIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

const LandingPage = () => {
  const features = [
    {
      icon: ClockIcon,
      title: 'Smart Scheduling',
      description: 'AI-powered optimal posting times to maximize engagement and reach for your content.',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: CalendarIcon,
      title: 'Content Calendar',
      description: 'Visual calendar view to manage all your scheduled posts across multiple platforms.',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: ChartBarIcon,
      title: 'Analytics & Insights',
      description: 'Detailed performance metrics to understand what content works best for your audience.',
      gradient: 'from-green-500 to-emerald-500'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with 99.9% uptime guarantee for your social media automation.',
      gradient: 'from-orange-500 to-red-500'
    }
  ];

  const platforms = [
    {
      name: 'Twitter',
      status: 'Available Now',
      description: 'Schedule tweets, threads, and retweets',
      icon: '🐦',
      available: true
    },
    {
      name: 'Instagram',
      status: 'Coming Soon',
      description: 'Posts, stories, and reels scheduling',
      icon: '📷',
      available: false
    },
    {
      name: 'TikTok',
      status: 'Coming Soon',
      description: 'Video content scheduling and management',
      icon: '🎵',
      available: false
    }
  ];

  const pricingPlans = [
    {
      name: 'Starter',
      price: '$9',
      period: 'per month',
      description: 'Perfect for individuals and small creators',
      features: [
        'Up to 50 scheduled posts per month',
        'Twitter scheduling',
        'Basic analytics',
        'Email support'
      ],
      popular: false
    },
    {
      name: 'Professional',
      price: '$29',
      period: 'per month',
      description: 'Ideal for growing businesses and influencers',
      features: [
        'Up to 200 scheduled posts per month',
        'All platform access (when available)',
        'Advanced analytics',
        'Priority support',
        'Team collaboration (up to 3 users)'
      ],
      popular: true
    },
    {
      name: 'Enterprise',
      price: '$99',
      period: 'per month',
      description: 'For agencies and large organizations',
      features: [
        'Unlimited scheduled posts',
        'All platform access',
        'Custom analytics dashboard',
        '24/7 phone support',
        'Unlimited team members',
        'API access'
      ],
      popular: false
    }
  ];

  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          <div className="text-center">
            <div className="inline-flex items-center rounded-full bg-primary-100 dark:bg-primary-900 px-4 py-2 text-sm font-medium text-primary-700 dark:text-primary-300 mb-8 animate-bounce-subtle">
              <SparklesIcon className="h-4 w-4 mr-2 animate-pulse" />
              Now with Twitter scheduling - Instagram & TikTok coming soon!
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 dark:text-white mb-6 animate-fade-in">
              Schedule Your Social Media
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600 dark:from-primary-400 dark:to-purple-400 animate-float">
                Like a Pro
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto animate-slide-up-delayed">
              Save hours every week with intelligent social media scheduling. Post at optimal times, 
              manage multiple platforms, and grow your audience while you focus on creating amazing content.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up-delayed">
              <Link to="/register" className="btn-primary text-lg px-8 py-3 inline-flex items-center">
                Start Free Trial
                <ArrowRightIcon className="ml-2 h-5 w-5" />
              </Link>
              <Link to="/login" className="btn-outline text-lg px-8 py-3">
                Sign In
              </Link>
            </div>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              No credit card required • 14-day free trial • Cancel anytime
            </p>
          </div>
          
          {/* Hero Image/Demo */}
          <div className="mt-16 relative animate-scale-in">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-8 max-w-4xl mx-auto hover:shadow-3xl transition-all duration-500 hover:scale-105">
              <div className="bg-gradient-to-r from-primary-500 to-purple-600 rounded-lg p-6 text-white animate-pulse-glow">
                <h3 className="text-lg font-semibold mb-2 animate-slide-left">📱 Schedule Your Next Tweet</h3>
                <div className="bg-white/20 rounded-lg p-4 mb-4 animate-slide-right">
                  <p className="text-sm opacity-90">
                    "Just launched our new feature! Excited to share how it's helping our users save 10+ hours per week on social media management 🚀 #productivity #socialmedia"
                  </p>
                </div>
                <div className="flex items-center justify-between text-sm animate-fade-in-delayed">
                  <span>📅 Tomorrow, 9:00 AM</span>
                  <span className="bg-white/20 px-3 py-1 rounded-full animate-bounce-subtle">Scheduled ✓</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Everything you need to dominate social media
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Powerful features designed to save time, increase engagement, and grow your online presence.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card-hover text-center group animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className={`w-12 h-12 bg-gradient-to-r ${feature.gradient} rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-125 group-hover:rotate-3 transition-all duration-300 animate-float`} style={{ animationDelay: `${index * 0.5}s` }}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms Section */}
      <section className="py-24 bg-gray-50 dark:bg-gray-800 transition-colors duration-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              One platform, all your social media
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Manage multiple social platforms from a single, beautiful dashboard
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {platforms.map((platform, index) => (
              <div key={index} className={`card-hover text-center ${platform.available ? 'ring-2 ring-primary-500' : 'opacity-75'}`}>
                <div className="text-4xl mb-4">{platform.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {platform.name}
                </h3>
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mb-3 ${
                  platform.available 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {platform.status}
                </div>
                <p className="text-gray-600 dark:text-gray-300">
                  {platform.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Choose the plan that fits your needs. Upgrade or downgrade at any time.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <div key={index} className={`card-hover relative ${plan.popular ? 'ring-2 ring-primary-500 scale-105' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-primary-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {plan.name}
                  </h3>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                    <span className="text-gray-600 dark:text-gray-300"> {plan.period}</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    {plan.description}
                  </p>
                  
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <CheckIcon className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-gray-600 dark:text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Link 
                    to="/register" 
                    className={`w-full inline-block text-center py-3 px-6 rounded-lg font-medium transition-colors duration-200 ${
                      plan.popular 
                        ? 'bg-primary-600 text-white hover:bg-primary-700' 
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    Get Started
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary-600 to-purple-700 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <RocketLaunchIcon className="h-16 w-16 mx-auto mb-6 animate-bounce-subtle" />
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to supercharge your social media?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join thousands of creators and businesses who save 10+ hours per week with Postly.
          </p>
          <Link 
            to="/register" 
            className="bg-white text-primary-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-lg text-lg inline-flex items-center transition-colors duration-200"
          >
            Start Your Free Trial
            <ArrowRightIcon className="ml-2 h-5 w-5" />
          </Link>
          <p className="text-sm mt-4 opacity-75">
            No credit card required • 14-day free trial
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;