import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import UserNavbar from '../components/UserNavbar'

const Resale = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    } else {
      // If no user data, redirect to login
      navigate('/login')
    }
  }, [navigate])

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  if (!user) {
    return null // Will redirect to login
  }

  const resaleOptions = [
    {
      icon: '📱',
      title: 'Sell Your Smartphone',
      description: 'Get instant price prediction for your smartphone',
      gradient: 'from-executive-primary to-executive-primaryHover',
      link: '/predictions/smartphone',
      stats: { accuracy: '95%', avgPrice: '₹15,000+' }
    },
    {
      icon: '💻',
      title: 'Sell Your Laptop',
      description: 'Know your laptop\'s exact market value',
      gradient: 'from-executive-primary to-executive-accent',
      link: '/predictions/laptop',
      stats: { accuracy: '93%', avgPrice: '₹35,000+' }
    },
    {
      icon: '⌚',
      title: 'Smartwatch (Coming Soon)',
      description: 'Wearable tech price predictions',
      gradient: 'from-executive-800 to-executive-900',
      link: '#',
      stats: { accuracy: 'N/A', avgPrice: 'TBA' },
      comingSoon: true
    },
    {
      icon: '🎧',
      title: 'Audio Devices (Coming Soon)',
      description: 'Headphones, earbuds & speakers',
      gradient: 'from-executive-800 to-executive-900',
      link: '#',
      stats: { accuracy: 'N/A', avgPrice: 'TBA' },
      comingSoon: true
    }
  ]

  const howItWorks = [
    {
      step: '1',
      icon: '📝',
      title: 'Enter Device Details',
      description: 'Provide specifications and condition of your device'
    },
    {
      step: '2',
      icon: '🤖',
      title: 'AI Analysis',
      description: 'Our ML model analyzes market data and predicts value'
    },
    {
      step: '3',
      icon: '💰',
      title: 'Get Instant Price',
      description: 'Receive accurate resale price prediction immediately'
    },
    {
      step: '4',
      icon: '🚀',
      title: 'Sell with Confidence',
      description: 'Use the prediction to negotiate or list your device'
    }
  ]

  return (
    <div className="min-h-screen bg-executive-950 overflow-hidden relative">
      {/* Animated Background Gradient */}
      <div
        className="fixed inset-0 opacity-20 pointer-events-none"
        style={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59, 130, 246, 0.2), transparent 40%)`
        }}
      />

      {/* Floating Particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-executive-primary/40 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              y: [null, Math.random() * window.innerHeight],
              x: [null, Math.random() * window.innerWidth],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          />
        ))}
      </div>

      {/* Navigation Bar */}
      <UserNavbar user={user} />

      {/* Main Content */}
      <main className="relative z-10 px-6 py-16">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="text-6xl mb-6"
            >
              💰
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="text-white">Resale Your</span>
              <br />
              <span className="text-executive-primary">Tech Devices</span>
            </h1>
            <p className="text-xl md:text-2xl text-executive-400 max-w-3xl mx-auto">
              AI-powered price predictions for your gadgets. Get accurate market value instantly!
            </p>
          </motion.div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
          >
            {[
              { label: 'Predictions Made', value: '10,000+', icon: '📊' },
              { label: 'Average Accuracy', value: '94%', icon: '🎯' },
              { label: 'Happy Users', value: '5,000+', icon: '😊' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                className="bg-executive-900/50 border border-white/10 backdrop-blur-md rounded-xl p-6 text-center"
              >
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-bold text-executive-primary mb-1">{stat.value}</div>
                <div className="text-executive-400">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>

          {/* Resale Options Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mb-20"
          >
            <h2 className="text-4xl font-bold text-white text-center mb-12">
              What Would You Like to <span className="text-executive-primary">Sell?</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {resaleOptions.map((option, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                  whileHover={{ scale: option.comingSoon ? 1 : 1.03, y: option.comingSoon ? 0 : -5 }}
                  className={`bg-executive-900/50 border border-white/10 backdrop-blur-md rounded-xl p-8 ${option.comingSoon ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer group'}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-5xl">{option.icon}</div>
                    {option.comingSoon && (
                      <span className="px-3 py-1 bg-white/10 text-executive-400 rounded-full text-xs font-semibold">
                        Coming Soon
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-executive-primary transition-colors">
                    {option.title}
                  </h3>
                  <p className="text-executive-400 mb-6">
                    {option.description}
                  </p>

                  {!option.comingSoon && (
                    <>
                      <div className="flex justify-between mb-6 pb-6 border-b border-white/10">
                        <div>
                          <div className="text-sm text-executive-400 mb-1">Accuracy</div>
                          <div className="text-xl font-bold text-executive-primary">{option.stats.accuracy}</div>
                        </div>
                        <div>
                          <div className="text-sm text-executive-400 mb-1">Avg. Price</div>
                          <div className="text-xl font-bold text-executive-primary">{option.stats.avgPrice}</div>
                        </div>
                      </div>
                      <Link
                        to={option.link}
                        className={`block w-full py-3 bg-gradient-to-r ${option.gradient} text-white rounded-lg font-semibold text-center transition-all duration-300 transform group-hover:scale-105 shadow-lg`}
                      >
                        Get Price Prediction →
                      </Link>
                    </>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* How It Works Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="mb-20"
          >
            <h2 className="text-4xl font-bold text-white text-center mb-12">
              How <span className="text-executive-primary">It Works</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {howItWorks.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.9 + index * 0.1 }}
                  className="relative bg-executive-900/50 border border-white/10 backdrop-blur-md rounded-xl p-6 text-center"
                >
                  {/* Step Number Badge */}
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-gradient-to-r from-executive-primary to-executive-accent rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-executive-primary/20">
                    {item.step}
                  </div>
                  <div className="text-5xl mb-4 mt-2">{item.icon}</div>
                  <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-executive-400 text-sm">{item.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="text-center bg-executive-900 border border-white/10 rounded-xl p-12 shadow-2xl"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Find Your Device Value?
            </h2>
            <p className="text-xl text-executive-400 mb-8 max-w-2xl mx-auto">
              Join thousands of users who trust our AI-powered predictions for accurate device valuations
            </p>
            <div className="flex justify-center gap-6 flex-wrap">
              <Link
                to="/predictions/smartphone"
                className="px-8 py-4 bg-executive-primary hover:bg-executive-primaryHover text-white rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg shadow-executive-primary/20"
              >
                📱 Predict Smartphone Price
              </Link>
              <Link
                to="/predictions/laptop"
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold text-lg border border-white/20 transition-all duration-300 transform hover:scale-105"
              >
                💻 Predict Laptop Price
              </Link>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 mt-20 py-8 bg-executive-900/30">
        <div className="max-w-7xl mx-auto px-6 text-center text-executive-400">
          <p>&copy; 2024 DealGoat. All rights reserved. Powered by AI & ML.</p>
        </div>
      </footer>
    </div>
  )
}

export default Resale

