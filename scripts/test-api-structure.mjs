import fs from 'fs';

const API_BASE_URL = 'https://api.tcgdex.net/v2/ja';

async function testAPIStructure() {
  try {
    // セット詳細をテスト
    console.log('Testing set detail structure...');
    const setResponse = await fetch(`${API_BASE_URL}/sets/PMCG1`);
    const setData = await setResponse.json();
    
    console.log('Set data structure:');
    console.log(JSON.stringify(setData, null, 2));
    
  } catch (error) {
    console.error('Error testing API structure:', error);
  }
}

testAPIStructure();