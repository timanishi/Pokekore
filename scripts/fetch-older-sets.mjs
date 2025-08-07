import fs from 'fs';
import path from 'path';

const API_BASE_URL = 'https://api.tcgdx.net/v2/ja';
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const CARDS_DIR = path.join(DATA_DIR, 'cards');

async function fetchOlderSets() {
  try {
    console.log('Fetching all sets to find older generations...');
    
    // 全てのセット一覧を取得
    const setsResponse = await fetch(`${API_BASE_URL}/sets`);
    if (!setsResponse.ok) {
      throw new Error(`HTTP error! status: ${setsResponse.status}`);
    }
    const allSets = await setsResponse.json();
    
    console.log(`Found ${allSets.length} total sets`);
    
    // XY、BWで始まるセットを取得（上位15個）
    const olderSets = allSets.filter(set => 
      set.id.startsWith('xy') || set.id.startsWith('bw') || set.id.startsWith('swsh')
    ).slice(0, 15);
    
    console.log(`Selected ${olderSets.length} older generation sets:`);
    olderSets.forEach((set, index) => {
      console.log(`${index + 1}. ${set.name} (${set.id}) - Cards: ${set.cardCount?.total || 'N/A'}`);
    });
    
    // 既存のセットデータに追加
    const existingSetsFile = path.join(DATA_DIR, 'sets.json');
    let existingSets = [];
    
    if (fs.existsSync(existingSetsFile)) {
      const existingSetsData = fs.readFileSync(existingSetsFile, 'utf8');
      existingSets = JSON.parse(existingSetsData);
    }
    
    // 重複を避けて新しいセットを追加
    const existingIds = new Set(existingSets.map(set => set.id));
    const newSets = olderSets.filter(set => !existingIds.has(set.id));
    
    if (newSets.length > 0) {
      const combinedSets = [...existingSets, ...newSets];
      fs.writeFileSync(existingSetsFile, JSON.stringify(combinedSets, null, 2));
      console.log(`\nAdded ${newSets.length} new sets to sets.json`);
      
      // 新しく追加されたセットのカードを取得
      for (let i = 0; i < Math.min(5, newSets.length); i++) {
        const set = newSets[i];
        console.log(`\n[${i + 1}/${Math.min(5, newSets.length)}] Fetching cards for: ${set.name} (${set.id})`);
        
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
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } else {
      console.log('\nNo new sets to add.');
    }
    
    console.log('\n✅ Older sets fetch completed!');
    
  } catch (error) {
    console.error('An error occurred while fetching older sets:', error);
  }
}

fetchOlderSets();