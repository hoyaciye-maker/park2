/**
 * Netlify Function: generate-interactive
 * Generates interactive story segments with choices.
 * Returns: { narrative, imagePrompt, choices: [{id, text}], isEnding, turnNumber }
 */

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: '잘못된 요청입니다.' }) };
  }

  const { apiKey, premise, history = [], choiceText, turnNumber = 1 } = body;

  if (!apiKey || !premise) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'API 키와 이야기 설정이 필요합니다.' }),
    };
  }

  const isNearEnd = turnNumber >= 6;

  const systemPrompt = `당신은 아이들을 위한 인터랙티브 스토리 작가입니다.
아이들이 선택지를 고르면 이야기가 계속 이어지는 방식입니다.

다음 JSON 형식으로 정확하게 응답하세요 (다른 텍스트 없이 JSON만):
{
  "narrative": "이 이야기 부분의 텍스트 (3-5문장, 생동감 있고 흥미롭게)",
  "imagePrompt": "Scene description in English: detailed, children's book illustration, colorful, magical atmosphere, [specific scene elements]",
  "choices": [
    {"id": "A", "text": "선택지 1 (10-20자)"},
    {"id": "B", "text": "선택지 2 (10-20자)"}
  ],
  "isEnding": false
}

규칙:
- narrative는 한국어로, 아이들이 이해할 수 있는 쉽고 재미있는 문체
- 선택지는 반드시 2개 (흥미롭고 대비되는 선택)
- ${isNearEnd ? '이야기를 마무리 지어주세요. isEnding을 true로 설정하고 choices는 빈 배열로' : 'isEnding은 false'}
- imagePrompt는 영어로, 시각적으로 구체적인 묘사
- 이야기는 항상 아이들에게 긍정적이고 교육적인 메시지 포함`;

  // Build conversation context
  let contextMessages = [];

  if (history.length === 0) {
    // First turn
    contextMessages.push({
      parts: [
        {
          text:
            systemPrompt +
            `\n\n이야기 시작! 다음 아이디어로 인터랙티브 스토리를 시작해주세요:\n"${premise}"\n\n첫 번째 장면을 흥미롭게 시작하고 두 가지 선택지를 제시해주세요.`,
        },
      ],
    });
  } else {
    // Continue story
    const historyText = history
      .map((h, i) => `[장면 ${i + 1}] ${h.narrative}${h.choiceMade ? `\n[선택: ${h.choiceMade}]` : ''}`)
      .join('\n\n');

    contextMessages.push({
      parts: [
        {
          text:
            systemPrompt +
            `\n\n원래 이야기 아이디어: "${premise}"\n\n지금까지의 이야기:\n${historyText}\n\n마지막 선택: "${choiceText || ''}"를 바탕으로 이야기를 계속해주세요. 현재 ${turnNumber}번째 장면입니다.`,
        },
      ],
    });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: contextMessages,
          generationConfig: {
            temperature: 1.0,
            maxOutputTokens: 1024,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errMsg = errData?.error?.message || response.statusText;
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: `Gemini API 오류: ${errMsg}` }),
      };
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: '이야기를 생성하지 못했습니다.' }),
      };
    }

    let segmentData;
    try {
      segmentData = JSON.parse(text);
    } catch {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        segmentData = JSON.parse(jsonMatch[0]);
      } else {
        return {
          statusCode: 500,
          body: JSON.stringify({ error: '응답 형식을 파싱하지 못했습니다.' }),
        };
      }
    }

    // Add turn number
    segmentData.turnNumber = turnNumber;

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(segmentData),
    };
  } catch (err) {
    console.error('generate-interactive error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: `서버 오류: ${err.message}` }),
    };
  }
};
