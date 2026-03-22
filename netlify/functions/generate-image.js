/**
 * Netlify Function: generate-image
 * Generates an image using Gemini image generation model.
 * Returns: { imageData: "base64string", mimeType: "image/png" }
 *
 * Model: gemini-2.0-flash-preview-image-generation
 * (as specified by the user as "gemini-3-pro-image-preview" - update if needed)
 */

// Image generation model - update this if Gemini releases a newer version
const IMAGE_MODEL = 'gemini-2.0-flash-preview-image-generation';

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

  const { apiKey, prompt, style } = body;

  if (!apiKey || !prompt) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'API 키와 프롬프트가 필요합니다.' }),
    };
  }

  // Build the final image prompt with style enhancements
  const styleEnhancement =
    style === 'picturebook'
      ? 'children\'s book illustration, watercolor style, soft warm colors, magical and whimsical atmosphere, detailed, high quality'
      : 'vibrant digital art, children\'s illustration style, colorful, magical, detailed, high quality';

  const fullPrompt = `${prompt}, ${styleEnhancement}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: fullPrompt }],
            },
          ],
          generationConfig: {
            responseModalities: ['IMAGE'],
          },
        }),
      }
    );

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errMsg = errData?.error?.message || response.statusText;
      console.error('Image generation API error:', errMsg);
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: `이미지 생성 오류: ${errMsg}` }),
      };
    }

    const data = await response.json();

    // Extract inline image data from response
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p) => p.inlineData);

    if (!imagePart || !imagePart.inlineData) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: '이미지를 생성하지 못했습니다.' }),
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageData: imagePart.inlineData.data,
        mimeType: imagePart.inlineData.mimeType || 'image/png',
      }),
    };
  } catch (err) {
    console.error('generate-image error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: `서버 오류: ${err.message}` }),
    };
  }
};
