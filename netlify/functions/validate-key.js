/**
 * Netlify Function: validate-key
 * Validates the Gemini API key with a minimal test request.
 */

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ valid: false, message: '잘못된 요청입니다.' }) };
  }

  const { apiKey } = body;
  if (!apiKey || !apiKey.startsWith('AIza')) {
    return {
      statusCode: 200,
      body: JSON.stringify({
        valid: false,
        message: 'API 키 형식이 올바르지 않습니다. "AIza"로 시작하는 키를 입력해주세요.',
      }),
    };
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Hi' }] }],
          generationConfig: { maxOutputTokens: 10 },
        }),
      }
    );

    if (response.ok) {
      return {
        statusCode: 200,
        body: JSON.stringify({ valid: true }),
      };
    }

    const errData = await response.json().catch(() => ({}));
    const errMsg = errData?.error?.message || '알 수 없는 오류';

    return {
      statusCode: 200,
      body: JSON.stringify({
        valid: false,
        message: response.status === 400
          ? 'API 키가 유효하지 않습니다.'
          : `API 오류: ${errMsg}`,
      }),
    };
  } catch (err) {
    // If network fails, consider key format valid and just save
    return {
      statusCode: 200,
      body: JSON.stringify({ valid: true }),
    };
  }
};
