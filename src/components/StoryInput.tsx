import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Image, Gamepad2, Sparkles, Mic, Send } from 'lucide-react';
import { GenerationMode } from '../types';

interface StoryInputProps {
  onGenerate: (prompt: string, mode: GenerationMode) => void;
  isLoading: boolean;
  hasApiKey: boolean;
  onApiKeyClick: () => void;
}

const MODE_OPTIONS = [
  {
    id: 'picturebook' as GenerationMode,
    icon: BookOpen,
    emoji: '📚',
    label: '동화책',
    description: '그림과 글이 있는 동화책을 만들어요',
    color: 'from-purple-500 to-indigo-600',
    bgLight: 'bg-purple-50',
    border: 'border-purple-300',
    textColor: 'text-purple-700',
  },
  {
    id: 'image' as GenerationMode,
    icon: Image,
    emoji: '🎨',
    label: '이미지',
    description: '상상 속 장면을 그림으로 그려요',
    color: 'from-pink-500 to-rose-600',
    bgLight: 'bg-pink-50',
    border: 'border-pink-300',
    textColor: 'text-pink-700',
  },
  {
    id: 'interactive' as GenerationMode,
    icon: Gamepad2,
    emoji: '🎮',
    label: '인터랙티브 스토리',
    description: '내가 선택하는 나만의 이야기를 만들어요',
    color: 'from-amber-500 to-orange-600',
    bgLight: 'bg-amber-50',
    border: 'border-amber-300',
    textColor: 'text-amber-700',
  },
];

const EXAMPLE_PROMPTS = [
  '구름 위에 사는 토끼가 별을 모으는 이야기',
  '작은 용이 처음으로 불을 뿜게 된 날',
  '바닷속 물고기들이 무지개를 찾아 떠나는 모험',
  '마법의 씨앗을 심어서 거대한 나무집이 생긴 이야기',
  '숲 속에서 길을 잃은 아이가 동물 친구들을 만나는 이야기',
  '하늘을 나는 고양이와 마법사 친구의 여행',
];

export default function StoryInput({ onGenerate, isLoading, hasApiKey, onApiKeyClick }: StoryInputProps) {
  const [prompt, setPrompt] = useState('');
  const [selectedMode, setSelectedMode] = useState<GenerationMode>('picturebook');
  const [isListening, setIsListening] = useState(false);

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('이 브라우저는 음성 입력을 지원하지 않아요. Chrome을 사용해 주세요!');
      return;
    }
    const SpeechRecognition =
      (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'ko-KR';
    recognition.continuous = false;
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setPrompt((prev) => prev + (prev ? ' ' : '') + transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleSubmit = () => {
    if (!hasApiKey) {
      onApiKeyClick();
      return;
    }
    if (!prompt.trim()) return;
    onGenerate(prompt.trim(), selectedMode);
  };

  const charCount = prompt.length;
  const maxChars = 500;

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      {/* Hero Text */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-center mb-8"
      >
        <motion.div
          animate={{ y: [-5, 5, -5] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="text-6xl md:text-7xl mb-4"
        >
          🧚
        </motion.div>
        <h2 className="text-3xl md:text-4xl font-black text-white mb-3">
          어떤 이야기를 상상하고 있나요?
        </h2>
        <p className="text-white/80 text-lg">
          아이의 상상을 입력하면 마법 같은 이야기로 만들어 드려요!
        </p>
      </motion.div>

      {/* Mode Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-3 gap-3 mb-6"
      >
        {MODE_OPTIONS.map((mode) => (
          <motion.button
            key={mode.id}
            onClick={() => setSelectedMode(mode.id)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={`relative p-3 md:p-4 rounded-2xl border-2 text-left transition-all ${
              selectedMode === mode.id
                ? `${mode.bgLight} ${mode.border} shadow-lg`
                : 'bg-white/10 border-white/20 hover:bg-white/20'
            }`}
          >
            <AnimatePresence>
              {selectedMode === mode.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center"
                >
                  <span className="text-white text-xs">✓</span>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="text-2xl mb-1">{mode.emoji}</div>
            <div
              className={`font-bold text-sm ${
                selectedMode === mode.id ? mode.textColor : 'text-white'
              }`}
            >
              {mode.label}
            </div>
            <div
              className={`text-xs mt-0.5 hidden md:block ${
                selectedMode === mode.id ? 'text-gray-500' : 'text-white/60'
              }`}
            >
              {mode.description}
            </div>
          </motion.button>
        ))}
      </motion.div>

      {/* Text Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/15 backdrop-blur-md rounded-3xl border border-white/25 overflow-hidden shadow-xl mb-4"
      >
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value.slice(0, maxChars))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) handleSubmit();
          }}
          placeholder="예: 하늘을 나는 코끼리가 구름 위에서 친구들을 만나는 이야기..."
          className="w-full bg-transparent text-white placeholder-white/50 p-5 text-base resize-none outline-none min-h-[120px]"
          rows={4}
        />
        <div className="flex items-center justify-between px-5 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={handleVoiceInput}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                isListening
                  ? 'bg-red-400/30 text-red-200 animate-pulse'
                  : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
              }`}
            >
              <Mic size={14} />
              <span>{isListening ? '듣는 중...' : '음성 입력'}</span>
            </button>
          </div>
          <span className="text-white/40 text-xs">
            {charCount}/{maxChars}
          </span>
        </div>
      </motion.div>

      {/* Example prompts */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mb-6"
      >
        <p className="text-white/60 text-xs mb-2 text-center">✨ 예시 이야기</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {EXAMPLE_PROMPTS.slice(0, 4).map((example, i) => (
            <motion.button
              key={i}
              onClick={() => setPrompt(example)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/25 text-white/80 hover:text-white rounded-full text-xs border border-white/20 transition-all"
            >
              {example}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Generate Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <motion.button
          onClick={handleSubmit}
          disabled={isLoading || (!prompt.trim() && hasApiKey)}
          whileHover={{ scale: isLoading ? 1 : 1.03 }}
          whileTap={{ scale: isLoading ? 1 : 0.97 }}
          className="w-full py-4 px-8 bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-500 text-white font-black text-xl rounded-2xl shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3"
          style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
        >
          {!hasApiKey ? (
            <>
              <span>🔑</span>
              <span>API 키를 먼저 설정해 주세요</span>
            </>
          ) : isLoading ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                ✨
              </motion.span>
              <span>마법 부리는 중...</span>
            </>
          ) : (
            <>
              <Sparkles size={24} />
              <span>이야기 만들기!</span>
              <Send size={20} />
            </>
          )}
        </motion.button>
        {hasApiKey && prompt.trim() && (
          <p className="text-white/50 text-xs text-center mt-2">Ctrl+Enter로도 시작할 수 있어요</p>
        )}
      </motion.div>
    </div>
  );
}
