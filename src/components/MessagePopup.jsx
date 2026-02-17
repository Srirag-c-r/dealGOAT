import { motion, AnimatePresence } from 'framer-motion'
import { useEffect } from 'react'

const MessagePopup = ({ type, message, onClose, duration = 5000 }) => {
  useEffect(() => {
    if (type === 'success' || type === 'error' || type === 'warning' || type === 'info') {
      const timer = setTimeout(() => {
        onClose()
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [type, duration, onClose])

  if (!message) return null

  const config = {
    success: {
      bg: 'bg-executive-primary',
      text: 'text-white',
      icon: '✓',
      border: 'border-executive-primary'
    },
    error: {
      bg: 'bg-red-600',
      text: 'text-white',
      icon: '✕',
      border: 'border-red-600'
    },
    warning: {
      bg: 'bg-amber-600',
      text: 'text-white',
      icon: '⚠',
      border: 'border-amber-600'
    },
    info: {
      bg: 'bg-executive-800',
      text: 'text-white',
      icon: 'ℹ',
      border: 'border-white/10'
    }
  }

  const style = config[type] || config.info

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.9 }}
        className="fixed top-4 right-4 z-50 max-w-md w-full"
      >
        <div className={`${style.bg} border ${style.border} rounded-lg p-4 shadow-2xl flex items-start gap-3 shadow-black/50`}>
          <div className={`text-2xl font-bold ${style.text} flex-shrink-0`}>{style.icon}</div>
          <div className="flex-1">
            <p className={`${style.text} font-semibold font-heading`}>{message}</p>
          </div>
          <button
            onClick={onClose}
            className={`${style.text} hover:opacity-70 transition-opacity flex-shrink-0`}
          >
            ✕
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export default MessagePopup

