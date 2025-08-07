import fs from 'fs';
import path from 'path';

const API_BASE_URL = 'https://api.tcgdx.net/v2/ja';
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const CARDS_DIR = path.join(DATA_DIR, 'cards');

async function fetchDetailedCards() {
  try {
    console.log('Fetching detailed card data for SV8...');
    
    // 既存のカードリストを読み込む
    const cardsFile = path.join(CARDS_DIR, 'SV8.json');
    const cardsData = JSON.parse(fs.readFileSync(cardsFile, 'utf8'));
    
    console.log(`Found ${cardsData.length} cards in SV8`);
    
    // 最初の5枚のカードの詳細情報を取得
    const detailedCards = [];
    
    for (let i = 0; i < Math.min(5, cardsData.length); i++) {
      const card = cardsData[i];
      console.log(`Fetching details for: ${card.name} (${card.id})`);
      
      try {
        const detailResponse = await fetch(`${API_BASE_URL}/cards/${card.id}`);
        if (detailResponse.ok) {
          const detailData = await detailResponse.json();
          console.log(`✓ Got detailed data for ${card.name}`);
          console.log(`Image info:`, detailData.image || 'No image data');
          detailedCards.push(detailData);
        } else {
          console.log(`✗ Failed to get details for ${card.name}: ${detailResponse.status}`);
        }
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.log(`Error fetching ${card.name}: ${error.message}`);
      }
    }
    
    if (detailedCards.length > 0) {
      // 詳細データのサンプルを保存
      const sampleFile = path.join(DATA_DIR, 'sample-detailed-cards.json');
      fs.writeFileSync(sampleFile, JSON.stringify(detailedCards, null, 2));
      console.log(`Saved sample detailed cards to ${sampleFile}`);
    }
    
  } catch (error) {
    console.error('Error fetching detailed cards:', error);
  }
}

fetchDetailedCards();