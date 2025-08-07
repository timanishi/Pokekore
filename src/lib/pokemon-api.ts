import fs from 'fs';
import path from 'path';

// データが格納されているディレクトリへのパス
const dataDir = path.join(process.cwd(), 'src', 'data');

// TCGdx API用のインターフェース定義
export interface PokemonSet {
  id: string;
  name: string;
  cardCount: {
    total: number;
    official: number;
  };
  serie?: {
    id: string;
    name: string;
  };
  releaseDate?: string;
}

export interface PokemonCard {
  id: string;
  localId: string;
  name: string;
  image: string;
}

/**
 * ローカルの sets.json からすべてのセット情報を読み込みます。
 */
export function getAllSets(): PokemonSet[] {
  const filePath = path.join(dataDir, 'sets.json');
  try {
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const sets: PokemonSet[] = JSON.parse(fileContents);
    // TCGdxデータは既に新しい順になっているため、そのまま返す
    return sets;
  } catch (error) {
    console.error('Failed to read or parse sets.json:', error);
    return [];
  }
}

/**
 * ローカルのカードJSONファイルから、指定したセットIDのカード一覧を読み込みます。
 */
export function getCardsBySetId(setId: string): PokemonCard[] {
  const filePath = path.join(dataDir, 'cards', `${setId}.json`);
  try {
    if (fs.existsSync(filePath)) {
      const fileContents = fs.readFileSync(filePath, 'utf8');
      // JSONファイルの中身はカードの配列だと想定
      const cards: PokemonCard[] = JSON.parse(fileContents);
      return cards;
    }
    return []; // ファイルが見つからない場合は空の配列を返す
  } catch (error) {
    console.error(`Failed to read or parse cards for set ${setId}:`, error);
    return [];
  }
}

/**
 * IDに基づいて単一のセット情報を取得します。
 */
export function getSetById(id: string): PokemonSet | null {
  const sets = getAllSets();
  const set = sets.find(s => s.id === id);
  return set || null;
}