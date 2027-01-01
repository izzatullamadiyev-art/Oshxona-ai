async function getRecipeFromAI(foodName, ingredients = []) {
  try {
    const response = await fetch('/api/recipe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ foodName, ingredients })
    });
    
    const data = await response.json();
    if (data.recipe) {
      return data.recipe; // Buni ekranga chiqarasiz
    }
  } catch (e) {
    console.error("AI bilan bog‘lanishda xato:", e);
  }
  return null;
}
