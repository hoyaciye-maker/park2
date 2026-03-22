import { motion } from 'framer-motion';
import { Key, Home, Sparkles } from 'lucide-react';

interface HeaderProps {
  hasApiKey: boolean;
  onApiKeyClick: () => void;
  onHomeClick: () => void;
  showHome: boolean;
}

export default function Header({ hasApiKey, onApiKeyClick, onHomeClick, showHome }: HeaderProps) {
  return (
    <header className="relative z-10 flex items-center justify-between px-4 py-3 md:px-8 md:py-4">
      {/* Logo */}
      <motion.div
        className="flex items-center gap-2 cursor-pointer"
        onClick={showHome ? onHomeClick : undefined}
        whileHover={showHome ? { scale: 1.05 } : {}}
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="text-2xl md:text-3xl"
        >
          ✨
        </motion.div>
        <div>
          <h1 className="text-lg md:text-xl font-black text-white leading-tight">이야기 요정</h1>
          <p className="text-white/70 text-xs hidden md:block">상상을 현실로</p>
        </div>
      </motion.div>

      {/* Right buttons */}
      <div className="flex items-center gap-2">
        {showHome && (
          <motion.button
            onClick={onHomeClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium transition-colors backdrop-blur-sm"
          >
            <Home size={16} />
            <span className="hidden md:inline">처음으로</span>
          </motion.button>
        )}
        <motion.button
          onClick={onApiKeyClick}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all backdrop-blur-sm ${
            hasApiKey
              ? 'bg-green-400/20 hover:bg-green-400/30 text-green-100 border border-green-400/40'
              : 'bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-100 border border-yellow-400/40 animate-pulse'
          }`}
        >
          {hasApiKey ? <Sparkles size={16} /> : <Key size={16} />}
          <span className="hidden md:inline">{hasApiKey ? 'API 키 변경' : 'API 키 설정'}</span>
          {!hasApiKey && <span className="md:hidden">API 키</span>}
        </motion.button>
      </div>
    </header>
  );
}
