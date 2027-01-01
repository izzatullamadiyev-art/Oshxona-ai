export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Faqat POST so‘rovlari qabul qilinadi" });
  }

  const { foodName, ingredients } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "API kalit sozlanmagan" });
  }

  const prompt = ingredients && ingredients.length > 0
    ? `Quyidagi masalliqlar bilan taom retseptini tayyorlab bering: ${ingredients.join(', ')}. Taom nomi: ${foodName}. Retseptni o‘zbek tilida, kg, g, L, ml o‘lchovlarida va bosqichma-bosqich tushuntirib bering.`
    : `${foodName} taomining haqiqiy va batafsil retseptini tayyorlab bering. Hamma masalliqlarni kg, g, L, ml o‘lchovlarida, mukammal o‘zbek tilida yozing.`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7 }
      })
    });

    const data = await response.json();

    if (data.candidates && data.candidates[0].content.parts[0].text) {
      return res.status(200).json({ recipe: data.candidates[0].content.parts[0].text });
    } else {
      return res.status(500).json({ error: "Retseptni shakllantirishda xatolik yuz berdi" });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

