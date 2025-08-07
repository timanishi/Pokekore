import Link from 'next/link';
import { getAllSets, PokemonSet } from '@/lib/pokemon-api';

export default function Home() {
  // ローカルファイルから直接データを同期的に取得
  const sets: PokemonSet[] = getAllSets();

  // 取得したセットの中から、すべてを表示
  const displayedSets = sets;

  return (
    <div className="container mx-auto p-4">
      <header className="text-center my-8">
        <h1 className="text-4xl font-bold">Pokekore</h1>
        <p className="text-lg text-gray-600">ポケモンカードコレクション管理</p>
      </header>

      <main>
        <h2 className="text-2xl font-bold mb-4">セット一覧</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {displayedSets.map((set) => (
            <Link href={`/sets/${set.id}`} key={set.id} className="block border rounded-lg p-4 text-center hover:shadow-lg transition-shadow">
              <div className="flex flex-col items-center h-full">
                <div className="flex-grow flex items-center justify-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-white font-bold text-xs">{set.id}</span>
                  </div>
                </div>
                <div className="mt-auto">
                  <h3 className="font-bold text-md mb-1">{set.name}</h3>
                  <p className="text-sm text-gray-500">{set.cardCount.total}枚</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer className="text-center mt-12 py-4 border-t">
        <p className="text-sm text-gray-500">
          このサービスは非公式であり、任天堂、株式会社ポケモンとは一切関係ありません。
        </p>
        <p className="text-sm text-gray-500">
          データや画像の著作権はすべて権利元に帰属します。
        </p>
      </footer>
    </div>
  );
}
