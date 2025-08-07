import fs from 'fs';
import path from 'path';

const tcgDataPath = path.join(process.cwd(), 'temp-tcg-data', 'sets', 'en.json');
const outputPath = path.join(process.cwd(), 'src', 'data', 'set-images.json');

async function extractSetImages() {
  try {
    console.log('Extracting set images from Pokemon TCG API data...');
    
    // Pokemon TCG APIのセットデータを読み込み
    const tcgSetsData = fs.readFileSync(tcgDataPath, 'utf8');
    const tcgSets = JSON.parse(tcgSetsData);
    
    console.log(`Found ${tcgSets.length} sets in Pokemon TCG API data`);
    
    // セットIDと画像URLのマッピングを作成
    const imageMapping = {};
    
    tcgSets.forEach(set => {
      if (set.images) {
        imageMapping[set.id] = {
          name: set.name,
          symbol: set.images.symbol,
          logo: set.images.logo
        };
      }
    });
    
    console.log(`Created image mapping for ${Object.keys(imageMapping).length} sets`);
    
    // 現在の日本語セットデータを読み込み
    const currentSetsPath = path.join(process.cwd(), 'src', 'data', 'sets.json');
    let currentSets = [];
    
    if (fs.existsSync(currentSetsPath)) {
      const currentSetsData = fs.readFileSync(currentSetsPath, 'utf8');
      currentSets = JSON.parse(currentSetsData);
    }
    
    console.log(`Current Japanese sets: ${currentSets.length}`);
    
    // セットID変換マッピング（TCGdx形式からPokemon TCG API形式へ）
    const idMapping = {
      // SV世代
      'SV1S': 'sv1',      // スカーレットex → Scarlet & Violet Base Set
      'SV1V': 'sv1',      // バイオレットex → Scarlet & Violet Base Set  
      'SV2P': 'sv2',      // スノーハザード → Paldea Evolved
      'SV2D': 'sv2',      // クレイバースト → Paldea Evolved
      'SV3': 'sv3',       // 黒炎の支配者 → Obsidian Flames
      'SV4': 'sv4',       // 未来の一閃 → Paradox Rift
      'SV5': 'sv5',       // サイバージャッジ → Temporal Forces
      'SV6': 'sv6',       // 変幻の仮面 → Twilight Masquerade
      'SV7': 'sv7',       // ステラミラクル → Stellar Crown
      'SV8': 'sv8',       // 超電ブレイカー → Surging Sparks
      // SWSH世代はそのまま使用
    };
    
    // マッピングファイルを保存
    fs.writeFileSync(outputPath, JSON.stringify(imageMapping, null, 2));
    console.log(`Saved image mapping to ${outputPath}`);
    
    // 日本語セットに画像情報を追加したサンプルを作成
    console.log('\nSample mappings:');
    currentSets.slice(0, 5).forEach(japaneseSet => {
      const mappedId = idMapping[japaneseSet.id] || japaneseSet.id;
      const imageInfo = imageMapping[mappedId];
      
      if (imageInfo) {
        console.log(`✓ ${japaneseSet.name} (${japaneseSet.id}) → ${imageInfo.name} (${mappedId})`);
        console.log(`  Logo: ${imageInfo.logo}`);
      } else {
        console.log(`✗ No mapping found for ${japaneseSet.name} (${japaneseSet.id})`);
      }
    });
    
  } catch (error) {
    console.error('Error extracting set images:', error);
  }
}

extractSetImages();