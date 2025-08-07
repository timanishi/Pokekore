import fs from 'fs';
import path from 'path';

const API_BASE_URL = 'https://api.tcgdx.net/v2/ja';
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const CARDS_DIR = path.join(DATA_DIR, 'cards');

async function fetchMissingCards() {
  try {
    // カード情報が取得できていないセットID
    const missingSets = ['SV5M', 'SV6a']; // サイバージャッジ、ナイトワンダラー
    
    console.log('Fetching missing card data...');
    
    for (const setId of missingSets) {
      console.log(`\nTrying to fetch cards for ${setId}...`);
      
      try {
        // 複数の方法でカード取得を試す
        const methods = [
          `${API_BASE_URL}/cards?set.id=${setId}`,
          `${API_BASE_URL}/cards?set=${setId}`,
          `${API_BASE_URL}/sets/${setId}/cards`
        ];
        
        let success = false;
        
        for (let i = 0; i < methods.length && !success; i++) {
          const url = methods[i];
          console.log(`Trying method ${i + 1}: ${url}`);
          
          try {
            const cardsResponse = await fetch(url);
            console.log(`Response status: ${cardsResponse.status}`);
            
            if (cardsResponse.ok) {
              const responseData = await cardsResponse.json();
              
              // レスポンス形式の確認
              let cards = responseData;
              if (responseData.cards) {
                cards = responseData.cards; // セット詳細の場合
              }
              
              if (cards && Array.isArray(cards) && cards.length > 0) {
                const filePath = path.join(CARDS_DIR, `${setId}.json`);
                fs.writeFileSync(filePath, JSON.stringify(cards, null, 2));
                console.log(`✓ Successfully saved ${cards.length} cards for ${setId}`);
                success = true;
              } else {
                console.log(`⚠ Empty response for ${setId}`);
              }
            }
          } catch (methodError) {
            console.log(`✗ Method ${i + 1} failed: ${methodError.message}`);
          }
          
          // Rate limiting
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        if (!success) {
          console.log(`❌ All methods failed for ${setId}`);
        }
        
      } catch (setError) {
        console.error(`Error processing ${setId}:`, setError.message);
      }
    }
    
    console.log('\nMissing cards fetch completed.');
    
  } catch (error) {
    console.error('Error fetching missing cards:', error);
  }
}

fetchMissingCards();