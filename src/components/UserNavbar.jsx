import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Logo from './Logo'

const UserNavbar = ({ user }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  const isActive = (path) => {
    return location.pathname === path
  }

  const navLinks = [
    { name: 'Home', path: '/user-home', icon: '🏛️' },
    { name: 'Resale', path: '/resale', icon: '💰' },
    { name: 'Marketplace', path: '/marketplace', icon: '🛍️' },
    { name: 'Herd', path: '/community', icon: '🐐' },
    { name: 'GoatMind', path: '/smart-finder', icon: '🧠' },
    { name: 'Messages', path: '/messages', icon: '📜' }
  ]

  return (
    <nav className="relative z-50 px-6 py-4 border-b border-white/10 backdrop-blur-md bg-executive-900/80">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center">
          {/* Logo Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center"
          >
            <Logo size="md" />
          </motion.div>

          {/* Desktop Navigation */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="hidden md:flex items-center gap-2"
          >
            {navLinks.map((link, index) => (
              <Link
                key={link.path}
                to={link.path}
                className={`
                  relative px-6 py-2.5 rounded-lg font-medium tracking-wide transition-all duration-300
                  ${isActive(link.path)
                    ? 'bg-executive-primary/10 text-executive-primary border border-executive-primary/30 shadow-lg shadow-executive-primary/10 font-semibold'
                    : 'text-executive-500 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 + index * 0.1 }}
                  className="flex items-center gap-2"
                >
                  <span className="text-lg">{link.icon}</span>
                  <span className="text-sm">{link.name}</span>
                </motion.div>
              </Link>
            ))}
          </motion.div>

          {/* User Info & Logout Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="hidden md:flex items-center gap-4"
          >
            {/* User Profile Avatar */}
            <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 bg-executive-800 flex-shrink-0 shadow-md">
              {user?.profile_picture ? (
                <img
                  src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://localhost:8000${user.profile_picture}`}
                  alt="My Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-bold text-executive-primary bg-executive-800">
                  {(user?.first_name || user?.email || 'U')[0].toUpperCase()}
                </div>
              )}
            </div>

            {/* User Welcome */}
            <div className="text-executive-400 text-sm">
              Welcome, <span className="text-white font-semibold">{user?.first_name || user?.email}</span>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="px-6 py-2.5 border border-white/10 hover:bg-white/5 hover:text-white text-executive-400 rounded-lg font-medium transition-all duration-300 flex items-center gap-2 text-xs"
            >
              <span>🚪</span>
              <span>Sign Out</span>
            </button>
          </motion.div>

          {/* Mobile Menu Button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="md:hidden text-white text-2xl"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? '✕' : '☰'}
          </motion.button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden mt-4 space-y-3 pb-4 border-t border-white/10 pt-4"
          >
            {/* User Info Mobile */}
            <div className="px-4 py-3 glass-effect rounded-lg flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-executive-800 flex items-center justify-center text-executive-primary font-bold border border-white/10">
                {(user?.first_name || user?.email || 'U')[0].toUpperCase()}
              </div>
              <div className="flex flex-col">
                <p className="text-xs text-executive-500 uppercase tracking-widest">Account</p>
                <p className="text-white font-semibold">{user?.first_name || user?.email}</p>
              </div>
            </div>

            {/* Nav Links Mobile */}
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={`
                  block px-4 py-3 rounded-lg font-medium tracking-wide transition-all duration-300
                  ${isActive(link.path)
                    ? 'bg-executive-primary/10 text-executive-primary border border-executive-primary/30'
                    : 'text-executive-400 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{link.icon}</span>
                  <span className="text-sm">{link.name}</span>
                </div>
              </Link>
            ))}

            {/* Logout Mobile */}
            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 border border-white/10 text-executive-400 hover:bg-white/5 hover:text-white rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 text-xs"
            >
              <span>🚪</span>
              <span>Sign Out</span>
            </button>
          </motion.div>
        )}
      </div>
    </nav>
  )
}

export default UserNavbar

