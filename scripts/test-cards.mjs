import fs from 'fs';

const API_BASE_URL = 'https://api.tcgdex.net/v2/ja';

async function testCardsAPI() {
  try {
    // カード一覧をテスト（セット絞り込み）
    console.log('Testing cards API with set filter...');
    
    // 最初にすべてのカードを少し取得してテスト
    console.log('Testing general cards API...');
    const allCardsResponse = await fetch(`${API_BASE_URL}/cards?pagination:itemsPerPage=5`);
    console.log(`All cards response status: ${allCardsResponse.status}`);
    
    if (allCardsResponse.ok) {
      const allCardsData = await allCardsResponse.json();
      console.log(`Found ${allCardsData.length} cards in general`);
      if (allCardsData.length > 0) {
        console.log('First card structure:');
        console.log(JSON.stringify(allCardsData[0], null, 2));
      }
    }
    
    // フィルタリングを使ってPMCG1セットのカードを取得
    const cardsResponse = await fetch(`${API_BASE_URL}/cards?set.id=PMCG1`);
    console.log(`Response status: ${cardsResponse.status}`);
    
    if (cardsResponse.ok) {
      const cardsData = await cardsResponse.json();
      console.log(`Found ${cardsData.length} cards for PMCG1`);
      console.log('First card structure:');
      if (cardsData.length > 0) {
        console.log(JSON.stringify(cardsData[0], null, 2));
      }
    } else {
      console.error('Failed to fetch cards');
    }
    
  } catch (error) {
    console.error('Error testing cards API:', error);
  }
}

testCardsAPI();