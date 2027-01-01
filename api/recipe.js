fetch('/api/recipe', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ dishName: 'Ratatuy' }) // bu yerda kiritilgan taom bo'ladi
})
.then(response => response.json())
.then(data => {
  console.log(data.recipe);
  // retseptni ekranga chiqarish qismini shu yerga qo'yasiz
})
.catch(error => console.error('Xatolik:', error));
