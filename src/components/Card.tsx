'use client';

import { useState } from 'react';
import { PokemonCard } from '@/lib/pokemon-api';

export default function Card({ card }: { card: PokemonCard }) {
  const [isOwned, setIsOwned] = useState(false);

  return (
    <div 
      className="relative border rounded-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
      onClick={() => setIsOwned(!isOwned)}
    >
      <img 
        src={`${card.image}/low.webp`} 
        alt={card.name} 
        className="w-full"
        onError={(e) => {
          // webpで失敗した場合はpngを試す
          const target = e.target as HTMLImageElement;
          if (target.src.includes('/low.webp')) {
            target.src = `${card.image}/low.png`;
          } else if (target.src.includes('/low.png')) {
            target.src = `${card.image}/low.jpg`;
          } else {
            // 全て失敗した場合はプレースホルダー画像
            target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQwIiBoZWlnaHQ9IjMzNiIgdmlld0JveD0iMCAwIDI0MCAzMzYiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyNDAiIGhlaWdodD0iMzM2IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMjAgMTY4TDEyMCAxNjgiIHN0cm9rZT0iIzk0QTNCOCIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPHRleHQgeD0iMTIwIiB5PSIxODAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk0QTNCOCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+Q2FyZCBJbWFnZTwvdGV4dD4KPHN2Zz4K';
          }
        }}
      />
      {isOwned && (
        <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full h-6 w-6 flex items-center justify-center">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
      )}
    </div>
  );
}
