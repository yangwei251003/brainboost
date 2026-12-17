import React, { useEffect, useState } from 'react';
import { GAMES } from '../constants';
import GameCard from '../components/GameCard';
import { getRecord, GameRecord } from '../services/storageService';

interface HomeScreenProps {
  children?: React.ReactNode;
  onGameSelect: (gameId: string) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onGameSelect, children }) => {
  const [records, setRecords] = useState<Record<string, GameRecord>>({});

  useEffect(() => {
    // Load records on mount
    const newRecords: Record<string, GameRecord> = {};
    GAMES.forEach(game => {
        newRecords[game.id] = getRecord(game.id);
    });
    setRecords(newRecords);
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 md:p-6 pb-24 overflow-y-auto">
        {children}
        <div className="mb-6">
          <h2 className="text-2xl text-white font-bold mb-1">欢迎回来，指挥官。</h2>
          <p className="text-scifi-muted">选择一个小游戏开始体验。</p>
          {!(navigator.maxTouchPoints >= 2) && (
            <p className="text-sm mt-3 text-scifi-muted">
              未检测到双指触控，量子同步可能无法操作。
              <button className="text-scifi-primary underline py-2" onClick={() => onGameSelect('schulte_grid')}>
                改练方格专注力
              </button>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES.map((game) => (
            <GameCard
              key={game.id}
              {...game}
              onClick={onGameSelect}
              record={records[game.id]}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;