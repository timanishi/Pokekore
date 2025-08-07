const API_BASE_URL = 'https://api.tcgdx.net/v2/ja';

async function testSingleCard() {
  try {
    console.log('Testing single card details...');
    
    // 単一カードの詳細情報を取得
    const cardResponse = await fetch(`${API_BASE_URL}/cards/SV8-001`);
    console.log(`Card response status: ${cardResponse.status}`);
    
    if (cardResponse.ok) {
      const cardData = await cardResponse.json();
      console.log('Single card data:');
      console.log(JSON.stringify(cardData, null, 2));
    } else {
      console.log('Failed to fetch single card');
    }
    
    // 画像URLを直接テスト
    console.log('\nTesting image URL...');
    const imageUrl = 'https://assets.tcgdx.net/ja/SV/SV8/001';
    console.log(`Testing: ${imageUrl}`);
    
    try {
      const imageResponse = await fetch(imageUrl);
      console.log(`Image response status: ${imageResponse.status}`);
      console.log(`Content type: ${imageResponse.headers.get('content-type')}`);
    } catch (imageError) {
      console.error('Error fetching image:', imageError.message);
    }
    
  } catch (error) {
    console.error('Error testing card:', error);
  }
}

testSingleCard();