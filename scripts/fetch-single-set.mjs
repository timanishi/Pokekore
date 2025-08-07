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

async function fetchSingleSet() {
  try {
    console.log('Fetching sets from TCGdx Japanese API...');
    
    // セット一覧を取得
    const setsResponse = await fetch(`${API_BASE_URL}/sets`);
    if (!setsResponse.ok) {
      throw new Error(`HTTP error! status: ${setsResponse.status}`);
    }
    const sets = await setsResponse.json();
    
    if (!sets || sets.length === 0) {
      console.log('No sets found.');
      return;
    }

    console.log('Latest sets found:');
    const recentSets = sets.slice(0, 5); // 最初の5つのセットを表示
    recentSets.forEach((set, index) => {
      console.log(`${index + 1}. ${set.name} (${set.id}) - Cards: ${set.cardCount?.total || 'N/A'}`);
    });

    // より新しいセットを探す（SVから始まるセット）
    const modernSet = recentSets.find(set => set.id.startsWith('SV') || set.id.startsWith('swsh')) || recentSets[0];
    console.log(`\nFetching cards for set: ${modernSet.name} (${modernSet.id})`);
    
    try {
      // セット詳細を保存
      const setsFilePath = path.join(DATA_DIR, 'sets.json');
      fs.writeFileSync(setsFilePath, JSON.stringify(recentSets, null, 2));
      console.log(`Saved sets data to ${setsFilePath}`);
      
      // カード一覧をフィルタリングで取得
      console.log(`Trying cards endpoint: ${API_BASE_URL}/cards?set.id=${modernSet.id}`);
      const cardsResponse = await fetch(`${API_BASE_URL}/cards?set.id=${modernSet.id}`);
      if (!cardsResponse.ok) {
        throw new Error(`HTTP error for cards! status: ${cardsResponse.status}`);
      }
      const cards = await cardsResponse.json();

      if (cards && cards.length > 0) {
        const filePath = path.join(CARDS_DIR, `${modernSet.id}.json`);
        fs.writeFileSync(filePath, JSON.stringify(cards, null, 2));
        console.log(`Successfully saved ${cards.length} cards for set ${modernSet.name} to ${filePath}`);
        
      } else {
        console.log(`No cards found for set: ${modernSet.name}`);
      }
    } catch (setError) {
      console.error(`Error fetching cards for set ${modernSet.name}:`, setError.message);
    }

  } catch (error) {
    console.error('An error occurred while fetching data:', error);
  }
}

fetchSingleSet();