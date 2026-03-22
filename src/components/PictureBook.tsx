import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, RotateCcw, BookOpen } from 'lucide-react';
import { Story, Scene } from '../types';

interface PictureBookProps {
  story: Story;
  onRestart: () => void;
}

function ImagePanel({ scene }: { scene: Scene }) {
  if (scene.imageLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="text-4xl mb-3"
        >
          🎨
        </motion.div>
        <p className="text-purple-500 text-sm font-medium">그림 그리는 중...</p>
        <div className="flex gap-1 mt-3">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-purple-400 rounded-full"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (scene.imageError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl p-4">
        <div className="text-5xl mb-3">🖼️</div>
        <p className="text-purple-400 text-sm text-center">그림을 불러오지 못했어요</p>
        <p className="text-purple-300 text-xs text-center mt-1">{scene.imagePrompt}</p>
      </div>
    );
  }

  if (scene.imageData) {
    return (
      <img
        src={`data:image/png;base64,${scene.imageData}`}
        alt={`장면 ${scene.pageNumber}`}
        className="w-full h-full object-cover rounded-xl"
        style={{ minHeight: '200px' }}
      />
    );
  }

  // Placeholder with illustration hints
  const colors = ['from-purple-200 to-pink-200', 'from-blue-200 to-cyan-200', 'from-yellow-200 to-orange-200', 'from-green-200 to-teal-200'];
  const emojis = ['🌟', '🦋', '🌈', '🌸', '🐉', '🧚'];
  const emoji = emojis[(scene.pageNumber - 1) % emojis.length];
  const color = colors[(scene.pageNumber - 1) % colors.length];

  return (
    <div className={`w-full h-full bg-gradient-to-br ${color} rounded-xl flex flex-col items-center justify-center p-4`}>
      <div className="text-6xl mb-2 animate-bounce-soft">{emoji}</div>
      <p className="text-gray-500 text-xs text-center opacity-70">{scene.imagePrompt}</p>
    </div>
  );
}

function PageContent({ scene, isLeft }: { scene: Scene; isLeft: boolean }) {
  const pageColors = [
    'bg-gradient-to-br from-purple-50 to-purple-100',
    'bg-gradient-to-br from-pink-50 to-pink-100',
    'bg-gradient-to-br from-blue-50 to-blue-100',
    'bg-gradient-to-br from-amber-50 to-amber-100',
    'bg-gradient-to-br from-green-50 to-green-100',
    'bg-gradient-to-br from-rose-50 to-rose-100',
  ];
  const bgColor = pageColors[(scene.pageNumber - 1) % pageColors.length];

  return (
    <div className={`w-full h-full ${bgColor} rounded-2xl overflow-hidden shadow-inner flex flex-col`}>
      {isLeft ? (
        // Left page: text
        <div className="flex-1 flex flex-col p-5 md:p-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-purple-200 rounded-full flex items-center justify-center">
              <span className="text-purple-600 text-xs font-bold">{scene.pageNumber}</span>
            </div>
            <div className="flex-1 h-0.5 bg-purple-200 rounded" />
          </div>
          <p className="text-gray-700 text-base md:text-lg leading-relaxed flex-1 font-medium">
            {scene.text}
          </p>
          <div className="mt-auto flex justify-end opacity-30">
            <BookOpen size={16} className="text-purple-400" />
          </div>
        </div>
      ) : (
        // Right page: image
        <div className="flex-1 p-3 md:p-5">
          <div className="w-full h-full rounded-xl overflow-hidden">
            <ImagePanel scene={scene} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function PictureBook({ story, onRestart }: PictureBookProps) {
  const [currentPage, setCurrentPage] = useState(0); // 0 = cover
  const [direction, setDirection] = useState(1);

  const totalPages = story.scenes.length;
  const isCover = currentPage === 0;
  const isLastPage = currentPage === totalPages;
  const currentScene = !isCover && !isLastPage ? story.scenes[currentPage - 1] : null;

  const goNext = () => {
    if (currentPage < totalPages) {
      setDirection(1);
      setCurrentPage((p) => p + 1);
    }
  };

  const goPrev = () => {
    if (currentPage > 0) {
      setDirection(-1);
      setCurrentPage((p) => p - 1);
    }
  };

  const handleDownload = () => {
    // Download all images as a simple text file with story
    const storyText = story.scenes
      .map((s) => `=== 페이지 ${s.pageNumber} ===\n${s.text}`)
      .join('\n\n');
    const blob = new Blob([`${story.title}\n\n${storyText}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${story.title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? '60%' : '-60%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? '-60%' : '60%', opacity: 0 }),
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-8">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h2 className="text-2xl md:text-3xl font-black text-white">{story.title}</h2>
        {story.subtitle && (
          <p className="text-white/70 text-sm mt-1">{story.subtitle}</p>
        )}
      </motion.div>

      {/* Book Container */}
      <div className="relative bg-white/10 backdrop-blur-md rounded-3xl border border-white/25 overflow-hidden shadow-2xl mb-6">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentPage}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="p-4 md:p-6"
          >
            {isCover ? (
              // Cover page
              <div className="flex flex-col items-center justify-center py-8 min-h-[320px]">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-8xl mb-6"
                >
                  📚
                </motion.div>
                <h3 className="text-3xl md:text-4xl font-black text-white text-center mb-3">
                  {story.title}
                </h3>
                {story.subtitle && (
                  <p className="text-white/70 text-center">{story.subtitle}</p>
                )}
                <div className="flex items-center gap-2 mt-6 text-white/60 text-sm">
                  <span>{totalPages}페이지</span>
                  <span>•</span>
                  <span>✨ 이야기 요정이 만든 동화</span>
                </div>
                <motion.p
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-white/60 text-sm mt-6"
                >
                  ▶ 오른쪽 화살표로 읽기 시작!
                </motion.p>
              </div>
            ) : isLastPage ? (
              // End page
              <div className="flex flex-col items-center justify-center py-8 min-h-[320px]">
                <motion.div
                  animate={{ y: [-5, 5, -5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-7xl mb-6"
                >
                  🌟
                </motion.div>
                <h3 className="text-3xl font-black text-white text-center mb-3">끝!</h3>
                <p className="text-white/80 text-center text-lg">
                  이야기를 다 읽었어요!
                  <br />
                  정말 멋진 이야기였죠? ✨
                </p>
                <div className="flex gap-3 mt-8">
                  <motion.button
                    onClick={handleDownload}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-5 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl font-semibold transition-all"
                  >
                    <Download size={18} />
                    저장하기
                  </motion.button>
                  <motion.button
                    onClick={onRestart}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold transition-all"
                  >
                    <RotateCcw size={18} />
                    새 이야기 만들기
                  </motion.button>
                </div>
              </div>
            ) : currentScene ? (
              // Story page - two panels
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[320px] md:min-h-[380px]">
                <PageContent scene={currentScene} isLeft={true} />
                <PageContent scene={currentScene} isLeft={false} />
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between px-2">
        <motion.button
          onClick={goPrev}
          disabled={currentPage === 0}
          whileHover={{ scale: currentPage === 0 ? 1 : 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="flex items-center gap-2 px-5 py-3 bg-white/20 hover:bg-white/30 text-white rounded-2xl font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed backdrop-blur-sm"
        >
          <ChevronLeft size={20} />
          <span className="hidden md:inline">이전 페이지</span>
        </motion.button>

        {/* Page indicator */}
        <div className="flex flex-col items-center">
          <div className="flex gap-1.5 mb-1">
            {Array.from({ length: totalPages + 1 }).map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setDirection(i > currentPage ? 1 : -1);
                  setCurrentPage(i);
                }}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentPage
                    ? 'bg-white w-4'
                    : i < currentPage
                    ? 'bg-white/70'
                    : 'bg-white/30'
                }`}
              />
            ))}
          </div>
          <span className="text-white/60 text-xs">
            {isCover ? '표지' : isLastPage ? '끝' : `${currentPage} / ${totalPages}`}
          </span>
        </div>

        <motion.button
          onClick={goNext}
          disabled={isLastPage}
          whileHover={{ scale: isLastPage ? 1 : 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-500/70 to-pink-500/70 hover:from-purple-500 hover:to-pink-500 text-white rounded-2xl font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed backdrop-blur-sm"
        >
          <span className="hidden md:inline">다음 페이지</span>
          <ChevronRight size={20} />
        </motion.button>
      </div>
    </div>
  );
}
