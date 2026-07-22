import React, { useState, useEffect } from 'react';
import { syncService } from '../../core/services/syncService';
import type { GameState } from '../../core/services/syncService';
import { Check, X, Trophy, Timer, RefreshCw, LogOut } from 'lucide-react';
import { PlayerAvatar } from '../../components/PlayerAvatar';

interface QuemSouEuGameProps {
  state: GameState;
  playerId: string;
}

export const QuemSouEuGame: React.FC<QuemSouEuGameProps> = ({ state, playerId }) => {
  const { players, settings, status } = state;
  const localPlayer = players.find(p => p.id === playerId);
  const activePlayer = state.isHotseat ? (players[state.hotseatCurrentPlayerIdx || 0] || localPlayer) : localPlayer;
  const isHost = localPlayer?.isHost || false;

  // Local countdown timer (5 seconds)
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (status === 'quemsoueu_countdown') {
      setCountdown(5);
      const interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            if (isHost) {
              syncService.setQuemSouEuStatus('quemsoueu_round');
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    } else if (status === 'quemsoueu_round' && state.isHotseat && state.hotseatStep === 'reveal_info') {
      setCountdown(5);
      const interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            syncService.setHotseatStep('active_play');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status, state.isHotseat, state.hotseatStep, state.quemsoueuCurrentRound, isHost]);

  // Handle local choices
  const handleChoice = (choice: 'correct' | 'wrong') => {
    if (state.isHotseat) {
      syncService.submitHotseatQuemSouEuChoice(choice);
    } else {
      syncService.setPlayerQuemSouEuChoice(choice);
    }
  };

  // Host Action: End Round
  const handleEndRound = () => {
    syncService.endQuemSouEuRound();
  };

  // Host Action: Advance Round
  const handleAdvanceRound = () => {
    if (state.isHotseat) {
      syncService.advanceHotseatQuemSouEuRound();
    } else {
      syncService.advanceQuemSouEuRound();
    }
  };

  // Host Action: End Game
  const handleEndGame = () => {
    syncService.finishQuemSouEuGame();
  };

  // Host Action: Reset Game
  const handleResetGame = () => {
    syncService.resetQuemSouEuGame();
  };

  // 1. COUNTDOWN VIEW
  if (status === 'quemsoueu_countdown') {
    return (
      <div style={styles.countdownScreen}>
        <div style={styles.countdownIconWrapper}>
          <Timer size={40} className="glow-icon" style={{ color: 'var(--accent)' }} />
        </div>
        <h2 style={styles.countdownTitle}>Coloque na testa!</h2>
        <p style={styles.countdownSubtitle}>Gire a tela e posicione o celular na testa.</p>
        
        <div style={styles.countdownNumberContainer}>
          <span key={countdown} style={styles.countdownText} className="countdown-pulse">
            {countdown}
          </span>
        </div>
      </div>
    );
  }

  // 2. ACTIVE ROUND VIEW
  if (status === 'quemsoueu_round') {
    if (state.isHotseat) {
      if (state.hotseatStep === 'pass_to_player') {
        return (
          <div style={styles.countdownScreen}>
            <div style={styles.countdownIconWrapper}>
              <Timer size={40} className="glow-icon" style={{ color: 'var(--accent)' }} />
            </div>
            <span style={styles.badge}>Passa o Celular 📱</span>
            <h2 style={{ ...styles.countdownTitle, marginTop: '20px' }}>Passe para {activePlayer?.name}</h2>
            <p style={{ ...styles.countdownSubtitle, maxWidth: '280px', margin: '8px auto 24px auto' }}>
              Entregue o celular para {activePlayer?.name}. Quando estiver pronto para colocar na testa, clique em Revelar.
            </p>
            <button 
              onClick={() => {
                syncService.setHotseatStep('reveal_info');
              }} 
              className="btn-primary"
              style={{ padding: '12px 24px' }}
            >
              Revelar
            </button>
          </div>
        );
      }

      if (state.hotseatStep === 'reveal_info') {
        return (
          <div style={styles.countdownScreen}>
            <div style={styles.countdownIconWrapper}>
              <Timer size={40} className="glow-icon" style={{ color: 'var(--accent)' }} />
            </div>
            <h2 style={styles.countdownTitle}>Coloque na testa!</h2>
            <p style={{ ...styles.countdownSubtitle, maxWidth: '280px', margin: '8px auto 24px auto' }}>
              Entregue o celular para os outros jogadores e coloque-o na sua testa.
            </p>
            <div style={styles.countdownNumberContainer}>
              <span key={countdown} style={styles.countdownText} className="countdown-pulse">
                {countdown}
              </span>
            </div>
          </div>
        );
      }
    }

    const hasChosen = localPlayer?.quemsoueuChoice !== null && localPlayer?.quemsoueuChoice !== undefined;
    const choice = localPlayer?.quemsoueuChoice;

    if (hasChosen) {
      return (
        <div style={styles.choiceConfirmedScreen}>
          {choice === 'correct' ? (
            <div style={styles.confirmationCard} className="glass-panel">
              <div style={{ ...styles.choiceIconCircle, background: 'rgba(76, 201, 240, 0.15)', borderColor: 'var(--success)' }}>
                <Check size={48} color="var(--success)" />
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: '900', color: 'white', marginTop: '16px' }}>Você acertou!</h2>
              <p style={{ fontSize: '1.2rem', color: 'var(--accent)', fontWeight: 'bold', marginTop: '8px' }}>+1 ponto garantido</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '16px' }}>
                Aguardando o Host finalizar a rodada...
              </p>
            </div>
          ) : (
            <div style={styles.confirmationCard} className="glass-panel">
              <div style={{ ...styles.choiceIconCircle, background: 'rgba(255, 0, 110, 0.15)', borderColor: 'var(--danger)' }}>
                <X size={48} color="var(--danger)" />
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: '900', color: 'white', marginTop: '16px' }}>Você errou.</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '16px' }}>
                Fica para a próxima! Aguardando o Host finalizar a rodada...
              </p>
            </div>
          )}

          {isHost && (
            <button onClick={handleEndRound} className="btn-primary" style={styles.floatingHostBtn}>
              Finalizar Rodada
            </button>
          )}
        </div>
      );
    }

    return (
      <div style={styles.roundScreen} className="quemsoueu-forehead-layout">
        {/* Floating Host Controls */}
        {isHost && (
          <div style={styles.hostFloatHeader}>
            <button onClick={handleEndRound} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              Finalizar Rodada
            </button>
          </div>
        )}

        {/* Word Display Block - Rotated 90deg on mobile portrait via responsive CSS classes */}
        <div style={styles.wordDisplayArea}>
          <div style={styles.wordTextWrapper} className="forehead-word-display">
            <span style={styles.categoryBadge}>{settings.category}</span>
            <h1 style={styles.wordText}>
              {localPlayer?.quemsoueuWord?.toUpperCase() || 'NENHUMA'}
            </h1>
            <span style={styles.testaPrompt}>NÃO OLHE A TELA! COLOQUE NA TESTA</span>
          </div>
        </div>

        {/* Decision Buttons */}
        <div style={styles.decisionControls}>
          <button 
            onClick={() => handleChoice('wrong')} 
            className="btn-secondary" 
            style={{ ...styles.decisionBtn, borderColor: 'var(--danger)' }}
          >
            <X size={24} color="var(--danger)" style={{ marginRight: '8px' }} /> ERREI
          </button>
          <button 
            onClick={() => handleChoice('correct')} 
            className="btn-primary" 
            style={{ ...styles.decisionBtn, background: 'linear-gradient(135deg, #00f5d4 0%, #00bbf9 100%)', boxShadow: '0 6px 0 #0096c7' }}
          >
            <Check size={24} color="white" style={{ marginRight: '8px' }} /> ACERTEI
          </button>
        </div>
      </div>
    );
  }

  // 3. ROUND RESULTS VIEW
  if (status === 'quemsoueu_results') {
    // Sort players by score
    const sortedPlayers = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));

    return (
      <div style={styles.resultsScreen}>
        <div style={styles.resultsHeader}>
          <span style={styles.badge}>Rodada {state.quemsoueuCurrentRound}</span>
          <h2 style={styles.title}>Resultados da Rodada</h2>
          <p style={styles.subtitle}>Confira quem acertou a palavra!</p>
        </div>

        {/* Player Words Tally */}
        <div style={styles.tallyList} className="glass-panel">
          {players.map(p => {
            const gotCorrect = p.quemsoueuChoice === 'correct';
            return (
              <div key={p.id} style={styles.tallyItem}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <PlayerAvatar avatar={p.avatar} size="1.4rem" />
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={styles.playerName}>{p.name}</span>
                    <span style={styles.wordReceived}>Palavra: <strong>{p.quemsoueuWord}</strong></span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {gotCorrect ? (
                    <span style={{ ...styles.badgeResult, background: 'rgba(76, 201, 240, 0.15)', color: 'var(--success)' }}>
                      <Check size={14} style={{ marginRight: '4px' }} /> Acertou
                    </span>
                  ) : (
                    <span style={{ ...styles.badgeResult, background: 'rgba(255, 0, 110, 0.15)', color: 'var(--danger)' }}>
                      <X size={14} style={{ marginRight: '4px' }} /> Errou
                    </span>
                  )}
                  <span style={styles.scoreText}>{p.score || 0} pts</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Leaderboard Section */}
        <div style={{ ...styles.resultsHeader, marginTop: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white' }}>Placar Geral</h3>
        </div>

        <div style={styles.leaderboardList}>
          {sortedPlayers.map((p, idx) => (
            <div key={p.id} style={styles.leaderboardItem} className="glass-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={styles.rankBadge}>
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}º`}
                </span>
                <PlayerAvatar avatar={p.avatar} size="1.2rem" />
                <span style={styles.playerName}>{p.name}</span>
              </div>
              <span style={styles.leaderboardScore}>{p.score || 0} pontos</span>
            </div>
          ))}
        </div>

        {/* Host Controls */}
        {isHost && (
          <div style={styles.hostActionArea}>
            <button onClick={handleEndGame} className="btn-secondary" style={{ flex: 1 }}>
              Encerrar Partida
            </button>
            <button onClick={handleAdvanceRound} className="btn-primary" style={{ flex: 2 }}>
              Próxima Rodada
            </button>
          </div>
        )}
      </div>
    );
  }

  // 4. GAME OVER (FINAL PODIUM) VIEW
  if (status === 'quemsoueu_gameover') {
    const sorted = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));
    const firstPlace = sorted[0];
    const secondPlace = sorted[1];
    const thirdPlace = sorted[2];

    return (
      <div style={styles.gameOverScreen}>
        <div style={styles.resultsHeader}>
          <Trophy size={48} color="var(--accent-gold)" className="glow-icon" style={{ margin: '0 auto 12px auto' }} />
          <h2 style={styles.title}>Fim de Jogo!</h2>
          <p style={styles.subtitle}>Parabéns aos vencedores da partida!</p>
        </div>

        {/* Podium Display */}
        <div style={styles.podiumContainer}>
          {/* 2nd Place */}
          {secondPlace && (
            <div style={{ ...styles.podiumColumn, height: '120px' }} className="glass-panel">
              <PlayerAvatar avatar={secondPlace.avatar} size="1.8rem" />
              <span style={styles.podiumName}>{secondPlace.name}</span>
              <span style={styles.podiumScore}>{secondPlace.score || 0} pts</span>
              <div style={{ ...styles.podiumBase, background: '#a2a2a2', height: '40px' }}>2º</div>
            </div>
          )}

          {/* 1st Place */}
          {firstPlace && (
            <div style={{ ...styles.podiumColumn, height: '150px', transform: 'scale(1.05)' }} className="glass-panel">
              <PlayerAvatar avatar={firstPlace.avatar} size="2.5rem" />
              <span style={{ ...styles.podiumName, fontWeight: '900' }}>{firstPlace.name}</span>
              <span style={{ ...styles.podiumScore, color: 'var(--accent)' }}>{firstPlace.score || 0} pts</span>
              <div style={{ ...styles.podiumBase, background: 'gold', height: '60px' }}>1º</div>
            </div>
          )}

          {/* 3rd Place */}
          {thirdPlace && (
            <div style={{ ...styles.podiumColumn, height: '100px' }} className="glass-panel">
              <PlayerAvatar avatar={thirdPlace.avatar} size="1.6rem" />
              <span style={styles.podiumName}>{thirdPlace.name}</span>
              <span style={styles.podiumScore}>{thirdPlace.score || 0} pts</span>
              <div style={{ ...styles.podiumBase, background: '#cd7f32', height: '30px' }}>3º</div>
            </div>
          )}
        </div>

        {/* Full Leaderboard Table */}
        <div style={{ ...styles.resultsHeader, marginTop: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white' }}>Classificação Completa</h3>
        </div>

        <div style={styles.tallyList} className="glass-panel">
          {sorted.map((p, idx) => (
            <div key={p.id} style={styles.tallyItem}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontWeight: 'bold', color: 'var(--text-muted)', width: '20px' }}>{idx + 1}º</span>
                <PlayerAvatar avatar={p.avatar} size="1.2rem" />
                <span style={styles.playerName}>{p.name}</span>
              </div>
              <span style={styles.scoreText}>{p.score || 0} pontos</span>
            </div>
          ))}
        </div>

        {/* Host Actions */}
        {(isHost || state.isHotseat) ? (
          <div style={styles.hostActionArea}>
            <button onClick={handleResetGame} className="btn-secondary" style={{ flex: 1 }}>
              <LogOut size={16} style={{ marginRight: '6px' }} /> Voltar às Configurações
            </button>
            <button onClick={handleResetGame} className="btn-primary" style={{ flex: 1.5 }}>
              <RefreshCw size={16} style={{ marginRight: '6px' }} /> Jogar Novamente
            </button>
          </div>
        ) : (
          <div style={{ marginTop: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Aguardando o host iniciar uma nova partida ou retornar...
          </div>
        )}
      </div>
    );
  }

  return null;
};

const styles: Record<string, React.CSSProperties> = {
  countdownScreen: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    flex: 1,
    minHeight: '80vh',
    padding: '24px'
  },
  countdownIconWrapper: {
    width: '80px',
    height: '80px',
    borderRadius: '24px',
    background: 'rgba(255, 190, 11, 0.08)',
    border: '1px solid rgba(255, 190, 11, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px'
  },
  countdownTitle: {
    fontSize: '2rem',
    fontWeight: '900',
    color: 'white',
    marginBottom: '8px'
  },
  countdownSubtitle: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    maxWidth: '280px',
    marginBottom: '40px'
  },
  countdownNumberContainer: {
    height: '180px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  countdownText: {
    fontSize: '8rem',
    fontWeight: '950',
    color: 'var(--accent)',
    textShadow: '0 0 30px var(--accent-glow)'
  },
  roundScreen: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: '82vh',
    position: 'relative'
  },
  hostFloatHeader: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    zIndex: 10
  },
  wordDisplayArea: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  },
  wordTextWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    background: '#04020a',
    border: '3px dashed var(--border-glass)',
    borderRadius: '32px',
    width: '100%',
    minHeight: '260px',
    padding: '24px',
    boxShadow: 'inset 0 0 30px rgba(157, 78, 221, 0.1)'
  },
  categoryBadge: {
    fontSize: '0.85rem',
    fontWeight: '800',
    textTransform: 'uppercase',
    color: 'var(--accent)',
    background: 'rgba(255, 190, 11, 0.1)',
    border: '1px solid rgba(255, 190, 11, 0.2)',
    padding: '6px 16px',
    borderRadius: '99px',
    marginBottom: '20px',
    letterSpacing: '0.1em'
  },
  wordText: {
    fontSize: '3.6rem',
    fontWeight: '950',
    color: 'white',
    lineHeight: '1.2',
    letterSpacing: '-0.02em',
    textShadow: '0 0 20px rgba(255,255,255,0.4)',
    margin: '10px 0'
  },
  testaPrompt: {
    fontSize: '0.75rem',
    fontWeight: '800',
    color: 'var(--text-muted)',
    marginTop: '20px',
    letterSpacing: '0.08em'
  },
  decisionControls: {
    display: 'flex',
    gap: '16px',
    padding: '16px 0',
    marginTop: 'auto'
  },
  decisionBtn: {
    flex: 1,
    height: '60px',
    fontSize: '1.1rem',
    fontWeight: '900',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '18px'
  },
  choiceConfirmedScreen: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    flex: 1,
    minHeight: '75vh',
    padding: '24px'
  },
  confirmationCard: {
    width: '100%',
    maxWidth: '320px',
    padding: '30px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    background: 'var(--bg-card)',
    border: '2px solid var(--border-glass)',
    borderRadius: '28px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
  },
  choiceIconCircle: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    border: '2px solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  floatingHostBtn: {
    marginTop: '32px',
    width: '100%',
    maxWidth: '320px'
  },
  resultsScreen: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    paddingBottom: '40px'
  },
  resultsHeader: {
    textAlign: 'center',
    marginBottom: '20px'
  },
  badge: {
    fontSize: '0.75rem',
    fontWeight: '800',
    textTransform: 'uppercase',
    color: 'var(--primary)',
    background: 'rgba(157, 78, 221, 0.1)',
    border: '1px solid rgba(157, 78, 221, 0.2)',
    padding: '4px 12px',
    borderRadius: '99px',
    letterSpacing: '0.05em'
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '900',
    color: 'white',
    marginTop: '10px'
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    marginTop: '4px'
  },
  tallyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-glass)',
    borderRadius: '20px'
  },
  tallyItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '10px',
    borderBottom: '1px solid rgba(255,255,255,0.05)'
  },
  playerName: {
    fontWeight: '800',
    color: 'white',
    fontSize: '0.95rem'
  },
  wordReceived: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)'
  },
  badgeResult: {
    fontSize: '0.7rem',
    fontWeight: '800',
    padding: '3px 8px',
    borderRadius: '8px',
    display: 'inline-flex',
    alignItems: 'center'
  },
  scoreText: {
    fontWeight: '800',
    color: 'var(--accent)',
    fontSize: '0.9rem'
  },
  leaderboardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '12px'
  },
  leaderboardItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 18px',
    background: 'var(--bg-card)',
    border: '1px solid var(--border-glass)',
    borderRadius: '16px'
  },
  rankBadge: {
    fontSize: '1.1rem',
    fontWeight: 'bold',
    width: '24px'
  },
  leaderboardScore: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: '0.95rem'
  },
  hostActionArea: {
    display: 'flex',
    gap: '12px',
    marginTop: '28px'
  },
  gameOverScreen: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    paddingBottom: '40px'
  },
  podiumContainer: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: '12px',
    marginTop: '30px',
    marginBottom: '20px'
  },
  podiumColumn: {
    flex: 1,
    maxWidth: '100px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '12px 6px',
    borderRadius: '20px 20px 0 0',
    border: '2px solid var(--border-glass)',
    borderBottom: 'none',
    boxShadow: '0 -4px 15px rgba(0,0,0,0.2)'
  },
  podiumAvatar: {
    fontSize: '1.8rem',
    marginBottom: '6px'
  },
  podiumName: {
    fontSize: '0.75rem',
    color: 'white',
    fontWeight: 'bold',
    maxWidth: '85px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    textAlign: 'center'
  },
  podiumScore: {
    fontSize: '0.8rem',
    fontWeight: 'bold',
    color: 'var(--text-secondary)',
    marginBottom: '8px'
  },
  podiumBase: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px 8px 0 0',
    color: 'white',
    fontWeight: '900',
    fontSize: '1.1rem',
    boxShadow: '0 -2px 5px rgba(0,0,0,0.1)'
  }
};
