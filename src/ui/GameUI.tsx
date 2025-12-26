import React, { useEffect } from 'react';
// import { GameCanvas } from './GameCanvas';
import { DEFENSES, DefenseType } from '../gameData';
import { GiBrickWall, GiTurret, GiCrosshair, GiSnail, GiFireBomb } from 'react-icons/gi';
import { FaLock, FaCoins } from 'react-icons/fa';
import { useGameStore } from '../gameStore';
import { GameCanvas } from './GameCanvas';

const ICONS: Record<string, React.ReactNode> = {
  wall: <GiBrickWall size={32} style={{ marginBottom: 4 }} />, // wall
  'basic-tower': <GiTurret size={32} style={{ marginBottom: 4 }} />, // basic tower
  'sniper-tower': <GiCrosshair size={32} style={{ marginBottom: 4 }} />, // sniper (crosshair)
  'slow-tower': <GiSnail size={32} style={{ marginBottom: 4 }} />, // slow
  'aoe-tower': <GiFireBomb size={32} style={{ marginBottom: 4 }} />, // aoe (fire bomb)
};

export function GameUI() {
  const points = useGameStore((s) => s.points);
  const setPoints = useGameStore((s) => s.setPoints);
  const cash = useGameStore((s) => s.cash);
  const setCash = useGameStore((s) => s.setCash);
  const wave = useGameStore((s) => s.wave);
  const setWave = useGameStore((s) => s.setWave);
  const selectedType = useGameStore((s) => s.selectedType);
  const setSelectedType = useGameStore((s) => s.setSelectedType);
  const waveState = useGameStore((s) => s.waveState);
  const setWaveState = useGameStore((s) => s.setWaveState);
  // All state and actions are now managed by useGameStore (Zustand)

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'linear-gradient(135deg, #23272e 0%, #181a20 100%)', position: 'relative', overflow: 'hidden', fontFamily: 'Inter, sans-serif' }}>
      <GameCanvas />
      {/* Top left info */}
      <div style={{ position: 'absolute', top: 24, left: 32, color: '#fff', zIndex: 20, background: 'rgba(24,26,32,0.92)', borderRadius: 14, boxShadow: '0 2px 12px #0004', padding: '18px 32px 18px 24px', minWidth: 160 }}>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 0.5, marginBottom: 2, color: '#fff' }}>Points <span style={{ color: '#a3e635' }}>{points}</span></div>
        <div style={{ fontSize: 20, fontWeight: 600, color: '#60a5fa' }}>Wave <span style={{ color: '#fff' }}>{wave}</span></div>
      </div>

      {/* Start Next Wave button */}
      {(waveState === 'idle' || waveState === 'complete') && (
        <button
          onClick={() => setWaveState('in-progress')}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 170,
            transform: 'translateX(-50%)',
            zIndex: 30,
            background: 'linear-gradient(90deg, #4ade80 0%, #60a5fa 100%)',
            color: '#23272e',
            fontWeight: 800,
            fontSize: 28,
            border: 'none',
            borderRadius: 16,
            boxShadow: '0 4px 24px #4ade8040',
            padding: '18px 48px',
            cursor: 'pointer',
            letterSpacing: 0.5,
            outline: 'none',
            transition: 'all 0.15s',
          }}
        >
          {waveState === 'complete' ? 'Start Next Wave' : 'Start Wave'}
        </button>
      )}

      {/* Game Over overlay */}
      {waveState === 'gameover' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(24,26,32,0.96)',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: '#f87171', marginBottom: 24, letterSpacing: 2, textShadow: '0 4px 32px #000a' }}>
            Game Over
          </div>
          <div style={{ fontSize: 28, color: '#fff', marginBottom: 36, fontWeight: 600, letterSpacing: 1 }}>
            You survived {wave} wave{wave !== 1 ? 's' : ''}!
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              background: 'linear-gradient(90deg, #4ade80 0%, #60a5fa 100%)',
              color: '#23272e',
              fontWeight: 800,
              fontSize: 28,
              border: 'none',
              borderRadius: 16,
              boxShadow: '0 4px 24px #4ade8040',
              padding: '18px 48px',
              cursor: 'pointer',
              letterSpacing: 0.5,
              outline: 'none',
              transition: 'all 0.15s',
            }}
          >
            Restart
          </button>
        </div>
      )}

      {/* Bottom panel */}
      <div style={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: '100vw',
        height: 140,
        background: 'rgba(35,39,46,0.98)',
        boxShadow: '0 -4px 32px #0006',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 20,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: '0 0 8px 0',
      }}>
        <div style={{ display: 'flex', gap: 28 }}>
          {DEFENSES.map((def) => {
            const unlocked = points >= def.unlockPoints;
            const disabled = !unlocked || cash < def.cashCost;
            const selected = selectedType === def.type;
            return (
              <button
                key={def.type}
                onClick={() => setSelectedType(def.type)}
                disabled={disabled}
                style={{
                  width: 148,
                  height: 104,
                  borderRadius: 18,
                  border: selected ? '3px solid #60a5fa' : '2px solid #23272e',
                  background: !unlocked ? 'repeating-linear-gradient(135deg, #23272e 0px, #23272e 12px, #181a20 12px, #181a20 24px)' : (disabled ? '#23272e' : (selected ? 'linear-gradient(135deg, #4ade80 0%, #60a5fa 100%)' : '#181a20')),
                  color: !unlocked ? '#a3e635' : (selected ? '#23272e' : '#fff'),
                  opacity: disabled ? 0.5 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: 18,
                  position: 'relative',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  boxShadow: selected ? '0 4px 24px #4ade8040' : '0 2px 8px #0002',
                  transition: 'all 0.15s',
                  outline: selected ? 'none' : undefined,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 2 }}>
                  {ICONS[def.type]}
                </span>
                <span style={{ fontSize: 22, fontWeight: 700, marginBottom: 2, letterSpacing: 0.2 }}>{def.label}</span>
                {/* Only show cost if unlocked */}
                {unlocked ? (
                  <span style={{ color: selected ? '#23272e' : '#4ade80', fontSize: 20, fontWeight: 700, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <FaCoins style={{ marginRight: 2 }} />${def.cashCost}
                  </span>
                ) : (
                  <span style={{ color: '#a3e635', fontSize: 15, marginTop: 2, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <FaLock style={{ marginRight: 2 }} />Locked: {def.unlockPoints} pts
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {/* Cash at bottom left */}
        <div style={{
          position: 'absolute',
          left: 36,
          bottom: 18,
          color: '#4ade80',
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: 0.5,
          textShadow: '0 2px 8px #0008',
          zIndex: 30,
        }}>
          ${cash}
        </div>
      </div>
    </div>
  );
}
