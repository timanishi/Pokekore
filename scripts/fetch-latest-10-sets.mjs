import fs from 'fs';
import path from 'path';

const API_BASE_URL = 'https://api.tcgdx.net/v2/ja';
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const CARDS_DIR = path.join(DATA_DIR, 'cards');

// ディレクトリを作成
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(CARDS_DIR)) {
  fs.mkdirSync(CARDS_DIR, { recursive: true });
}

async function fetchLatest10Sets() {
  try {
    console.log('Fetching all sets from TCGdx Japanese API...');
    
    // 全てのセット一覧を取得
    const setsResponse = await fetch(`${API_BASE_URL}/sets`);
    if (!setsResponse.ok) {
      throw new Error(`HTTP error! status: ${setsResponse.status}`);
    }
    const allSets = await setsResponse.json();
    
    console.log(`Found ${allSets.length} total sets`);
    
    // SVで始まるセットを最新順に取得（最新10個）
    const modernSets = allSets
      .filter(set => set.id.startsWith('SV') || set.id.startsWith('swsh'))
      .slice(0, 10);
    
    console.log(`Selected ${modernSets.length} latest sets:`);
    modernSets.forEach((set, index) => {
      console.log(`${index + 1}. ${set.name} (${set.id}) - Cards: ${set.cardCount?.total || 'N/A'}`);
    });
    
    // セット情報を保存
    const setsFilePath = path.join(DATA_DIR, 'sets.json');
    fs.writeFileSync(setsFilePath, JSON.stringify(modernSets, null, 2));
    console.log(`Saved ${modernSets.length} sets to ${setsFilePath}`);
    
    // 各セットのカードを取得
    for (let i = 0; i < modernSets.length; i++) {
      const set = modernSets[i];
      console.log(`\n[${i + 1}/${modernSets.length}] Fetching cards for: ${set.name} (${set.id})`);
      
      try {
        const cardsResponse = await fetch(`${API_BASE_URL}/cards?set.id=${set.id}`);
        if (cardsResponse.ok) {
          const cards = await cardsResponse.json();
          
          if (cards && cards.length > 0) {
            const filePath = path.join(CARDS_DIR, `${set.id}.json`);
            fs.writeFileSync(filePath, JSON.stringify(cards, null, 2));
            console.log(`✓ Saved ${cards.length} cards to ${set.id}.json`);
          } else {
            console.log(`⚠ No cards found for ${set.name}`);
          }
        } else {
          console.log(`✗ Failed to fetch cards for ${set.name}: ${cardsResponse.status}`);
        }
      } catch (cardError) {
        console.error(`Error fetching cards for ${set.name}:`, cardError.message);
      }
      
      // API rate limiting対策
      if (i < modernSets.length - 1) {
        console.log('Waiting 1 second...');
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    console.log('\n✅ All sets and cards have been fetched and saved successfully!');
    
  } catch (error) {
    console.error('An error occurred while fetching data:', error);
  }
}

fetchLatest10Sets();