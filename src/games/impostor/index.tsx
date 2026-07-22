import React, { useState, useEffect } from 'react';
import { syncService } from '../../core/services/syncService';
import type { GameState } from '../../core/services/syncService';
import { Eye, HelpCircle, UserCheck, ShieldAlert, Vote, Award, Play, User, ChevronUp } from 'lucide-react';
import { PlayerAvatar } from '../../components/PlayerAvatar';

const getWordEmoji = (word: string) => {
  const lower = (word || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (lower.includes('pizza')) return '🍕';
  if (lower.includes('cachorro') || lower.includes('cao')) return '🐶';
  if (lower.includes('gato')) return '🐱';
  if (lower.includes('leao')) return '🦁';
  if (lower.includes('carro')) return '🚗';
  if (lower.includes('computador')) return '💻';
  if (lower.includes('futebol')) return '⚽';
  if (lower.includes('musica')) return '🎵';
  if (lower.includes('cinema') || lower.includes('filme')) return '🎬';
  if (lower.includes('aviao')) return '✈️';
  if (lower.includes('maca')) return '🍎';
  if (lower.includes('banana')) return '🍌';
  if (lower.includes('cafe')) return '☕';
  if (lower.includes('livro')) return '📖';
  if (lower.includes('casa')) return '🏠';
  if (lower.includes('praia')) return '🏖️';
  return '🔍';
};

interface ImpostorGameProps {
  state: GameState;
  playerId: string;
}

export const ImpostorGame: React.FC<ImpostorGameProps> = ({ state, playerId }) => {
  const { players, settings, status, winner } = state;
  const localPlayer = players.find(p => p.id === playerId);
  const isHost = localPlayer?.isHost || false;
  // Swipe up reveal states for Hotseat
  const [startY, setStartY] = useState<number | null>(null);
  const [currentY, setCurrentY] = useState<number | null>(null);
  const [isSwipedUp, setIsSwipedUp] = useState(false);
  const [isSwipingDown, setIsSwipingDown] = useState(false);

  // Swipe gesture handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isSwipedUp || isSwipingDown) return;
    setStartY(e.touches[0].clientY);
    setCurrentY(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isSwipedUp || isSwipingDown || startY === null) return;
    const y = e.touches[0].clientY;
    if (y < startY) {
      setCurrentY(y);
    }
  };

  const handleTouchEnd = () => {
    if (isSwipedUp || isSwipingDown || startY === null || currentY === null) return;
    const diff = startY - currentY;
    if (diff > 120) {
      setIsSwipedUp(true);
      if (navigator.vibrate) navigator.vibrate(15);
    }
    setStartY(null);
    setCurrentY(null);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isSwipedUp || isSwipingDown) return;
    setStartY(e.clientY);
    setCurrentY(e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isSwipedUp || isSwipingDown || startY === null) return;
    const y = e.clientY;
    if (y < startY) {
      setCurrentY(y);
    }
  };

  const handleMouseUp = () => {
    if (isSwipedUp || isSwipingDown || startY === null || currentY === null) return;
    const diff = startY - currentY;
    if (diff > 120) {
      setIsSwipedUp(true);
      if (navigator.vibrate) navigator.vibrate(15);
    }
    setStartY(null);
    setCurrentY(null);
  };

  const dragOffset = startY !== null && currentY !== null ? Math.max(0, startY - currentY) : 0;

  // Reset swipe up state on Hotseat turn player changes
  useEffect(() => {
    setIsSwipedUp(false);
    setIsSwipingDown(false);
  }, [state.hotseatCurrentPlayerIdx]);

  // Hotseat Game State Hooks
  const [hotseatGamePhase, setHotseatGamePhase] = useState<'reveal' | 'timer' | 'suspense' | 'voting' | 'results'>('reveal');
  const [hotseatTimerSeconds, setHotseatTimerSeconds] = useState<number>(settings.hotseatImpostorTimeLimit || 240);
  const [isTimerPaused, setIsTimerPaused] = useState<boolean>(false);
  const [selectedVotedPlayerId, setSelectedVotedPlayerId] = useState<string | null>(null);

  // Timer countdown loop
  useEffect(() => {
    if (status !== 'reveal' || !state.isHotseat || hotseatGamePhase !== 'timer' || isTimerPaused) return;

    const interval = setInterval(() => {
      setHotseatTimerSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setHotseatGamePhase('voting');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status, state.isHotseat, hotseatGamePhase, isTimerPaused]);

  // Suspense screen timeout
  useEffect(() => {
    if (hotseatGamePhase === 'suspense') {
      const timer = setTimeout(() => {
        setHotseatGamePhase('results');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [hotseatGamePhase]);

  // Reveal screen hold state
  const [isRevealed, setIsRevealed] = useState(false);

  // Voting state
  const [selectedVotes, setSelectedVotes] = useState<string[]>([]);
  const [confirmed, setConfirmed] = useState(false);

  // Auto-reset component state on status changes
  useEffect(() => {
    if (status === 'reveal') {
      setIsRevealed(false);
      setSelectedVotes([]);
      setConfirmed(false);
      setHotseatGamePhase('reveal');
      setHotseatTimerSeconds(settings.hotseatImpostorTimeLimit || 240);
      setIsTimerPaused(false);
      setSelectedVotedPlayerId(null);
    }
  }, [status, settings.hotseatImpostorTimeLimit]);

  // Reset votes draft on Hotseat turn changes
  useEffect(() => {
    if (state.isHotseat) {
      setSelectedVotes([]);
      setConfirmed(false);
    }
  }, [state.isHotseat, state.hotseatCurrentPlayerIdx, state.hotseatVoterIdx]);

  const handleRevealStart = () => {
    setIsRevealed(true);
  };

  const handleRevealEnd = () => {
    setIsRevealed(false);
  };

  const handleToggleVote = (targetId: string) => {
    if (confirmed) return;
    if (targetId === playerId) return;

    let nextVotes: string[] = [];
    if (selectedVotes.includes(targetId)) {
      nextVotes = selectedVotes.filter(id => id !== targetId);
    } else {
      if (selectedVotes.length < settings.maxImpostors) {
        nextVotes = [...selectedVotes, targetId];
      } else {
        return;
      }
    }
    setSelectedVotes(nextVotes);
    syncService.updateDraftVotes(nextVotes);
  };

  const handleConfirmVotes = () => {
    setConfirmed(true);
    syncService.vote(selectedVotes);
  };

  // Host Action: Start Voting
  const handleStartVoting = () => {
    syncService.startVoting();
  };

  // Host Action: Play Again
  const handlePlayAgain = () => {
    syncService.backToLobby();
  };

  // 1. REVEAL VIEW
  if (status === 'reveal') {
    if (state.isHotseat) {
      const currentIdx = state.hotseatCurrentPlayerIdx || 0;
      const activePlayer = players[currentIdx];
      const isLast = currentIdx === players.length - 1;

      // Base background color selection
      const CARD_COLORS = ['#e76f51', '#2a9d8f', '#9b5de5', '#457b9d', '#e9c46a'];
      const cardBg = CARD_COLORS[currentIdx % CARD_COLORS.length] || '#e76f51';

      // 1.1 TIMER PHASE
      if (hotseatGamePhase === 'timer') {
        const formatTime = (secs: number) => {
          const m = Math.floor(secs / 60).toString().padStart(2, '0');
          const s = (secs % 60).toString().padStart(2, '0');
          return `${m}:${s}`;
        };

        return (
          <div 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              flex: 1, 
              minHeight: '82vh', 
              background: '#0d0d13', 
              backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              borderRadius: '24px', 
              position: 'relative', 
              padding: '40px 24px',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: 'white',
              touchAction: 'none'
            }}
          >
            {/* Top Info Bar */}
            <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
              <div 
                onClick={() => syncService.backToLobby()} 
                style={{ fontSize: '2.5rem', color: 'white', fontWeight: '300', cursor: 'pointer', opacity: 0.8 }}
              >
                &lsaquo;
              </div>
              <div style={{ fontSize: '1.5rem', opacity: 0.8, cursor: 'pointer' }}>ⓘ</div>
            </div>

            {/* Title Logo */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', flex: 1, justifyContent: 'center' }}>
              <h2 style={{ fontSize: '3rem', fontWeight: '900', color: 'white', margin: 0, letterSpacing: '-0.02em', fontFamily: 'Outfit, sans-serif' }}>
                Impostor<span style={{ color: '#ffd166' }}>.</span>
              </h2>

              {/* Huge Timer Digits */}
              <div style={{ fontSize: '6.5rem', fontWeight: '950', fontFamily: 'monospace', letterSpacing: '-0.02em', textShadow: '0 4px 20px rgba(0,0,0,0.3)', margin: '20px 0' }}>
                {formatTime(hotseatTimerSeconds)}
              </div>
            </div>

            {/* Bottom Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', width: '100%', alignItems: 'center', gap: '16px' }}>
              <button 
                onClick={() => setIsTimerPaused(!isTimerPaused)}
                style={{
                  background: 'white',
                  color: '#0d0d13',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '16px 80px',
                  fontSize: '1.25rem',
                  fontWeight: '900',
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
                  width: '100%',
                  maxWidth: '300px'
                }}
              >
                {isTimerPaused ? 'Retomar' : 'Pausar'}
              </button>

              <span 
                onClick={() => setHotseatGamePhase('voting')}
                style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.95rem', cursor: 'pointer', textDecoration: 'underline', fontWeight: 'bold' }}
              >
                Ir para a votação
              </span>
            </div>
          </div>
        );
      }

      // 1.2 SUSPENSE PHASE
      if (hotseatGamePhase === 'suspense') {
        return (
          <div 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              flex: 1, 
              minHeight: '82vh', 
              background: '#0d0d13', 
              backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              borderRadius: '24px', 
              position: 'relative', 
              padding: '40px 24px',
              justifyContent: 'center',
              color: 'white',
              touchAction: 'none'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', paddingLeft: '12px', gap: '30px' }}>
              <h1 style={{ fontSize: '3.8rem', fontWeight: '950', color: 'white', lineHeight: '1.1', textTransform: 'uppercase', margin: 0, letterSpacing: '0.02em' }}>
                O<br />MOMENTO<br />DA VERDADE<br />...
              </h1>
            </div>
          </div>
        );
      }

      // 1.3 VOTING PHASE
      if (hotseatGamePhase === 'voting') {
        return (
          <div 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              flex: 1, 
              minHeight: '82vh', 
              background: '#0d0d13', 
              backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              borderRadius: '24px', 
              position: 'relative', 
              padding: '40px 24px',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: 'white',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{ textAlign: 'center', width: '100%', marginTop: '10px' }}>
              <h2 style={{ fontSize: '2.1rem', fontWeight: '950', color: 'white', margin: '0 0 8px 0' }}>
                Quem é o Impostor?
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.95rem', margin: 0 }}>
                Vote em quem você acha que está fingindo
              </p>
            </div>

            {/* Grid of Players */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%', margin: '30px 0', flex: 1, overflowY: 'auto', padding: '4px' }}>
              {players.map((p, idx) => {
                const isSelected = selectedVotedPlayerId === p.id;
                const CARD_COLORS = ['#e76f51', '#2a9d8f', '#9b5de5', '#457b9d', '#e9c46a'];
                const pColor = CARD_COLORS[idx % CARD_COLORS.length] || '#e76f51';
                return (
                  <div 
                    key={p.id}
                    onClick={() => setSelectedVotedPlayerId(p.id)}
                    style={{
                      background: pColor,
                      borderRadius: '24px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      aspectRatio: '0.85',
                      cursor: 'pointer',
                      border: isSelected ? '5px solid white' : 'none',
                      boxShadow: isSelected ? '0 10px 25px rgba(255,255,255,0.2)' : '0 4px 12px rgba(0,0,0,0.15)',
                      transition: 'all 0.2s ease-out',
                      transform: isSelected ? 'scale(1.03)' : 'scale(1)'
                    }}
                  >
                    <PlayerAvatar avatar={p.avatar} size="5rem" style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))' }} />
                    <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>{p.name}</span>
                  </div>
                );
              })}
            </div>

            {/* Confirm button */}
            <button 
              onClick={() => {
                if (selectedVotedPlayerId) {
                  setHotseatGamePhase('suspense');
                }
              }}
              disabled={!selectedVotedPlayerId}
              className="btn-accent"
              style={{
                width: '100%',
                maxWidth: '340px',
                padding: '16px',
                borderRadius: '30px',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                opacity: selectedVotedPlayerId ? 1 : 0.5,
                cursor: selectedVotedPlayerId ? 'pointer' : 'not-allowed',
                boxShadow: selectedVotedPlayerId ? '0 8px 24px rgba(0,0,0,0.2)' : 'none',
                background: selectedVotedPlayerId ? 'var(--primary)' : 'rgba(255,255,255,0.1)'
              }}
            >
              Confirmar Voto
            </button>
          </div>
        );
      }

      // 1.4 RESULTS PHASE
      if (hotseatGamePhase === 'results') {
        const impostorPlayer = players.find(p => p.role === 'impostor');
        const votedPlayer = players.find(p => p.id === selectedVotedPlayerId);
        const didPlayersWin = selectedVotedPlayerId === impostorPlayer?.id;
        const votedPlayerColor = CARD_COLORS[players.indexOf(votedPlayer || players[0]) % CARD_COLORS.length];

        return (
          <div 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              flex: 1, 
              minHeight: '82vh', 
              background: '#0d0d13', 
              backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              borderRadius: '24px', 
              position: 'relative', 
              padding: '40px 24px',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: 'white',
              overflowY: 'auto'
            }}
          >
            {/* Header Title */}
            <h2 style={{ fontSize: '2.2rem', fontWeight: '950', color: 'white', margin: '10px 0 20px 0' }}>
              Resultados
            </h2>

            {/* Outcome Card */}
            <div 
              style={{
                width: '100%',
                background: '#151324',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '28px',
                padding: '30px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '20px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                flex: 1,
                justifyContent: 'center'
              }}
            >
              <h2 style={{ fontSize: '2rem', fontWeight: '950', color: didPlayersWin ? '#00f5d4' : '#ff0044', margin: 0, textAlign: 'center' }}>
                {didPlayersWin ? 'Jogadores Venceram!' : 'O Impostor Venceu!'}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem', margin: 0, textAlign: 'center' }}>
                {didPlayersWin ? 'O Impostor foi identificado' : 'O Impostor enganou a todos!'}
              </p>

              {/* Identified Voted Player Capsule */}
              <div 
                style={{
                  background: votedPlayerColor,
                  borderRadius: '24px',
                  padding: '20px 30px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                  minWidth: '180px',
                  boxShadow: '0 10px 20px rgba(0,0,0,0.2)'
                }}
              >
                <PlayerAvatar avatar={votedPlayer?.avatar} size="6rem" style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.2))' }} />
                <span style={{ fontSize: '1.5rem', fontWeight: '900', color: 'white' }}>{votedPlayer?.name}</span>
              </div>
            </div>

            {/* Secret Word Panel */}
            <div 
              style={{
                width: '100%',
                background: '#151324',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '20px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                marginTop: '16px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
              }}
            >
              <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Palavra Secreta
              </span>
              <span style={{ fontSize: '2.2rem', fontWeight: '900', color: 'white', textTransform: 'uppercase' }}>
                {impostorPlayer?.word}
              </span>
            </div>

            {/* Reset / Play Again Button */}
            <button 
              onClick={handlePlayAgain}
              className="btn-primary"
              style={{
                width: '100%',
                maxWidth: '340px',
                padding: '16px',
                borderRadius: '30px',
                fontSize: '1.25rem',
                fontWeight: '900',
                background: 'white',
                color: '#0d0d13',
                marginTop: '30px',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              JOGAR NOVAMENTE ↻
            </button>
          </div>
        );
      }

      // 1.5 REVEAL GESTURE PHASE (Default)
      const handleTransitionNext = () => {
        setIsSwipingDown(true);
        if (navigator.vibrate) navigator.vibrate(10);
        setTimeout(() => {
          if (isLast) {
            setHotseatGamePhase('timer');
          } else {
            syncService.nextHotseatTurn();
          }
        }, 300);
      };

      const percent = Math.min(100, (dragOffset / 200) * 100);
      const isDragging = startY !== null;

      // Animation parameters
      const transformValue = isSwipingDown 
        ? 'translateY(0%)'
        : isSwipedUp 
          ? 'translateY(-100%)'
          : `translateY(-${percent}%)`;

      const transitionStyle = isDragging 
        ? 'none' 
        : 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease-out';

      const backScale = isSwipedUp ? 1 : 0.9 + (percent / 100) * 0.1;
      const backOpacity = isSwipedUp ? 1 : (percent / 100);

      return (
        <div 
          style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            flex: 1, 
            minHeight: '82vh', 
            background: '#080612', 
            borderRadius: '24px', 
            position: 'relative', 
            overflow: 'hidden',
            touchAction: 'none',
            userSelect: 'none'
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* BACK OF THE CARD (Revealed underneath) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 24px',
              zIndex: 10,
              opacity: backOpacity,
              transform: `scale(${backScale})`,
              transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease-out',
              pointerEvents: isSwipedUp ? 'auto' : 'none'
            }}
          >
            {activePlayer?.role === 'impostor' ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '20px', textAlign: 'center' }}>
                <span style={{ fontSize: '7rem', filter: 'drop-shadow(0 0 20px rgba(255, 0, 68, 0.5))', display: 'block', animation: 'pulse 2s infinite' }}>🕵️</span>
                <div>
                  <h1 style={{ fontSize: '3.5rem', fontWeight: '950', color: '#ff0044', margin: 0, letterSpacing: '0.05em', textShadow: '0 0 10px rgba(255,0,68,0.3)' }}>
                    IMPOSTOR
                  </h1>
                </div>
                {settings.hasHint && activePlayer.hint && (
                  <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Dica:</span>
                    <span style={{ fontSize: '2rem', color: 'white', fontWeight: '800' }}>{activePlayer.hint}</span>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '20px', textAlign: 'center' }}>
                <span style={{ fontSize: '7rem', filter: 'drop-shadow(0 0 20px rgba(0, 245, 212, 0.4))', display: 'block' }}>
                  {getWordEmoji(activePlayer?.word || '')}
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1.2rem', color: '#00f5d4', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    ✔️ INOCENTE
                  </span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '10px' }}>
                    Palavra:
                  </span>
                  <span style={{ fontSize: '3.5rem', fontWeight: '950', color: 'white', margin: 0, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                    {activePlayer?.word}
                  </span>
                </div>
              </div>
            )}

            <button 
              onClick={handleTransitionNext} 
              className="btn-primary" 
              style={{ width: '100%', maxWidth: '340px', padding: '16px', borderRadius: '30px', fontSize: '1.15rem', fontWeight: 'bold', background: 'white', color: '#080612', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', border: 'none', cursor: 'pointer' }}
            >
              {isLast ? 'Iniciar Partida' : 'Passe para o próximo jogador'}
            </button>
          </div>

          {/* FRONT OF THE CARD (Slides off screen) */}
          <div 
            style={{ 
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex', 
              flexDirection: 'column', 
              background: cardBg, 
              padding: '40px 24px',
              zIndex: 20, 
              transform: transformValue,
              transition: transitionStyle,
              boxShadow: '0 15px 40px rgba(0,0,0,0.5)'
            }}
          >
            {/* Back Navigation Arrow */}
            <div 
              onClick={() => syncService.backToLobby()} 
              style={{ position: 'absolute', top: '20px', left: '20px', fontSize: '2.5rem', color: 'white', fontWeight: '300', cursor: 'pointer', zIndex: 30, opacity: 0.8 }}
            >
              &lsaquo;
            </div>

            {/* Instruction Layout */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, textAlign: 'center', gap: '12px', color: 'white' }}>
              <h2 style={{ fontSize: '3.5rem', fontWeight: '950', color: 'white', margin: '0 0 10px 0', textShadow: '0 4px 10px rgba(0,0,0,0.15)' }}>
                {activePlayer?.name}
              </h2>
              <p style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, opacity: 0.95 }}>É sua vez.</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600', margin: 0, opacity: 0.85 }}>Pegue o celular.</p>
              <p style={{ fontSize: '1rem', fontWeight: '600', margin: '10px 0 0 0', opacity: 0.75 }}>Quando estiver pronto, deslize para cima.</p>
            </div>

            {/* Large Floating Avatar Block */}
            <div 
              style={{ 
                flex: 1.5, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '9.5rem',
                filter: 'drop-shadow(0 15px 30px rgba(0,0,0,0.25))',
                animation: 'float 3s ease-in-out infinite'
              }}
            >
              <PlayerAvatar avatar={activePlayer?.avatar} size="9.5rem" />
            </div>

            {/* Bouncing Seta chevron indicator */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px', color: 'white', opacity: 0.85 }}>
              <ChevronUp size={36} style={{ animation: 'bounce 1.5s infinite' }} />
            </div>
          </div>
        </div>
      );
    }

    // Standard Online Reveal View
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.badge}>{settings.category}</span>
          <h2 style={styles.title}>Revele sua Carta</h2>
          <p style={styles.subtitle}>Mantenha pressionado para ler seu papel em segredo.</p>
        </div>

        <div 
          className={`card-container ${isRevealed ? 'revealed' : ''}`}
          onMouseDown={handleRevealStart}
          onMouseUp={handleRevealEnd}
          onMouseLeave={handleRevealEnd}
          onTouchStart={handleRevealStart}
          onTouchEnd={handleRevealEnd}
          style={styles.cardWrapper}
        >
          <div className="card-inner">
            {/* FRONT OF CARD (Hidden State) */}
            <div className="card-front" style={styles.cardFront}>
              <HelpCircle size={80} color="var(--primary)" style={{ filter: 'drop-shadow(0 0 10px var(--primary-glow))' }} />
              <div>
                <h3 style={styles.cardFrontText}>Gather</h3>
                <p style={styles.cardFrontSub}>Jogo do Impostor</p>
              </div>
            </div>

            {/* BACK OF CARD (Revealed State) */}
            <div className={`card-back ${localPlayer?.role === 'impostor' ? 'impostor' : ''}`} style={styles.cardBack}>
              {localPlayer?.role === 'impostor' ? (
                <>
                  <ShieldAlert size={64} color="#ff3333" />
                  <div style={styles.roleContainer}>
                    <h2 style={{ ...styles.roleTitle, color: '#ff3333' }}>VOCÊ É O IMPOSTOR</h2>
                    {settings.hasHint && localPlayer.hint ? (
                      <div style={styles.hintBox}>
                        <p style={styles.hintLabel}>Dica ({settings.hintDifficulty === 'easy' ? 'Fácil' : settings.hintDifficulty === 'medium' ? 'Média' : 'Difícil'}):</p>
                        <p style={styles.hintText}>{localPlayer.hint}</p>
                      </div>
                    ) : (
                      <p style={styles.roleSub}>Tente se misturar com os inocentes!</p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <UserCheck size={64} color="var(--success)" />
                  <div style={styles.roleContainer}>
                    <h3 style={styles.roleLabel}>Palavra Secreta:</h3>
                    <h1 style={styles.word}>{localPlayer?.word}</h1>
                    <p style={styles.roleSub}>Você é um Inocente. Descubra quem é o impostor!</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div style={styles.footerInstruction}>
          <Eye size={20} />
          <span>Solte para ocultar a carta</span>
        </div>

        {isHost && (
          <button onClick={handleStartVoting} className="btn-primary" style={{ width: '100%', marginTop: '20px' }}>
            <Vote size={20} /> Iniciar Votação
          </button>
        )}
      </div>
    );
  }

  // 2. VOTING VIEW
  if (status === 'voting') {
    if (state.isHotseat) {
      const activeVoter = players[state.hotseatVoterIdx || 0];
      
      if (state.hotseatStep === 'pass_to_player') {
        return (
          <div style={styles.container}>
            <div style={styles.header}>
              <span style={styles.badge}>Passa o Celular 📱</span>
              <h2 style={styles.title}>Vez de votar: {activeVoter?.name}</h2>
              <p style={styles.subtitle}>Passe o aparelho para {activeVoter?.name} escolher quem suspeita.</p>
            </div>
            <div 
              style={{ 
                ...styles.cardWrapper, 
                cursor: 'pointer', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                gap: '16px' 
              }} 
              className="glass-panel" 
              onClick={() => syncService.setHotseatStep('voting_turn')}
            >
              <span style={{ fontSize: '5rem', filter: 'drop-shadow(0 0 15px var(--primary-glow))' }}>🗳️</span>
              <span style={{ color: 'white', fontWeight: '900', fontSize: '1.4rem' }}>{activeVoter?.name}</span>
              <button className="btn-primary" style={{ padding: '12px 24px', pointerEvents: 'none' }}>Escolher Suspeitos</button>
            </div>
          </div>
        );
      }

      // hotseatStep === 'voting_turn'
      return (
        <div style={styles.container}>
          <div style={styles.header}>
            <span style={styles.badge}>Votação Privada 📱</span>
            <h2 style={styles.title}>Voto de {activeVoter?.name}</h2>
            <p style={styles.subtitle}>
              Selecione até {settings.maxImpostors} jogador(es) que você suspeita ser(em) o impostor.
            </p>
          </div>

          <div style={styles.playerList}>
            {players.map(p => {
              const isSelf = p.id === activeVoter?.id;
              const isSelected = selectedVotes.includes(p.id);
              
              return (
                <div 
                  key={p.id}
                  onClick={() => !isSelf && handleToggleVote(p.id)}
                  style={{
                    ...styles.voteItem,
                    borderColor: isSelected ? 'var(--primary)' : 'var(--border-glass)',
                    background: isSelected ? 'rgba(157, 78, 221, 0.15)' : 'var(--bg-card)',
                    opacity: isSelf ? 0.6 : 1,
                    cursor: isSelf ? 'not-allowed' : 'pointer'
                  }}
                >
                  <div style={styles.playerInfo}>
                    <div style={{ ...styles.avatar, background: isSelected ? 'var(--primary)' : 'var(--secondary)', padding: 0, overflow: 'hidden' }}>
                      <PlayerAvatar avatar={p.avatar} size="100%" />
                    </div>
                    <div>
                      <h3 style={styles.playerName}>{p.name} {isSelf && '(Você)'}</h3>
                    </div>
                  </div>
                  <div style={styles.voteStatus}>
                    {isSelected && <span style={styles.votedBadge}>Suspeito</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <button 
            onClick={() => {
              syncService.submitHotseatImpostorVote(activeVoter.id, selectedVotes);
            }}
            disabled={selectedVotes.length === 0}
            className="btn-accent"
            style={{ 
              width: '100%', 
              marginTop: '24px',
              opacity: (selectedVotes.length === 0) ? 0.6 : 1,
              cursor: (selectedVotes.length === 0) ? 'not-allowed' : 'pointer'
            }}
          >
            Confirmar Voto
          </button>
        </div>
      );
    }

    // Standard Online Voting View
    const confirmedCount = players.filter(p => p.hasConfirmedVotes).length;

    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Votação</h2>
          <p style={styles.subtitle}>
            Selecione até {settings.maxImpostors} jogador(es) que você suspeita ser(em) o impostor.
          </p>
          <div style={styles.progressContainer}>
            <div style={styles.progressBar}>
              <div 
                style={{ 
                  ...styles.progressFill, 
                  width: `${(confirmedCount / players.length) * 100}%` 
                }} 
              />
            </div>
            <span style={styles.progressText}>{confirmedCount} de {players.length} votos confirmados</span>
          </div>
        </div>

        <div style={styles.playerList}>
          {players.map(p => {
            const isSelf = p.id === playerId;
            const isSelected = selectedVotes.includes(p.id);
            
            return (
              <div 
                key={p.id}
                onClick={() => !isSelf && handleToggleVote(p.id)}
                style={{
                  ...styles.voteItem,
                  borderColor: isSelected ? 'var(--primary)' : 'var(--border-glass)',
                  background: isSelected ? 'rgba(157, 78, 221, 0.15)' : 'var(--bg-card)',
                  opacity: isSelf ? 0.6 : 1,
                  cursor: isSelf ? 'not-allowed' : 'pointer'
                }}
              >
                <div style={styles.playerInfo}>
                  <div style={{ ...styles.avatar, background: isSelected ? 'var(--primary)' : 'var(--secondary)', padding: 0, overflow: 'hidden' }}>
                    <PlayerAvatar avatar={p.avatar} size="100%" />
                  </div>
                  <div>
                    <h3 style={styles.playerName}>{p.name} {isSelf && '(Você)'}</h3>
                    {/* Live voters silhouette icons */}
                    {(() => {
                      const votersCount = players.filter(voter => voter.votedFor.includes(p.id)).length;
                      if (votersCount > 0) {
                        return (
                          <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                            {Array.from({ length: votersCount }).map((_, idx) => (
                              <User key={idx} size={16} color="#ff3333" style={{ filter: 'drop-shadow(0 0 4px rgba(255, 51, 85, 0.4))' }} />
                            ))}
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                </div>
                <div style={styles.voteStatus}>
                  {p.hasConfirmedVotes && <span style={styles.confirmedBadge}>Confirmado</span>}
                  {isSelected && <span style={styles.votedBadge}>Suspeito</span>}
                </div>
              </div>
            );
          })}
        </div>

        <button 
          onClick={handleConfirmVotes}
          disabled={confirmed || selectedVotes.length === 0}
          className="btn-accent"
          style={{ 
            width: '100%', 
            marginTop: '24px',
            opacity: (confirmed || selectedVotes.length === 0) ? 0.6 : 1,
            cursor: (confirmed || selectedVotes.length === 0) ? 'not-allowed' : 'pointer'
          }}
        >
          {confirmed ? 'Aguardando outros jogadores...' : 'Confirmar Votos'}
        </button>
      </div>
    );
  }

  // 3. RESULTS VIEW
  if (status === 'results') {
    const impostors = players.filter(p => p.role === 'impostor');
    const won = winner === 'innocent';

    return (
      <div style={{ ...styles.container, paddingBottom: isHost ? '110px' : '24px' }}>
        <div style={{ ...styles.header, marginBottom: '30px' }}>
          <Award size={64} color={won ? 'var(--success)' : 'var(--accent)'} style={{ margin: '0 auto 16px', filter: `drop-shadow(0 0 15px ${won ? 'var(--success)' : 'var(--accent)'})` }} />
          <h1 style={{ ...styles.resultTitle, color: won ? 'var(--success)' : 'var(--accent)' }}>
            {won ? 'INOCENTES VENCERAM!' : 'IMPOSTORES VENCERAM!'}
          </h1>
          <p style={styles.subtitle}>
            {won 
              ? 'Os inocentes conseguiram descobrir e votar nos impostores!' 
              : 'Os impostores conseguiram passar despercebidos!'}
          </p>
        </div>

        <div style={styles.cardSection}>
          <h3 style={styles.sectionHeader}>Palavra da Rodada: <span style={{ color: 'var(--success)' }}>{players.find(p => p.role === 'innocent')?.word || ''}</span></h3>
        </div>

        <div style={styles.cardSection}>
          <h3 style={styles.sectionHeader}>Quem eram os Impostores:</h3>
          <div style={styles.impostorList}>
            {impostors.map(imp => (
              <div key={imp.id} style={styles.impostorCard}>
                <PlayerAvatar avatar={imp.avatar} size="3rem" style={{ marginRight: '10px' }} />
                <div>
                  <h4 style={styles.playerName}>{imp.name}</h4>
                  {settings.hasHint && <p style={styles.hintTextSub}>Recebeu dica: "{imp.hint}"</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.cardSection}>
          <h3 style={styles.sectionHeader}>Resultado dos Votos:</h3>
          <div style={styles.votesBreakdown}>
            {players.map(p => (
              <div key={p.id} style={styles.voteBreakdownRow}>
                <div style={styles.playerInfo}>
                  <PlayerAvatar avatar={p.avatar} size="1.8rem" style={{ marginRight: '10px' }} />
                  <span style={{ fontWeight: p.role === 'impostor' ? 'bold' : 'normal' }}>
                    {p.name} {p.role === 'impostor' && <span style={{ color: 'var(--accent)', fontSize: '0.8rem' }}>(Impostor)</span>}
                  </span>
                </div>
                <span style={styles.voteCount}>{p.votesReceived} voto(s)</span>
              </div>
            ))}
          </div>
        </div>

        {(isHost || state.isHotseat) ? (
          <div style={styles.floatingFooter}>
            <button onClick={handlePlayAgain} className="btn-primary" style={{ width: '100%' }}>
              <Play size={20} /> Jogar Novamente
            </button>
          </div>
        ) : (
          <p style={styles.waitingHostText}>Aguardando o host iniciar uma nova partida...</p>
        )}
      </div>
    );
  }

  return null;
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px',
    flex: 1,
    width: '100%'
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px',
    width: '100%'
  },
  badge: {
    background: 'rgba(157, 78, 221, 0.2)',
    color: 'var(--primary)',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    display: 'inline-block',
    marginBottom: '10px'
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '800',
    marginBottom: '8px'
  },
  resultTitle: {
    fontSize: '2.2rem',
    fontWeight: '900',
    marginBottom: '8px',
    letterSpacing: '0.02em'
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '0.95rem',
    lineHeight: '1.4'
  },
  cardWrapper: {
    width: '100%',
    maxWidth: '400px',
    marginTop: '20px',
    marginBottom: '20px',
    touchAction: 'none',
    userSelect: 'none'
  },
  cardFront: {
    textAlign: 'center',
    justifyContent: 'center',
    gap: '30px'
  },
  cardFrontText: {
    fontSize: '2.5rem',
    letterSpacing: '0.05em',
    color: 'white',
    textTransform: 'uppercase'
  },
  cardFrontSub: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    marginTop: '5px'
  },
  cardBack: {
    justifyContent: 'center',
    gap: '24px',
    textAlign: 'center'
  },
  roleContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px'
  },
  roleTitle: {
    fontSize: '2.2rem',
    fontWeight: '800'
  },
  roleLabel: {
    color: 'var(--text-secondary)',
    fontSize: '1.1rem',
    fontWeight: '600'
  },
  word: {
    fontSize: '3.2rem',
    color: 'white',
    fontWeight: '900',
    letterSpacing: '0.02em'
  },
  roleSub: {
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    maxWidth: '200px'
  },
  hintBox: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px dashed var(--border-glass)',
    borderRadius: '12px',
    padding: '12px 20px',
    marginTop: '10px',
    width: '100%'
  },
  hintLabel: {
    color: 'var(--text-secondary)',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  hintText: {
    color: 'var(--accent-gold)',
    fontSize: '1.3rem',
    fontWeight: '800',
    marginTop: '4px'
  },
  footerInstruction: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    marginTop: '10px'
  },
  progressContainer: {
    marginTop: '16px',
    width: '100%'
  },
  progressBar: {
    height: '6px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '3px',
    overflow: 'hidden',
    marginBottom: '8px'
  },
  progressFill: {
    height: '100%',
    background: 'var(--primary)',
    borderRadius: '3px',
    transition: 'width 0.4s ease'
  },
  progressText: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)'
  },
  playerList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
    marginTop: '20px',
    maxHeight: '340px',
    overflowY: 'auto',
    paddingRight: '4px'
  },
  voteItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderRadius: '20px',
    border: '1px solid var(--border-glass)',
    transition: 'all 0.2s ease'
  },
  playerInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  avatar: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.4rem',
    fontWeight: 'bold'
  },
  playerName: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: 'white'
  },
  voteStatus: {
    display: 'flex',
    gap: '8px'
  },
  confirmedBadge: {
    background: 'rgba(76, 201, 240, 0.15)',
    color: 'var(--success)',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: '600'
  },
  votedBadge: {
    background: 'rgba(157, 78, 221, 0.25)',
    color: 'var(--primary)',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 'bold'
  },
  cardSection: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border-glass)',
    borderRadius: '16px',
    padding: '16px 20px',
    width: '100%',
    marginBottom: '14px'
  },
  sectionHeader: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    marginBottom: '10px'
  },
  impostorList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  impostorCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 0'
  },
  impostorAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1rem'
  },
  hintTextSub: {
    color: 'var(--accent-gold)',
    fontSize: '0.8rem',
    marginTop: '2px'
  },
  votesBreakdown: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  voteBreakdownRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '4px 0'
  },
  miniAvatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-glass)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.85rem'
  },
  voteCount: {
    fontSize: '0.9rem',
    color: 'var(--accent-gold)',
    fontWeight: 'bold'
  },
  waitingHostText: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    textAlign: 'center',
    marginTop: '20px'
  },
  floatingFooter: {
    position: 'fixed',
    bottom: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    width: '100%',
    maxWidth: '500px',
    background: 'linear-gradient(to top, var(--bg-darker) 70%, rgba(8, 6, 18, 0))',
    padding: '20px 24px 30px',
    boxSizing: 'border-box',
    zIndex: 100,
    display: 'flex',
    justifyContent: 'center'
  }
};
