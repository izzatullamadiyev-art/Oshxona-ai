export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Faqat POST so‘rovi qabul qilinadi' });
  }

  const { foodName } = req.body || {};
  if (!foodName || !String(foodName).trim()) {
    return res.status(400).json({ error: 'Taom nomi kiritilmadi' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY sozlanmagan' });
  }

  const prompt = `Sen professional o‘zbek oshpazisan. "${foodName}" taomi uchun haqiqiy, aniq va batafsil retseptni FAQAT o‘zbek tilida (lotin yozuvida) ber.
Faqat quyidagi JSON formatda javob qaytar, boshqa matn yozma:
{
  "name": "Taom nomi",
  "origin": "Davlati",
  "emoji": "🍽️",
  "time": "Tayyorlash vaqti (masalan: 50 daq)",
  "difficulty": "Oson | O‘rtacha | Qiyin",
  "servings": 4,
  "description": "Qisqa mazali tavsif",
  "ingredients": [
    { "name": "Masalliq nomi", "qty": 500, "unit": "g" }
  ],
  "steps": [
    "1-bosqich batafsil",
    "2-bosqich batafsil"
  ],
  "tip": "Oshpaz siri"
}
Qoidalar: unit faqat "g", "ml" yoki "dona" bo‘lsin (1 kg o‘rniga 1000 va "g", 1.5 L o‘rniga 1500 va "ml" yoz — ilova o‘zi kg va L ga aylantiradi).`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.4
          }
        })
      }
    );

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return res.status(502).json({ error: 'Gemini javob qaytarmadi' });
    }

    const recipe = JSON.parse(rawText);
    return res.status(200).json({ recipe });
  } catch (err) {
    return res.status(500).json({ error: 'Server xatosi: ' + err.message });
  }
}


