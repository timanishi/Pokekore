const API_BASE_URL = 'https://api.tcgdx.net/v2/ja';

async function testCardImage() {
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
    
    // 異なる拡張子でのテスト
    const baseUrl = 'https://assets.tcgdx.net/ja/SV/SV8/001';
    const extensions = ['', '.jpg', '.png', '.webp'];
    
    console.log('\nTesting image URLs with different extensions...');
    for (const ext of extensions) {
      const imageUrl = baseUrl + ext;
      console.log(`Testing: ${imageUrl}`);
      
      try {
        const imageResponse = await fetch(imageUrl);
        console.log(`Status: ${imageResponse.status}, Content-Type: ${imageResponse.headers.get('content-type')}`);
        
        if (imageResponse.ok) {
          console.log(`✓ Working URL: ${imageUrl}`);
          break;
        }
      } catch (imageError) {
        console.log(`✗ Failed: ${imageError.message}`);
      }
    }
    
  } catch (error) {
    console.error('Error testing card:', error);
  }
}

testCardImage();