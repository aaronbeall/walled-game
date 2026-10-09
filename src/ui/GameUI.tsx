import React, { useEffect, useState } from 'react';
// import { GameCanvas } from './GameCanvas';
import { DEFENSES, DefenseType } from '../gameData';
import { GiBrickWall, GiTurret, GiCrosshair, GiSnail, GiFireBomb } from 'react-icons/gi';
import { FaLock, FaCoins, FaChevronDown } from 'react-icons/fa';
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
  const [panelCollapsed, setPanelCollapsed] = useState(false);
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
      {/* Top left info - modern card style */}
      <div style={{
        position: 'absolute',
        top: 24,
        left: 32,
        zIndex: 20,
        display: 'flex',
        gap: 18,
      }}>
        {/* Points card */}
        <div style={{
          background: 'linear-gradient(135deg, #23272e 60%, #a3e635 100%)',
          borderRadius: 16,
          boxShadow: '0 2px 12px #0004',
          padding: '16px 28px 16px 22px',
          minWidth: 90,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <span style={{ color: '#a3e635', fontSize: 28, display: 'flex', alignItems: 'center' }}>
            <FaLock style={{ marginRight: 6, fontSize: 22, opacity: 0.7 }} />
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: 0.5, opacity: 0.85 }}>Points</span>
            <span style={{ color: '#a3e635', fontWeight: 900, fontSize: 26, letterSpacing: 0.5 }}>{points}</span>
          </div>
        </div>
        {/* Cash card */}
        <div style={{
          background: 'linear-gradient(135deg, #23272e 60%, #4ade80 100%)',
          borderRadius: 16,
          boxShadow: '0 2px 12px #0004',
          padding: '16px 28px 16px 22px',
          minWidth: 90,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <span style={{ color: '#4ade80', fontSize: 28, display: 'flex', alignItems: 'center' }}>
            <FaCoins style={{ marginRight: 6, fontSize: 22, opacity: 0.7 }} />
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: 0.5, opacity: 0.85 }}>Cash</span>
            <span style={{ color: '#4ade80', fontWeight: 900, fontSize: 26, letterSpacing: 0.5 }}>${cash}</span>
          </div>
        </div>
        {/* Wave card */}
        <div style={{
          background: 'linear-gradient(135deg, #23272e 60%, #60a5fa 100%)',
          borderRadius: 16,
          boxShadow: '0 2px 12px #0004',
          padding: '16px 28px 16px 22px',
          minWidth: 90,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <span style={{ color: '#60a5fa', fontSize: 28, display: 'flex', alignItems: 'center' }}>
            <FaChevronDown style={{ marginRight: 6, fontSize: 22, opacity: 0.7, transform: 'rotate(-90deg)' }} />
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: 0.5, opacity: 0.85 }}>Wave</span>
            <span style={{ color: '#60a5fa', fontWeight: 900, fontSize: 26, letterSpacing: 0.5 }}>{wave}</span>
          </div>
        </div>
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

      {/* Bottom panel (collapsible) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: '100vw',
          height: panelCollapsed ? 36 : 140,
          background: 'rgba(35,39,46,0.98)',
          boxShadow: '0 -4px 32px #0006',
          display: 'flex',
          alignItems: panelCollapsed ? 'flex-end' : 'center',
          justifyContent: 'center',
          zIndex: 20,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: panelCollapsed ? '0 0 0 0' : '0 0 8px 0',
          transition: 'height 0.2s',
        }}
      >
        {/* Collapse/expand button */}
        <button
          onClick={() => setPanelCollapsed((c) => !c)}
          style={{
            position: 'absolute',
            top: -20,
            left: 32,
            width: 40,
            height: 40,
            borderRadius: '50%',
            border: 'none',
            background: panelCollapsed
              ? 'linear-gradient(90deg, #4ade80 0%, #60a5fa 100%)'
              : '#23272e',
            color: panelCollapsed ? '#23272e' : '#60a5fa',
            border: panelCollapsed ? 'none' : '2px solid #374151',
            fontWeight: 900,
            fontSize: 22,
            boxShadow: panelCollapsed ? '0 2px 8px #4ade8040' : 'none',
            cursor: 'pointer',
            zIndex: 25,
            outline: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.15s, color 0.15s, box-shadow 0.15s, border 0.15s',
            padding: 0,
          }}
          aria-label={panelCollapsed ? 'Expand unit panel' : 'Collapse unit panel'}
        >
          <FaChevronDown style={{
            transform: panelCollapsed ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s',
            fontSize: 22,
          }} />
        </button>
        {/* Only show unit buttons if not collapsed */}
        {!panelCollapsed && (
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
                    def.type === 'wall' ? (
                      <span style={{ color: selected ? '#23272e' : '#4ade80', fontSize: 17, fontWeight: 700, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <FaCoins style={{ marginRight: 2 }} />$1/unit
                      </span>
                    ) : (
                      <span style={{ color: selected ? '#23272e' : '#4ade80', fontSize: 20, fontWeight: 700, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <FaCoins style={{ marginRight: 2 }} />${def.cashCost}
                      </span>
                    )
                  ) : (
                    <span style={{ color: '#a3e635', fontSize: 15, marginTop: 2, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <FaLock style={{ marginRight: 2 }} />Locked: {def.unlockPoints} pts
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {/* Cash at bottom left removed for modern design */}
      </div>
    </div>
  );
}
