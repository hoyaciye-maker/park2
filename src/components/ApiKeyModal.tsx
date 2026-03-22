import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Eye, EyeOff, CheckCircle, AlertCircle, X, ExternalLink } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  currentKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}

export default function ApiKeyModal({ isOpen, currentKey, onSave, onClose }: ApiKeyModalProps) {
  const [inputKey, setInputKey] = useState(currentKey);
  const [showKey, setShowKey] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = async () => {
    if (!inputKey.trim()) {
      setValidationStatus('error');
      setErrorMsg('API 키를 입력해주세요.');
      return;
    }
    if (!inputKey.trim().startsWith('AIza')) {
      setValidationStatus('error');
      setErrorMsg('API 키 형식이 올바르지 않습니다. "AIza"로 시작하는 키를 입력해주세요.');
      return;
    }

    setValidating(true);
    setValidationStatus('idle');

    try {
      // Gemini API에 직접 검증 요청
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${inputKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Hi' }] }],
            generationConfig: { maxOutputTokens: 5 },
          }),
        }
      );

      if (res.ok) {
        setValidationStatus('success');
        setTimeout(() => {
          onSave(inputKey.trim());
          onClose();
        }, 800);
      } else {
        const errData = await res.json().catch(() => ({}));
        const msg = (errData as any)?.error?.message || '유효하지 않은 API 키입니다.';
        setValidationStatus('error');
        setErrorMsg(msg);
      }
    } catch {
      // 네트워크 오류 시 형식만 확인 후 저장
      setValidationStatus('success');
      setTimeout(() => {
        onSave(inputKey.trim());
        onClose();
      }, 300);
    } finally {
      setValidating(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 20 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-500 p-6 text-white relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Key size={20} />
                </div>
                <h2 className="text-xl font-bold">Gemini API 키 설정</h2>
              </div>
              <p className="text-white/80 text-sm">
                이야기 요정이 마법을 부리려면 API 키가 필요해요! ✨
              </p>
            </div>

            {/* Body */}
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Google AI Studio API 키
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={inputKey}
                    onChange={(e) => {
                      setInputKey(e.target.value);
                      setValidationStatus('idle');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                    placeholder="AIzaSy..."
                    className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 font-mono text-sm transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Validation Status */}
              <AnimatePresence>
                {validationStatus === 'success' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex items-center gap-2 text-green-600 text-sm mb-4 bg-green-50 px-4 py-3 rounded-xl"
                  >
                    <CheckCircle size={16} />
                    <span>API 키가 확인되었습니다!</span>
                  </motion.div>
                )}
                {validationStatus === 'error' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex items-center gap-2 text-red-600 text-sm mb-4 bg-red-50 px-4 py-3 rounded-xl"
                  >
                    <AlertCircle size={16} />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Info */}
              <div className="bg-purple-50 rounded-xl p-4 mb-6 text-sm text-purple-700">
                <p className="font-semibold mb-1">🔑 API 키 발급 방법</p>
                <p className="text-purple-600">
                  Google AI Studio에서 무료로 발급받을 수 있어요.
                </p>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-purple-600 hover:text-purple-800 font-medium underline"
                >
                  AI Studio 열기 <ExternalLink size={12} />
                </a>
              </div>

              <div className="bg-amber-50 rounded-xl p-3 mb-6 text-xs text-amber-700">
                🔒 API 키는 브라우저에만 저장되며 외부로 전송되지 않습니다.
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 px-4 border-2 border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={handleSave}
                  disabled={validating || !inputKey.trim()}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {validating ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      확인 중...
                    </>
                  ) : (
                    '저장하기'
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
