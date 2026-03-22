import { motion } from 'framer-motion';
import { Download, RotateCcw, ZoomIn } from 'lucide-react';
import { useState } from 'react';
import { GeneratedImage } from '../types';

interface ImageViewProps {
  image: GeneratedImage;
  onRestart: () => void;
}

export default function ImageView({ image, onRestart }: ImageViewProps) {
  const [isZoomed, setIsZoomed] = useState(false);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${image.imageData}`;
    link.download = `${image.title || '이야기요정-그림'}.png`;
    link.click();
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h2 className="text-2xl md:text-3xl font-black text-white mb-2">
          {image.title || '상상 속 그림'}
        </h2>
        <p className="text-white/70 text-sm">✨ 이야기 요정이 그린 그림이에요</p>
      </motion.div>

      {/* Image */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, type: 'spring' }}
        className="relative bg-white/10 backdrop-blur-md rounded-3xl border border-white/25 overflow-hidden shadow-2xl mb-6 cursor-pointer"
        onClick={() => setIsZoomed(true)}
      >
        <img
          src={`data:image/png;base64,${image.imageData}`}
          alt={image.title || '생성된 이미지'}
          className="w-full h-auto rounded-3xl"
        />
        <div className="absolute top-4 right-4 bg-black/40 text-white rounded-lg p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <ZoomIn size={16} />
        </div>
        <div className="absolute bottom-4 right-4 bg-black/30 text-white/60 text-xs px-2 py-1 rounded-lg">
          클릭하면 크게 볼 수 있어요
        </div>
      </motion.div>

      {/* Prompt text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-4 mb-6"
      >
        <p className="text-white/60 text-xs mb-1">🎨 그림 설명</p>
        <p className="text-white/90 text-sm">{image.prompt}</p>
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex gap-3"
      >
        <motion.button
          onClick={handleDownload}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex-1 flex items-center justify-center gap-2 py-4 bg-white/20 hover:bg-white/30 text-white rounded-2xl font-semibold transition-all backdrop-blur-sm"
        >
          <Download size={20} />
          그림 저장하기
        </motion.button>
        <motion.button
          onClick={onRestart}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex-1 flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white rounded-2xl font-semibold transition-all"
        >
          <RotateCcw size={20} />
          새 그림 만들기
        </motion.button>
      </motion.div>

      {/* Zoom modal */}
      {isZoomed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setIsZoomed(false)}
        >
          <motion.img
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            src={`data:image/png;base64,${image.imageData}`}
            alt={image.title || '생성된 이미지'}
            className="max-w-full max-h-full rounded-2xl shadow-2xl"
          />
          <p className="absolute bottom-6 text-white/60 text-sm">클릭하면 닫혀요</p>
        </motion.div>
      )}
    </div>
  );
}
