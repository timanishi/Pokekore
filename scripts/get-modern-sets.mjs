import fs from 'fs';
import path from 'path';

const API_BASE_URL = 'https://api.tcgdex.net/v2/ja';
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const CARDS_DIR = path.join(DATA_DIR, 'cards');

// ディレクトリを作成
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(CARDS_DIR)) {
  fs.mkdirSync(CARDS_DIR, { recursive: true });
}

async function getModernSets() {
  try {
    console.log('Fetching all sets from TCGdx Japanese API...');
    
    // 全てのセット一覧を取得
    const setsResponse = await fetch(`${API_BASE_URL}/sets`);
    if (!setsResponse.ok) {
      throw new Error(`HTTP error! status: ${setsResponse.status}`);
    }
    const allSets = await setsResponse.json();
    
    console.log(`Found ${allSets.length} total sets`);
    
    // SVで始まるセットを探す
    const modernSets = allSets.filter(set => 
      set.id.startsWith('SV') || set.id.startsWith('swsh') || set.id.startsWith('sm')
    );
    
    console.log(`Found ${modernSets.length} modern sets:`);
    modernSets.slice(0, 10).forEach((set, index) => {
      console.log(`${index + 1}. ${set.name} (${set.id}) - Cards: ${set.cardCount?.total || 'N/A'}`);
    });
    
    if (modernSets.length > 0) {
      const targetSet = modernSets[0];
      console.log(`\nTesting cards for modern set: ${targetSet.name} (${targetSet.id})`);
      
      const cardsResponse = await fetch(`${API_BASE_URL}/cards?set.id=${targetSet.id}`);
      if (cardsResponse.ok) {
        const cards = await cardsResponse.json();
        console.log(`Found ${cards.length} cards for ${targetSet.name}`);
        
        if (cards.length > 0) {
          // 最新セットのデータを保存
          const setsFilePath = path.join(DATA_DIR, 'sets.json');
          fs.writeFileSync(setsFilePath, JSON.stringify(modernSets.slice(0, 20), null, 2));
          
          const filePath = path.join(CARDS_DIR, `${targetSet.id}.json`);
          fs.writeFileSync(filePath, JSON.stringify(cards, null, 2));
          console.log(`Successfully saved to ${filePath}`);
        }
      } else {
        console.log(`Failed to fetch cards: ${cardsResponse.status}`);
      }
    }
    
  } catch (error) {
    console.error('An error occurred while fetching data:', error);
  }
}

getModernSets();