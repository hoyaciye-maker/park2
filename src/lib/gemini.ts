import type { Story, InteractiveSegment } from '../types';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

// 텍스트 생성 모델
const TEXT_MODEL = 'gemini-2.0-flash';

// 이미지 생성 모델 (사용자 지정: gemini-2.0-flash-preview-image-generation)
const IMAGE_MODEL = 'gemini-2.0-flash-preview-image-generation';

async function callGeminiText(apiKey: string, prompt: string, jsonMode = true): Promise<string> {
  const res = await fetch(`${BASE_URL}/${TEXT_MODEL}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 2048,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
      },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = (err as any)?.error?.message || res.statusText;
    throw new Error(`Gemini API 오류: ${msg}`);
  }

  const data = await res.json();
  const text: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  if (!text) throw new Error('응답이 비어 있습니다.');
  return text;
}

function parseJson<T>(raw: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]) as T;
    throw new Error('JSON 파싱 실패');
  }
}

// ─── 동화책 스토리 생성 ────────────────────────────────────────────────────────
export async function generateStory(apiKey: string, userPrompt: string): Promise<Story> {
  const prompt = `당신은 아이들을 위한 창의적인 동화 작가입니다.
사용자가 입력한 상상이나 이야기 아이디어를 바탕으로 아름다운 동화책을 만들어주세요.

다음 JSON 형식으로 정확하게 응답하세요 (다른 텍스트 없이 JSON만):
{
  "title": "동화 제목 (10자 이내)",
  "subtitle": "부제목 (20자 이내)",
  "scenes": [
    {
      "pageNumber": 1,
      "text": "이 장면의 이야기 텍스트 (2-3문장, 아이들이 이해할 수 있는 쉬운 말)",
      "imagePrompt": "Scene description in English: detailed, colorful, children's book illustration style, warm colors, magical atmosphere, [specific visual elements]"
    }
  ]
}

규칙:
- scenes는 정확히 5개
- text는 한국어, 따뜻하고 동화스러운 문체
- imagePrompt는 반드시 영어, 시각적으로 구체적이고 아름다운 묘사
- imagePrompt에 "children's book illustration, watercolor style, warm colors, magical atmosphere" 포함
- 기승전결 + 해피엔딩

이야기 아이디어: "${userPrompt}"`;

  const raw = await callGeminiText(apiKey, prompt);
  const data = parseJson<Story>(raw);
  return data;
}

// ─── 이미지 생성 ──────────────────────────────────────────────────────────────
export async function generateImage(
  apiKey: string,
  imagePrompt: string,
  style: 'picturebook' | 'image' = 'picturebook'
): Promise<string> {
  const styleStr =
    style === 'picturebook'
      ? "children's book illustration, watercolor style, soft warm colors, magical and whimsical atmosphere, detailed, high quality"
      : "vibrant digital art, children's illustration style, colorful, magical, detailed, high quality";

  const fullPrompt = `${imagePrompt}, ${styleStr}`;

  const res = await fetch(`${BASE_URL}/${IMAGE_MODEL}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: fullPrompt }] }],
      generationConfig: {
        responseModalities: ['IMAGE'],
      },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = (err as any)?.error?.message || res.statusText;
    throw new Error(`이미지 생성 오류: ${msg}`);
  }

  const data = await res.json();
  const parts: any[] = data?.candidates?.[0]?.content?.parts ?? [];
  const imgPart = parts.find((p: any) => p.inlineData);

  if (!imgPart?.inlineData?.data) {
    throw new Error('이미지 데이터를 받지 못했습니다.');
  }

  return imgPart.inlineData.data as string; // base64
}

// ─── 인터랙티브 스토리 세그먼트 생성 ─────────────────────────────────────────
export async function generateInteractiveSegment(
  apiKey: string,
  premise: string,
  history: Array<{ narrative: string; choiceMade?: string }>,
  choiceText: string | null,
  turnNumber: number
): Promise<InteractiveSegment> {
  const isNearEnd = turnNumber >= 6;

  const historyText =
    history.length > 0
      ? history
          .map((h, i) => `[장면 ${i + 1}] ${h.narrative}${h.choiceMade ? `\n[선택: ${h.choiceMade}]` : ''}`)
          .join('\n\n')
      : '';

  const prompt = `당신은 아이들을 위한 인터랙티브 스토리 작가입니다.

다음 JSON 형식으로 정확하게 응답하세요 (다른 텍스트 없이 JSON만):
{
  "narrative": "이 이야기 부분 텍스트 (3-5문장, 생동감 있고 흥미롭게)",
  "imagePrompt": "Scene in English: detailed, children's book illustration, colorful, magical atmosphere",
  "choices": [
    {"id": "A", "text": "선택지 1 (10-20자)"},
    {"id": "B", "text": "선택지 2 (10-20자)"}
  ],
  "isEnding": false
}

규칙:
- narrative는 한국어, 쉽고 재미있는 문체
- 선택지 2개 (흥미롭고 대비되는 내용)
- ${isNearEnd ? 'isEnding을 true로, choices는 빈 배열로 설정하여 이야기를 마무리' : 'isEnding은 false'}
- imagePrompt는 영어로 구체적으로
- 항상 긍정적이고 교육적인 메시지

원래 아이디어: "${premise}"
${historyText ? `\n지금까지의 이야기:\n${historyText}` : ''}
${choiceText ? `\n마지막 선택: "${choiceText}"` : '\n첫 번째 장면을 시작하세요.'}
현재 ${turnNumber}번째 장면입니다.`;

  const raw = await callGeminiText(apiKey, prompt);
  const data = parseJson<InteractiveSegment>(raw);
  return { ...data, turnNumber };
}
