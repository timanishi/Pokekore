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

async function fetchAndSaveData() {
  try {
    console.log('Fetching sets from TCGdx Japanese API...');
    
    // 1. Fetch all sets in Japanese
    const setsResponse = await fetch(`${API_BASE_URL}/sets`);
    if (!setsResponse.ok) {
      throw new Error(`HTTP error! status: ${setsResponse.status}`);
    }
    const sets = await setsResponse.json();
    
    if (!sets || sets.length === 0) {
      console.log('No sets found.');
      return;
    }

    console.log(`Found ${sets.length} sets. Saving sets data...`);
    
    // Save sets data
    const setsFilePath = path.join(DATA_DIR, 'sets.json');
    fs.writeFileSync(setsFilePath, JSON.stringify(sets, null, 2));
    console.log(`Successfully saved sets data to ${setsFilePath}`);

    console.log('Fetching cards for each set...');

    // 2. Fetch cards for each set
    for (const set of sets) {
      // Skip sets with no cards
      if (set.cardCount === 0) {
        console.log(`Skipping set ${set.name} as it has no cards.`);
        continue;
      }
      
      console.log(`Fetching cards for set: ${set.name} (${set.id})`);
      
      try {
        const cardsResponse = await fetch(`${API_BASE_URL}/sets/${set.id}/cards`);
        if (!cardsResponse.ok) {
          console.error(`HTTP error for set ${set.name}! status: ${cardsResponse.status}`);
          continue;
        }
        const cards = await cardsResponse.json();

        if (cards && cards.length > 0) {
          const filePath = path.join(CARDS_DIR, `${set.id}.json`);
          fs.writeFileSync(filePath, JSON.stringify(cards, null, 2));
          console.log(`Successfully saved ${cards.length} cards for set ${set.name} to ${filePath}`);
        } else {
          console.log(`No cards found for set: ${set.name}`);
        }
      } catch (setError) {
        console.error(`Error fetching cards for set ${set.name}:`, setError.message);
      }

      // Add a delay to avoid hitting API rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('All data has been fetched and saved successfully.');

  } catch (error) {
    console.error('An error occurred while fetching data:', error);
  }
}

fetchAndSaveData();