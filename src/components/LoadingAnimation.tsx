import { motion } from 'framer-motion';

interface LoadingAnimationProps {
  message?: string;
  progress?: number;
  subMessage?: string;
}

const MAGIC_PARTICLES = ['✨', '⭐', '🌟', '💫', '🌈', '🦋', '🌸', '🎨'];

export default function LoadingAnimation({ message, progress, subMessage }: LoadingAnimationProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4"
    >
      {/* Magic circle animation */}
      <div className="relative w-32 h-32 mb-8">
        {/* Outer rotating ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-4 border-transparent"
          style={{
            borderTopColor: '#8b5cf6',
            borderRightColor: '#f472b6',
          }}
        />
        {/* Inner rotating ring (opposite) */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-2 rounded-full border-4 border-transparent"
          style={{
            borderTopColor: '#fbbf24',
            borderLeftColor: '#34d399',
          }}
        />
        {/* Center pulsing star */}
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 flex items-center justify-center text-4xl"
        >
          ✨
        </motion.div>

        {/* Floating particles */}
        {MAGIC_PARTICLES.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute text-lg"
            style={{
              top: '50%',
              left: '50%',
            }}
            animate={{
              x: Math.cos((i / MAGIC_PARTICLES.length) * Math.PI * 2) * 60,
              y: Math.sin((i / MAGIC_PARTICLES.length) * Math.PI * 2) * 60,
              opacity: [0, 1, 0],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: (i / MAGIC_PARTICLES.length) * 2.5,
              ease: 'easeInOut',
            }}
          >
            {particle}
          </motion.div>
        ))}
      </div>

      {/* Message */}
      <motion.p
        animate={{ opacity: [1, 0.6, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-white text-xl font-bold mb-2 text-center"
      >
        {message || '마법을 부리는 중...'}
      </motion.p>

      {subMessage && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-white/70 text-sm text-center mb-4"
        >
          {subMessage}
        </motion.p>
      )}

      {/* Progress bar */}
      {progress !== undefined && (
        <div className="w-full max-w-xs mt-4">
          <div className="flex justify-between text-white/70 text-xs mb-1">
            <span>진행 중...</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}

      {/* Loading dots */}
      <div className="flex gap-2 mt-6">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2.5 h-2.5 bg-white/60 rounded-full"
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
