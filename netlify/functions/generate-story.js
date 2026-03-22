/**
 * Netlify Function: generate-story
 * Generates a structured picture book story using Gemini text model.
 * Returns: { title, subtitle, scenes: [{ pageNumber, text, imagePrompt }] }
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

  const { apiKey, prompt } = body;

  if (!apiKey || !prompt) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'API 키와 프롬프트가 필요합니다.' }),
    };
  }

  const systemPrompt = `당신은 아이들을 위한 창의적인 동화 작가입니다.
사용자가 입력한 상상이나 이야기 아이디어를 바탕으로 아름다운 동화책을 만들어주세요.

다음 JSON 형식으로 정확하게 응답하세요 (다른 텍스트 없이 JSON만):
{
  "title": "동화 제목 (10자 이내)",
  "subtitle": "부제목 (20자 이내, 선택사항)",
  "scenes": [
    {
      "pageNumber": 1,
      "text": "이 장면의 이야기 텍스트 (2-3문장, 아이들이 이해할 수 있는 쉬운 말)",
      "imagePrompt": "Scene description in English for image generation: detailed, colorful, children's book illustration style, [specific visual elements of the scene]"
    }
  ]
}

규칙:
- scenes는 정확히 5개 만들어주세요
- text는 한국어로, 따뜻하고 동화스러운 문체로
- imagePrompt는 반드시 영어로, 시각적으로 구체적이고 아름다운 묘사
- imagePrompt에는 항상 "children's book illustration, watercolor style, warm colors, magical atmosphere" 포함
- 이야기는 기승전결이 있어야 하고 해피엔딩으로 마무리
- 아이들의 상상력을 자극하는 창의적인 내용`;

  const userMessage = `다음 이야기 아이디어로 동화책을 만들어주세요:\n"${prompt}"`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: systemPrompt + '\n\n' + userMessage }],
            },
          ],
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 2048,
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
        body: JSON.stringify({ error: '이야기를 생성하지 못했습니다. 다시 시도해주세요.' }),
      };
    }

    let storyData;
    try {
      storyData = JSON.parse(text);
    } catch {
      // Try to extract JSON from the text
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        storyData = JSON.parse(jsonMatch[0]);
      } else {
        return {
          statusCode: 500,
          body: JSON.stringify({ error: '이야기 형식을 파싱하지 못했습니다.' }),
        };
      }
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(storyData),
    };
  } catch (err) {
    console.error('generate-story error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: `서버 오류: ${err.message}` }),
    };
  }
};
