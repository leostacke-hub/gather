import React, { useState, useEffect, useCallback } from 'react';
import type { GameState } from '../../core/services/syncService';
import { syncService } from '../../core/services/syncService';
import { PlayerAvatar } from '../../components/PlayerAvatar';

const AnimatedScore: React.FC<{ value: number }> = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) return;

    const duration = 1500; // 1.5s
    const startTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = progress * (2 - progress);
      setDisplayValue(easeProgress * end);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(end);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [value]);

  return <>{displayValue.toFixed(1)}</>;
};

export const ColorMatchGame: React.FC<{ state: GameState; playerId: string }> = ({ state, playerId }) => {
  const status = state.status;
  const players = state.players;
  const settings = state.settings;
  const isHost = players[0]?.id === playerId || state.isHotseat;
  const isDescriber = state.colormatchDescriberId === playerId;
  const targetColor = state.colormatchTargetColor;
  const currentRound = state.colormatchCurrentRound || 0;
  const maxRounds = settings.colormatchRounds || 5;
  const timeLimit = settings.colormatchTimeLimit || 45;

  // Player slider state
  const [hue, setHue] = useState(180);
  const [saturation, setSaturation] = useState(50);
  const [lightness, setLightness] = useState(50);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Timer state
  const [timeLeft, setTimeLeft] = useState<number>(timeLimit);

  // Hotseat phase state
  const [hotseatPhase, setHotseatPhase] = useState<'describer' | 'pass' | 'play' | 'waiting'>('describer');
  const [hotseatPlayerIdx, setHotseatPlayerIdx] = useState(0);

  // Reset on new round
  useEffect(() => {
    setHue(180);
    setSaturation(50);
    setLightness(50);
    setHasSubmitted(false);
    setTimeLeft(timeLimit);
    if (state.isHotseat) {
      setHotseatPhase('describer');
      setHotseatPlayerIdx(0);
    }
  }, [currentRound, timeLimit, state.isHotseat]);

  // Timer countdown (online mode)
  useEffect(() => {
    if (status !== 'colormatch_round' || isDescriber) return;
    if (hasSubmitted) return;
    if (state.isHotseat && hotseatPhase !== 'play') return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          // Auto-submit on timeout
          if (!hasSubmitted) {
            if (state.isHotseat) {
              handleHotseatSubmit();
            } else {
              syncService.submitColorMatchMatch(playerId, hue, saturation, lightness);
              setHasSubmitted(true);
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status, isDescriber, hasSubmitted, state.isHotseat, hotseatPhase, hue, saturation, lightness, playerId]);

  const handleSubmit = useCallback(() => {
    if (hasSubmitted) return;
    syncService.submitColorMatchMatch(playerId, hue, saturation, lightness);
    setHasSubmitted(true);
  }, [hasSubmitted, playerId, hue, saturation, lightness]);

  // Hotseat submit for current player
  const handleHotseatSubmit = useCallback(() => {
    const nonDescribers = players.filter(p => p.id !== state.colormatchDescriberId);
    const currentPlayer = nonDescribers[hotseatPlayerIdx];
    if (!currentPlayer) return;

    syncService.submitColorMatchMatch(currentPlayer.id, hue, saturation, lightness);

    // Move to next player or finish
    if (hotseatPlayerIdx < nonDescribers.length - 1) {
      setHotseatPlayerIdx(hotseatPlayerIdx + 1);
      setHue(180);
      setSaturation(50);
      setLightness(50);
      setTimeLeft(timeLimit);
      setHotseatPhase('pass');
    }
    // If last player, syncService will transition to reveal
  }, [hotseatPlayerIdx, hue, saturation, lightness, players, state.colormatchDescriberId, timeLimit]);

  const playerColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  const targetHSL = targetColor ? `hsl(${targetColor.h}, ${targetColor.s}%, ${targetColor.l}%)` : '#333';

  // ========== ROUND SCREEN ==========
  if (status === 'colormatch_round') {

    // HOTSEAT MODE
    if (state.isHotseat) {
      const nonDescribers = players.filter(p => p.id !== state.colormatchDescriberId);
      const describerPlayer = players.find(p => p.id === state.colormatchDescriberId);
      const currentHotseatPlayer = nonDescribers[hotseatPlayerIdx];

      // Phase 1: Describer sees the color
      if (hotseatPhase === 'describer') {
        return (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: targetHSL, borderRadius: '24px', position: 'relative', padding: '40px 24px', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ position: 'absolute', top: '20px', left: '20px', background: 'rgba(0,0,0,0.3)', borderRadius: '20px', padding: '6px 16px', backdropFilter: 'blur(10px)' }}>
              <span style={{ color: 'white', fontSize: '0.85rem', fontWeight: 'bold' }}>Rodada {currentRound}/{maxRounds}</span>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '16px' }}>
              <PlayerAvatar avatar={describerPlayer?.avatar} size="5rem" />
              <h1 style={{ fontSize: '2.5rem', fontWeight: '950', color: 'white', textShadow: '0 4px 20px rgba(0,0,0,0.3)', margin: 0 }}>
                {describerPlayer?.name}
              </h1>
              <p style={{ fontSize: '1.3rem', fontWeight: '700', color: 'rgba(255,255,255,0.9)', margin: 0 }}>
                Memorize esta cor!
              </p>
              <p style={{ fontSize: '1rem', fontWeight: '500', color: 'rgba(255,255,255,0.7)', margin: 0 }}>
                Depois descreva verbalmente para os outros jogadores.
              </p>
              {targetColor?.name && (
                <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '16px', padding: '10px 24px', backdropFilter: 'blur(8px)', marginTop: '8px' }}>
                  <span style={{ color: 'white', fontSize: '1.1rem', fontWeight: '800' }}>{targetColor.name}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => setHotseatPhase('pass')}
              style={{ background: 'white', color: '#0d0d13', border: 'none', borderRadius: '30px', padding: '16px 60px', fontSize: '1.2rem', fontWeight: '900', cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,0.25)', width: '100%', maxWidth: '300px' }}
            >
              Entendi! Passar o celular
            </button>
          </div>
        );
      }

      // Phase 2: Pass the phone
      if (hotseatPhase === 'pass') {
        return (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: '#0d0d13', borderRadius: '24px', position: 'relative', padding: '40px 24px', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '24px' }}>
            <PlayerAvatar avatar={currentHotseatPlayer?.avatar} size="5rem" />
            <h2 style={{ fontSize: '2.5rem', fontWeight: '950', color: 'white', margin: 0 }}>
              {currentHotseatPlayer?.name}
            </h2>
            <p style={{ fontSize: '1.2rem', fontWeight: '600', color: 'rgba(255,255,255,0.7)', margin: 0 }}>
              Passe o celular para este jogador.
            </p>
            <p style={{ fontSize: '1rem', fontWeight: '500', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
              Ouça a descrição e tente reproduzir a cor.
            </p>
            <button
              onClick={() => { setHotseatPhase('play'); setTimeLeft(timeLimit); }}
              style={{ background: 'white', color: '#0d0d13', border: 'none', borderRadius: '30px', padding: '16px 60px', fontSize: '1.2rem', fontWeight: '900', cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,0.25)', width: '100%', maxWidth: '300px', marginTop: '20px' }}
            >
              Estou pronto!
            </button>
          </div>
        );
      }

      // Phase 3: Play (sliders)
      return renderSliderScreen(currentHotseatPlayer?.name || '', currentRound, maxRounds, timeLeft, playerColor, hue, saturation, lightness, setHue, setSaturation, setLightness, () => handleHotseatSubmit());
    }

    // ONLINE MODE - DESCRIBER VIEW
    if (isDescriber) {
      const describerPlayer = players.find(p => p.id === playerId);
      return (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: targetHSL, borderRadius: '24px', position: 'relative', padding: '40px 24px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ position: 'absolute', top: '20px', left: '20px', background: 'rgba(0,0,0,0.3)', borderRadius: '20px', padding: '6px 16px', backdropFilter: 'blur(10px)' }}>
            <span style={{ color: 'white', fontSize: '0.85rem', fontWeight: 'bold' }}>Rodada {currentRound}/{maxRounds}</span>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '16px' }}>
            <PlayerAvatar avatar={describerPlayer?.avatar} size="5rem" />
            <h1 style={{ fontSize: '2.5rem', fontWeight: '950', color: 'white', textShadow: '0 4px 20px rgba(0,0,0,0.3)', margin: 0 }}>
              Você é o Descritor!
            </h1>
            <p style={{ fontSize: '1.2rem', fontWeight: '600', color: 'rgba(255,255,255,0.85)', margin: 0 }}>
              Descreva esta cor verbalmente para os outros jogadores.
            </p>
            {targetColor?.name && (
              <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '16px', padding: '10px 24px', backdropFilter: 'blur(8px)', marginTop: '8px' }}>
                <span style={{ color: 'white', fontSize: '1.1rem', fontWeight: '800' }}>{targetColor.name}</span>
              </div>
            )}
          </div>

          {/* Waiting indicator */}
          <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '20px', padding: '12px 24px', backdropFilter: 'blur(8px)' }}>
            <span style={{ color: 'white', fontSize: '0.95rem', fontWeight: '700' }}>
              Aguardando jogadores... ({Object.keys(state.colormatchSubmissions || {}).length}/{players.length - 1})
            </span>
          </div>
        </div>
      );
    }

    // ONLINE MODE - PLAYER SLIDER VIEW
    if (hasSubmitted) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: playerColor, borderRadius: '24px', position: 'relative', padding: '40px 24px', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '20px' }}>
          <span style={{ fontSize: '4rem' }}>✅</span>
          <h2 style={{ fontSize: '2rem', fontWeight: '950', color: 'white', textShadow: '0 4px 12px rgba(0,0,0,0.3)', margin: 0 }}>Cor Enviada!</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', fontWeight: '600' }}>Aguardando os outros jogadores...</p>
        </div>
      );
    }

    const localPlayer = players.find(p => p.id === playerId);
    return renderSliderScreen(localPlayer?.name || '', currentRound, maxRounds, timeLeft, playerColor, hue, saturation, lightness, setHue, setSaturation, setLightness, handleSubmit);
  }

  // ========== REVEAL SCREEN ==========
  if (status === 'colormatch_reveal') {
    const leaderboard = state.colormatchRoundLeaderboard || [];
    const submissions = state.colormatchSubmissions || {};

    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: '#0d0d13', backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '24px 24px', borderRadius: '24px', padding: '30px 20px', alignItems: 'center', gap: '20px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', width: '100%' }}>
          <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Rodada {currentRound}/{maxRounds}</span>
          <h2 style={{ fontSize: '2rem', fontWeight: '950', color: 'white', margin: '4px 0 0 0' }}>Resultados</h2>
        </div>

        {/* Target Color Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '100%' }}>
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Cor Original</span>
          <div style={{ width: '100%', height: '80px', background: targetHSL, borderRadius: '20px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }} />
          {targetColor?.name && <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', fontWeight: '700' }}>{targetColor.name}</span>}
        </div>

        {/* Player Results */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {leaderboard.map((entry, idx) => {
            const sub = submissions[entry.playerId];
            const subColor = sub ? `hsl(${sub.h}, ${sub.s}%, ${sub.l}%)` : '#333';
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '';

            return (
              <div key={entry.playerId} style={{ background: '#151324', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '20px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Player info row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <PlayerAvatar avatar={entry.avatar} size="1.8rem" />
                    <div>
                      <span style={{ color: 'white', fontWeight: '800', fontSize: '1.1rem' }}>{medal} {entry.name}</span>
                      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: '600' }}>Total: {entry.score.toFixed(1)} pts</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '2rem', fontWeight: '950', color: entry.scoreThisRound >= 90 ? '#00f5d4' : entry.scoreThisRound >= 70 ? '#ffd166' : '#ff6b6b' }}>
                      <AnimatedScore value={entry.scoreThisRound} />
                    </span>
                  </div>
                </div>

                {/* Side by side color comparison */}
                <div style={{ display: 'flex', gap: 0, borderRadius: '14px', overflow: 'hidden', height: '48px' }}>
                  <div style={{ flex: 1, background: targetHSL, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.05em', textShadow: '0 1px 3px rgba(0,0,0,0.4)' }}>Original</span>
                  </div>
                  <div style={{ flex: 1, background: subColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: '800', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.05em', textShadow: '0 1px 3px rgba(0,0,0,0.4)' }}>Sua Cor</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Next Round / End Game Button */}
        {isHost && (
          <button
            onClick={() => syncService.advanceColorMatchRound()}
            style={{ background: 'white', color: '#0d0d13', border: 'none', borderRadius: '30px', padding: '16px 40px', fontSize: '1.15rem', fontWeight: '900', cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', width: '100%', maxWidth: '340px', marginTop: '8px' }}
          >
            {currentRound >= maxRounds ? 'Ver Resultado Final' : 'Próxima Rodada'}
          </button>
        )}
      </div>
    );
  }

  // ========== GAME OVER SCREEN ==========
  if (status === 'colormatch_gameover') {
    const sortedPlayers = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));
    const podium = sortedPlayers.slice(0, 3);
    const PODIUM_COLORS = ['#ffd166', '#c0c0c0', '#cd7f32'];
    const PODIUM_MEDALS = ['🥇', '🥈', '🥉'];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: '#0d0d13', backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '24px 24px', borderRadius: '24px', padding: '40px 20px', alignItems: 'center', gap: '24px', overflowY: 'auto' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '950', color: 'white', margin: 0, textAlign: 'center' }}>
          🎨 Resultado Final
        </h1>

        {/* Podium */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '12px', width: '100%', marginTop: '10px' }}>
          {[1, 0, 2].map((podIdx) => {
            const p = podium[podIdx];
            if (!p) return null;
            const heights = ['160px', '120px', '100px'];
            return (
              <div key={p.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
                <PlayerAvatar avatar={p.avatar} size="3rem" />
                <span style={{ color: 'white', fontWeight: '900', fontSize: '0.95rem', textAlign: 'center', maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                <div style={{ width: '100%', height: heights[podIdx], background: `linear-gradient(180deg, ${PODIUM_COLORS[podIdx]} 0%, rgba(0,0,0,0.3) 100%)`, borderRadius: '16px 16px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '1.5rem' }}>{PODIUM_MEDALS[podIdx]}</span>
                  <span style={{ color: '#0d0d13', fontWeight: '950', fontSize: '1.3rem' }}>{(p.score || 0).toFixed(1)}</span>
                  <span style={{ color: 'rgba(0,0,0,0.5)', fontWeight: '700', fontSize: '0.7rem', textTransform: 'uppercase' }}>pontos</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Full Rankings */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          {sortedPlayers.map((p, idx) => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#151324', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontWeight: '900', fontSize: '1rem', width: '24px' }}>{idx + 1}</span>
                <PlayerAvatar avatar={p.avatar} size="1.5rem" />
                <span style={{ color: 'white', fontWeight: '800', fontSize: '1rem' }}>{p.name}</span>
              </div>
              <span style={{ color: idx === 0 ? '#ffd166' : 'white', fontWeight: '950', fontSize: '1.2rem' }}>{(p.score || 0).toFixed(1)}</span>
            </div>
          ))}
        </div>

        {/* Play Again */}
        {isHost && (
          <button
            onClick={() => syncService.backToLobby()}
            style={{ background: 'white', color: '#0d0d13', border: 'none', borderRadius: '30px', padding: '16px 40px', fontSize: '1.25rem', fontWeight: '900', cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', width: '100%', maxWidth: '340px', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            JOGAR NOVAMENTE ↻
          </button>
        )}
      </div>
    );
  }

  return <div style={{ color: 'white', padding: '40px', textAlign: 'center' }}>Carregando Color Match...</div>;
};

// ===== SLIDER SCREEN COMPONENT =====
function renderSliderScreen(
  _playerName: string,
  currentRound: number,
  maxRounds: number,
  timeLeft: number,
  playerColor: string,
  hue: number,
  saturation: number,
  lightness: number,
  setHue: (v: number) => void,
  setSaturation: (v: number) => void,
  setLightness: (v: number) => void,
  onSubmit: () => void
) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', borderRadius: '24px', overflow: 'hidden', position: 'relative' }}>
      {/* Color Preview (takes most of screen) */}
      <div style={{ flex: 1, background: playerColor, position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '20px' }}>
        {/* Round badge */}
        <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '16px', padding: '6px 14px', backdropFilter: 'blur(10px)' }}>
          <span style={{ color: 'white', fontSize: '0.8rem', fontWeight: 'bold' }}>Rodada {currentRound}/{maxRounds}</span>
        </div>

        {/* Timer badge */}
        <div style={{ background: timeLeft <= 10 ? 'rgba(255,0,0,0.4)' : 'rgba(0,0,0,0.25)', borderRadius: '16px', padding: '6px 14px', backdropFilter: 'blur(10px)', transition: 'background 0.3s ease' }}>
          <span style={{ color: 'white', fontSize: '0.9rem', fontWeight: '900', fontFamily: 'monospace' }}>{timeLeft}s</span>
        </div>
      </div>

      {/* Controls Panel */}
      <div style={{ background: '#0d0d13', padding: '24px 20px 32px 20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Hue Slider */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Matiz</span>
            <span style={{ color: 'white', fontWeight: '900', fontSize: '0.85rem', fontFamily: 'monospace' }}>{hue}°</span>
          </div>
          <input
            type="range"
            min="0"
            max="360"
            value={hue}
            onChange={e => setHue(parseInt(e.target.value))}
            style={{
              width: '100%',
              height: '36px',
              borderRadius: '18px',
              appearance: 'none',
              WebkitAppearance: 'none',
              background: 'linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))',
              outline: 'none',
              cursor: 'pointer'
            }}
            className="colormatch-slider"
          />
        </div>

        {/* Saturation Slider */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Saturação</span>
            <span style={{ color: 'white', fontWeight: '900', fontSize: '0.85rem', fontFamily: 'monospace' }}>{saturation}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={saturation}
            onChange={e => setSaturation(parseInt(e.target.value))}
            style={{
              width: '100%',
              height: '36px',
              borderRadius: '18px',
              appearance: 'none',
              WebkitAppearance: 'none',
              background: `linear-gradient(to right, hsl(${hue},0%,${lightness}%), hsl(${hue},100%,${lightness}%))`,
              outline: 'none',
              cursor: 'pointer'
            }}
            className="colormatch-slider"
          />
        </div>

        {/* Lightness Slider */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Luminosidade</span>
            <span style={{ color: 'white', fontWeight: '900', fontSize: '0.85rem', fontFamily: 'monospace' }}>{lightness}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={lightness}
            onChange={e => setLightness(parseInt(e.target.value))}
            style={{
              width: '100%',
              height: '36px',
              borderRadius: '18px',
              appearance: 'none',
              WebkitAppearance: 'none',
              background: `linear-gradient(to right, hsl(${hue},${saturation}%,0%), hsl(${hue},${saturation}%,50%), hsl(${hue},${saturation}%,100%))`,
              outline: 'none',
              cursor: 'pointer'
            }}
            className="colormatch-slider"
          />
        </div>

        {/* Submit Button */}
        <button
          onClick={onSubmit}
          style={{ background: 'white', color: '#0d0d13', border: 'none', borderRadius: '30px', padding: '14px', fontSize: '1.1rem', fontWeight: '900', cursor: 'pointer', boxShadow: '0 6px 20px rgba(0,0,0,0.25)', marginTop: '4px' }}
        >
          Enviar Cor
        </button>
      </div>
    </div>
  );
}
