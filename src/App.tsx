import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Header from './components/Header';
import ApiKeyModal from './components/ApiKeyModal';
import StoryInput from './components/StoryInput';
import PictureBook from './components/PictureBook';
import ImageView from './components/ImageView';
import InteractiveStory from './components/InteractiveStory';
import LoadingAnimation from './components/LoadingAnimation';
import { generateStory, generateImage, generateInteractiveSegment } from './lib/gemini';
import type {
  AppView,
  GenerationMode,
  GenerationState,
  Story,
  GeneratedImage,
  InteractiveSegment,
} from './types';

const API_KEY_STORAGE = 'imagination_gemini_api_key';

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || '');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [currentView, setCurrentView] = useState<AppView>('input');
  const [generation, setGeneration] = useState<GenerationState>({
    isLoading: false,
    loadingMessage: '마법을 부리는 중...',
    error: null,
  });

  const [story, setStory] = useState<Story | null>(null);
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [interactiveSegment, setInteractiveSegment] = useState<InteractiveSegment | null>(null);
  const [interactiveHistory, setInteractiveHistory] = useState<
    Array<{ narrative: string; choiceMade?: string; imageData?: string }>
  >([]);
  const [interactiveTurn, setInteractiveTurn] = useState(1);
  const [interactiveLoading, setInteractiveLoading] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState('');

  useEffect(() => {
    if (!apiKey) setShowApiKeyModal(true);
  }, []);

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem(API_KEY_STORAGE, key);
  };

  const setLoading = (isLoading: boolean, message = '마법을 부리는 중...', progress?: number) => {
    setGeneration({ isLoading, loadingMessage: message, error: null, progress });
  };

  const setError = (error: string) => {
    setGeneration({ isLoading: false, loadingMessage: '', error });
  };

  // ─── 동화책 생성 ──────────────────────────────────────────────────────────
  const handleGeneratePictureBook = useCallback(
    async (prompt: string) => {
      setLoading(true, '동화책 줄거리를 만들고 있어요... 📖');
      try {
        // 1. 스토리 텍스트 생성
        const storyData = await generateStory(apiKey, prompt);

        // 2. 이미지 로딩 상태로 먼저 보여주기
        setStory({
          ...storyData,
          scenes: storyData.scenes.map((s) => ({ ...s, imageLoading: true })),
        });
        setCurrentView('picturebook');
        setLoading(false);

        // 3. 장면별 이미지 순차 생성
        for (let i = 0; i < storyData.scenes.length; i++) {
          const scene = storyData.scenes[i];
          try {
            const imageData = await generateImage(apiKey, scene.imagePrompt, 'picturebook');
            setStory((prev) => {
              if (!prev) return prev;
              const scenes = [...prev.scenes];
              scenes[i] = { ...scenes[i], imageData, imageLoading: false, imageError: false };
              return { ...prev, scenes };
            });
          } catch {
            setStory((prev) => {
              if (!prev) return prev;
              const scenes = [...prev.scenes];
              scenes[i] = { ...scenes[i], imageLoading: false, imageError: true };
              return { ...prev, scenes };
            });
          }
        }
      } catch (err: any) {
        setError(err.message || '알 수 없는 오류가 발생했습니다.');
      }
    },
    [apiKey]
  );

  // ─── 단일 이미지 생성 ─────────────────────────────────────────────────────
  const handleGenerateImage = useCallback(
    async (prompt: string) => {
      setLoading(true, '상상 속 그림을 그리고 있어요... 🎨');
      try {
        const imageData = await generateImage(apiKey, prompt, 'image');
        setGeneratedImage({
          imageData,
          prompt,
          title: prompt.slice(0, 20) + (prompt.length > 20 ? '...' : ''),
        });
        setCurrentView('image');
        setLoading(false);
      } catch (err: any) {
        setError(err.message || '이미지 생성에 실패했습니다.');
      }
    },
    [apiKey]
  );

  // ─── 인터랙티브 스토리 시작 ───────────────────────────────────────────────
  const handleGenerateInteractive = useCallback(
    async (prompt: string) => {
      setLoading(true, '인터랙티브 스토리를 시작하고 있어요... 🎮');
      try {
        const segment = await generateInteractiveSegment(apiKey, prompt, [], null, 1);

        // 첫 장면 이미지 생성 시도
        let imageData: string | undefined;
        if (segment.imagePrompt) {
          try {
            imageData = await generateImage(apiKey, segment.imagePrompt, 'image');
          } catch { /* 이미지는 선택사항 */ }
        }

        const fullSegment: InteractiveSegment = { ...segment, imageData };
        setInteractiveSegment(fullSegment);
        setInteractiveHistory([{ narrative: segment.narrative, imageData }]);
        setInteractiveTurn(2);
        setCurrentPrompt(prompt);
        setCurrentView('interactive');
        setLoading(false);
      } catch (err: any) {
        setError(err.message || '이야기 생성에 실패했습니다.');
      }
    },
    [apiKey]
  );

  // ─── 인터랙티브 선택 처리 ─────────────────────────────────────────────────
  const handleInteractiveChoice = useCallback(
    async (choiceId: string, choiceText: string): Promise<InteractiveSegment | null> => {
      setInteractiveLoading(true);

      const updatedHistory = [
        ...interactiveHistory.slice(0, -1),
        { ...interactiveHistory[interactiveHistory.length - 1], choiceMade: choiceText },
      ];

      try {
        const segment = await generateInteractiveSegment(
          apiKey,
          currentPrompt,
          updatedHistory,
          choiceText,
          interactiveTurn
        );

        let imageData: string | undefined;
        if (segment.imagePrompt && !segment.isEnding) {
          try {
            imageData = await generateImage(apiKey, segment.imagePrompt, 'image');
          } catch { /* 이미지는 선택사항 */ }
        }

        const fullSegment: InteractiveSegment = { ...segment, imageData };
        setInteractiveSegment(fullSegment);
        setInteractiveHistory([...updatedHistory, { narrative: segment.narrative, imageData }]);
        setInteractiveTurn((t) => t + 1);
        return fullSegment;
      } catch (err) {
        console.error('선택 처리 오류:', err);
        return null;
      } finally {
        setInteractiveLoading(false);
      }
    },
    [apiKey, interactiveHistory, interactiveTurn, currentPrompt]
  );

  // ─── 모드별 생성 라우팅 ───────────────────────────────────────────────────
  const handleGenerate = (prompt: string, mode: GenerationMode) => {
    setCurrentPrompt(prompt);
    setGeneration({ isLoading: false, loadingMessage: '', error: null });
    if (mode === 'picturebook') handleGeneratePictureBook(prompt);
    else if (mode === 'image') handleGenerateImage(prompt);
    else handleGenerateInteractive(prompt);
  };

  const handleRestart = () => {
    setCurrentView('input');
    setStory(null);
    setGeneratedImage(null);
    setInteractiveSegment(null);
    setInteractiveHistory([]);
    setInteractiveTurn(1);
    setCurrentPrompt('');
    setGeneration({ isLoading: false, loadingMessage: '', error: null });
  };

  const pageVariants = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -30 },
  };

  return (
    <div
      className="min-h-screen"
      style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 40%, #ec4899 100%)' }}
    >
      {/* 배경 장식 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {['⭐', '✨', '🌟', '💫', '🌈'].map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl opacity-20"
            style={{ left: `${10 + i * 20}%`, top: `${5 + (i % 3) * 30}%` }}
            animate={{ y: [0, -20, 0], rotate: [0, 10, -10, 0], opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.8, ease: 'easeInOut' }}
          >
            {emoji}
          </motion.div>
        ))}
      </div>

      <Header
        hasApiKey={!!apiKey}
        onApiKeyClick={() => setShowApiKeyModal(true)}
        onHomeClick={handleRestart}
        showHome={currentView !== 'input'}
      />

      <main className="relative z-10 pb-12">
        <AnimatePresence mode="wait">
          {generation.isLoading ? (
            <motion.div
              key="loading"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex items-center justify-center min-h-[60vh]"
            >
              <LoadingAnimation
                message={generation.loadingMessage}
                progress={generation.progress}
                subMessage={
                  generation.progress !== undefined
                    ? '페이지 그림을 그리는 중이에요... 잠시만 기다려 주세요!'
                    : undefined
                }
              />
            </motion.div>
          ) : generation.error ? (
            <motion.div
              key="error"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center justify-center min-h-[60vh] px-4"
            >
              <div className="text-6xl mb-4">😢</div>
              <h3 className="text-2xl font-bold text-white mb-2">오류가 발생했어요</h3>
              <div className="bg-white/15 backdrop-blur-md rounded-2xl border border-white/25 p-5 max-w-md text-center mb-6">
                <p className="text-white/90 text-sm">{generation.error}</p>
              </div>
              <div className="flex gap-3">
                <motion.button
                  onClick={() => handleGenerate(currentPrompt, 'picturebook')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl font-semibold transition-all"
                >
                  다시 시도
                </motion.button>
                <motion.button
                  onClick={handleRestart}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold transition-all"
                >
                  처음으로
                </motion.button>
              </div>
            </motion.div>
          ) : currentView === 'input' ? (
            <motion.div
              key="input"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex items-center justify-center pt-6"
            >
              <StoryInput
                onGenerate={handleGenerate}
                isLoading={generation.isLoading}
                hasApiKey={!!apiKey}
                onApiKeyClick={() => setShowApiKeyModal(true)}
              />
            </motion.div>
          ) : currentView === 'picturebook' && story ? (
            <motion.div
              key="picturebook"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="pt-4"
            >
              <PictureBook story={story} onRestart={handleRestart} />
            </motion.div>
          ) : currentView === 'image' && generatedImage ? (
            <motion.div
              key="image"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="pt-4"
            >
              <ImageView image={generatedImage} onRestart={handleRestart} />
            </motion.div>
          ) : currentView === 'interactive' && interactiveSegment ? (
            <motion.div
              key="interactive"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="pt-4"
            >
              <InteractiveStory
                initialSegment={interactiveSegment}
                onChoice={handleInteractiveChoice}
                onRestart={handleRestart}
                isLoading={interactiveLoading}
                title={currentPrompt.slice(0, 30) + (currentPrompt.length > 30 ? '...' : '')}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      <ApiKeyModal
        isOpen={showApiKeyModal}
        currentKey={apiKey}
        onSave={handleSaveApiKey}
        onClose={() => { if (apiKey) setShowApiKeyModal(false); }}
      />
    </div>
  );
}
