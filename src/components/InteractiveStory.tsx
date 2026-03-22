import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, BookOpen } from 'lucide-react';
import { InteractiveSegment, StoryChoice } from '../types';

interface InteractiveStoryProps {
  initialSegment: InteractiveSegment;
  onChoice: (choiceId: string, choiceText: string) => Promise<InteractiveSegment | null>;
  onRestart: () => void;
  isLoading: boolean;
  title?: string;
}

interface HistoryItem {
  narrative: string;
  choiceMade?: string;
  imageData?: string;
}

export default function InteractiveStory({
  initialSegment,
  onChoice,
  onRestart,
  isLoading,
  title,
}: InteractiveStoryProps) {
  const [currentSegment, setCurrentSegment] = useState<InteractiveSegment>(initialSegment);
  const [history, setHistory] = useState<HistoryItem[]>([
    { narrative: initialSegment.narrative, imageData: initialSegment.imageData },
  ]);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleChoice = async (choice: StoryChoice) => {
    if (isLoading || currentSegment.isEnding) return;
    setSelectedChoice(choice.id);

    // Update history with the choice made
    setHistory((prev) => [
      ...prev.slice(0, -1),
      { ...prev[prev.length - 1], choiceMade: choice.text },
    ]);

    const next = await onChoice(choice.id, choice.text);
    if (next) {
      setHistory((prev) => [...prev, { narrative: next.narrative, imageData: next.imageData }]);
      setCurrentSegment(next);
    }
    setSelectedChoice(null);
  };

  const choiceColors = [
    { bg: 'from-purple-500/80 to-indigo-600/80', hover: 'from-purple-500 to-indigo-600', border: 'border-purple-400/50', emoji: '🌟' },
    { bg: 'from-pink-500/80 to-rose-600/80', hover: 'from-pink-500 to-rose-600', border: 'border-pink-400/50', emoji: '✨' },
    { bg: 'from-amber-500/80 to-orange-600/80', hover: 'from-amber-500 to-orange-600', border: 'border-amber-400/50', emoji: '💫' },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pb-8">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h2 className="text-2xl md:text-3xl font-black text-white mb-1">
          {title || '나만의 이야기'}
        </h2>
        <div className="flex items-center justify-center gap-3">
          <p className="text-white/70 text-sm">🎮 내가 선택하는 인터랙티브 스토리</p>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="text-white/50 text-xs hover:text-white/80 underline transition-colors"
          >
            {showHistory ? '이야기 접기' : '전체 이야기 보기'}
          </button>
        </div>
      </motion.div>

      {/* Story History (collapsible) */}
      <AnimatePresence>
        {showHistory && history.length > 1 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div className="bg-white/5 rounded-2xl border border-white/10 p-4 max-h-48 overflow-y-auto">
              {history.slice(0, -1).map((item, i) => (
                <div key={i} className="mb-3 last:mb-0">
                  <p className="text-white/60 text-sm leading-relaxed">{item.narrative}</p>
                  {item.choiceMade && (
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-xs">▶</span>
                      <span className="text-purple-300 text-xs font-medium">
                        "{item.choiceMade}"
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Current narrative */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSegment.turnNumber}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', damping: 20 }}
          className="bg-white/15 backdrop-blur-md rounded-3xl border border-white/25 overflow-hidden shadow-xl mb-6"
        >
          {/* Image if available */}
          {currentSegment.imageData && (
            <div className="h-48 md:h-64 overflow-hidden">
              <img
                src={`data:image/png;base64,${currentSegment.imageData}`}
                alt="장면 그림"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-5 md:p-7">
            {/* Turn indicator */}
            <div className="flex items-center gap-2 mb-4">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    i < currentSegment.turnNumber
                      ? 'bg-gradient-to-r from-purple-400 to-pink-400'
                      : 'bg-white/20'
                  }`}
                />
              ))}
            </div>

            {/* Narrative text */}
            <p className="text-white text-base md:text-lg leading-relaxed font-medium">
              {currentSegment.narrative}
            </p>

            {currentSegment.isEnding && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-4 text-center"
              >
                <div className="text-4xl mb-2">🌟</div>
                <p className="text-white/80 font-semibold">이야기가 끝났어요!</p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Choices or Ending buttons */}
      {!currentSegment.isEnding ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-3 mb-6"
        >
          <p className="text-white/70 text-sm text-center mb-3">
            🤔 다음에 어떻게 될까요? 선택해보세요!
          </p>
          {currentSegment.choices.map((choice, i) => {
            const colors = choiceColors[i % choiceColors.length];
            const isSelected = selectedChoice === choice.id;
            return (
              <motion.button
                key={choice.id}
                onClick={() => handleChoice(choice)}
                disabled={isLoading || !!selectedChoice}
                whileHover={{ scale: isLoading ? 1 : 1.02, x: isLoading ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
                className={`choice-btn w-full text-left p-4 md:p-5 rounded-2xl border text-white font-semibold transition-all backdrop-blur-sm ${colors.border} ${
                  isSelected
                    ? `bg-gradient-to-r ${colors.hover} scale-102`
                    : isLoading
                    ? 'opacity-50 cursor-not-allowed bg-white/10'
                    : `bg-gradient-to-r ${colors.bg} hover:bg-gradient-to-r hover:${colors.hover}`
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">
                    {isSelected ? (
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        ✨
                      </motion.span>
                    ) : (
                      colors.emoji
                    )}
                  </span>
                  <div className="flex-1">
                    <span className="text-white/60 text-xs font-normal block mb-0.5">
                      선택 {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-base">{choice.text}</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-3 mb-6"
        >
          <motion.button
            onClick={() => setShowHistory(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-white/20 hover:bg-white/30 text-white rounded-2xl font-semibold transition-all backdrop-blur-sm"
          >
            <BookOpen size={20} />
            전체 이야기 보기
          </motion.button>
          <motion.button
            onClick={onRestart}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white rounded-2xl font-semibold transition-all"
          >
            <RotateCcw size={20} />
            새 이야기 만들기
          </motion.button>
        </motion.div>
      )}

      {/* Loading state */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-center justify-center gap-3 text-white/70 py-3"
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="text-xl"
            >
              ✨
            </motion.span>
            <span className="text-sm">이야기를 이어가는 중...</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
