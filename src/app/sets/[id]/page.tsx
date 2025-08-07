import Link from 'next/link';
import { getCardsBySetId, getSetById } from '@/lib/pokemon-api';
import { notFound } from 'next/navigation';
import Card from '@/components/Card';

// メタデータ生成
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const set = getSetById(id);
  return {
    title: `${set?.name ?? 'カード一覧'} | Pokekore`,
  };
}

export default async function SetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: setId } = await params;
  // ローカルファイルから同期的にデータを取得
  const cards = getCardsBySetId(setId);
  const setInfo = getSetById(setId);

  // セット情報が見つからなければ404ページを表示
  if (!setInfo) {
    notFound();
  }

  return (
    <div className="container mx-auto p-4">
      <header className="my-8">
        <div className="text-center mb-4">
          <Link href="/" className="text-blue-500 hover:underline">← セット一覧へ戻る</Link>
        </div>
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
            <span className="text-white font-bold text-sm">{setInfo.id}</span>
          </div>
          <h1 className="text-3xl font-bold">{setInfo.name}</h1>
          <p className="text-md text-gray-600">{setInfo.cardCount.total}種類</p>
        </div>
      </header>

      <main>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-4">
          {cards.map((card) => (
            <Card key={card.id} card={card} />
          ))}
        </div>
      </main>
    </div>
  );
}
