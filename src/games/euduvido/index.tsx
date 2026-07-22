import React, { useState, useEffect } from 'react';
import { syncService } from '../../core/services/syncService';
import type { GameState } from '../../core/services/syncService';
import { getRandomChallenge } from './challenges';
import { Heart, Award, Check, AlertTriangle, RefreshCw, Play, Eye } from 'lucide-react';
import { PlayerAvatar } from '../../components/PlayerAvatar';

interface EuDuvidoGameProps {
  state: GameState;
  playerId: string;
}

export const EuDuvidoGame: React.FC<EuDuvidoGameProps> = ({ state, playerId }) => {
  const { players, settings, status, euDuvidoChallenge, showRanking, euDuvidoWinnerName } = state;
  const localPlayer = players.find(p => p.id === playerId);
  const isHost = localPlayer?.isHost || false;

  // Selected player IDs to penalize (used in both Hotseat and Online)
  const [penalizedIds, setPenalizedIds] = useState<string[]>([]);
  
  // Animation state for Hotseat Top 10 reveal
  const [visibleItemsCount, setVisibleItemsCount] = useState(0);

  // Staggered reveal animation for Top 10
  useEffect(() => {
    if (state.isHotseat && status === 'reveal_ranking') {
      setVisibleItemsCount(0);
      const interval = setInterval(() => {
        setVisibleItemsCount(prev => {
          if (prev >= 10) {
            clearInterval(interval);
            return 10;
          }
          return prev + 1;
        });
      }, 300);
      return () => clearInterval(interval);
    }
  }, [state.isHotseat, status]);

  // Render lives as heart icons
  const renderHearts = (lives: number) => {
    const hearts = [];
    const max = settings.maxLives || 5;
    for (let i = 0; i < max; i++) {
      hearts.push(
        <Heart 
          key={i} 
          size={18} 
          fill={i < lives ? '#ff3355' : 'none'} 
          color={i < lives ? '#ff3355' : 'rgba(255,255,255,0.15)'} 
          style={{ 
            filter: i < lives ? 'drop-shadow(0 0 4px rgba(255,51,85,0.5))' : 'none',
            margin: '0 1px'
          }} 
        />
      );
    }
    return <div style={styles.heartsRow}>{hearts}</div>;
  };

  const handleTogglePenalize = (id: string) => {
    if (penalizedIds.includes(id)) {
      setPenalizedIds(prev => prev.filter(pId => pId !== id));
    } else {
      setPenalizedIds(prev => [...prev, id]);
    }
  };

  // ==================== 1. HOTSEAT FLOW ====================
  if (state.isHotseat) {
    // A. GAME OVER
    if (status === 'game_over') {
      return (
        <div style={styles.gameContainer}>
          <div style={styles.winCard} className="glass-panel">
            <Award size={80} color="var(--accent-gold)" style={{ filter: 'drop-shadow(0 0 15px rgba(255,190,11,0.5))', marginBottom: '20px' }} />
            <h2 style={{ fontSize: '1.6rem', color: 'white', textTransform: 'uppercase', marginBottom: '6px', fontWeight: '950' }}>Partida Encerrada</h2>
            <span style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '0.05em' }}>🏆 Campeão</span>
            <h1 style={{ fontSize: '2.4rem', color: 'var(--accent-gold)', margin: '12px 0', textShadow: '0 0 10px rgba(255,190,11,0.3)', fontWeight: '950' }}>
              {euDuvidoWinnerName}
            </h1>

            <h3 style={{ color: 'white', fontSize: '1rem', marginTop: '20px', marginBottom: '12px', alignSelf: 'flex-start', fontWeight: '900' }}>Ranking Final</h3>
            <div style={{ ...styles.playerSelectionList, maxHeight: '200px', width: '100%' }}>
              {players.map(p => (
                <div key={p.id} style={styles.playerSelectRow}>
                  <div style={styles.playerSelectInfo}>
                    <PlayerAvatar avatar={p.avatar} size="2rem" />
                    <span style={{ color: 'white', fontWeight: 'bold' }}>{p.name}</span>
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {p.lives && p.lives > 0 ? `${p.lives} Vidas` : 'Eliminado'}
                  </span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => syncService.startHotseatGame()} 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '24px' }}
            >
              <RefreshCw size={20} /> Jogar Novamente
            </button>
          </div>
        </div>
      );
    }

    // B. active_challenge (Pergunta Screen)
    if (status === 'active_challenge' && euDuvidoChallenge) {
      return (
        <div style={styles.gameContainer}>
          <div style={styles.contentArea}>
            <div style={styles.challengeFront} className="glass-panel">
              <span style={styles.categoryBadge}>{euDuvidoChallenge.category}</span>
              <div style={styles.questionContainer}>
                <h3 style={styles.questionSub}>Desafio da Rodada:</h3>
                <h1 style={styles.challengeQuestion}>{euDuvidoChallenge.question}</h1>
              </div>
              <span style={styles.roundIndicator}>
                Rodada {state.euduvidoRound || 1} de {state.euduvidoMaxRounds || 8}
              </span>
            </div>

            <button 
              onClick={() => syncService.startEuDuvidoDiscussion()} 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '24px' }}
            >
              <Play size={20} /> Começar Rodada
            </button>
          </div>
        </div>
      );
    }

    // C. discussion (Discussão Screen)
    if (status === 'discussion' && euDuvidoChallenge) {
      return (
        <div style={styles.gameContainer}>
          <div style={styles.contentArea}>
            <div style={styles.challengeFront} className="glass-panel">
              <span style={styles.categoryBadge}>{euDuvidoChallenge.category}</span>
              <div style={styles.questionContainer}>
                <h3 style={styles.questionSub}>Pergunta na Mesa:</h3>
                <h1 style={{ ...styles.challengeQuestion, color: 'var(--text-secondary)' }}>{euDuvidoChallenge.question}</h1>
              </div>
              <div style={styles.discussionPill}>
                💬 Discutam e tentem adivinhar presencialmente!
              </div>
            </div>

            <button 
              onClick={() => syncService.toggleEuDuvidoRanking(true)} 
              className="btn-accent" 
              style={{ width: '100%', marginTop: '24px' }}
            >
              <Eye size={20} /> Revelar Top 10
            </button>
          </div>
        </div>
      );
    }

    // D. reveal_ranking (Revelação do Top 10 Screen)
    if (status === 'reveal_ranking' && euDuvidoChallenge) {
      return (
        <div style={styles.gameContainer}>
          <div style={styles.contentArea}>
            <div style={{ ...styles.challengeBack, width: '100%' }} className="glass-panel">
              <h3 style={styles.rankingTitle}>Ranking Oficial (Top 10)</h3>
              <div style={styles.rankingList}>
                {euDuvidoChallenge.ranking.map((item, idx) => {
                  const isVisible = idx < visibleItemsCount;
                  return (
                    <div 
                      key={idx} 
                      style={{ 
                        ...styles.rankingItem, 
                        opacity: isVisible ? 1 : 0,
                        transform: isVisible ? 'translateY(0)' : 'translateY(10px)',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <span style={styles.rankingIndex}>{idx + 1}</span>
                      <span style={styles.rankingText}>{item}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button 
              onClick={() => syncService.showPenaltySelection()} 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '20px' }}
            >
              Selecionar Perdedores
            </button>
          </div>
        </div>
      );
    }

    // E. select_penalties (Seleção de perdedores Screen)
    if (status === 'select_penalties') {
      return (
        <div style={styles.gameContainer}>
          <div style={styles.contentArea}>
            <div style={styles.penaltyHeader}>
              <h2 style={{ color: 'white', fontWeight: '950', fontSize: '1.4rem', margin: 0 }}>Quem Perdeu Vida?</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>Toque nos participantes que erraram o desafio nesta rodada.</p>
            </div>

            <div style={styles.playerSelectionList}>
              {players.map(p => {
                const hasLives = (p.lives || 0) > 0;
                const isPenalized = penalizedIds.includes(p.id);
                return (
                  <div 
                    key={p.id}
                    onClick={() => hasLives && handleTogglePenalize(p.id)}
                    style={{
                      ...styles.playerSelectRow,
                      opacity: hasLives ? 1 : 0.4,
                      cursor: hasLives ? 'pointer' : 'not-allowed',
                      borderColor: isPenalized ? 'var(--danger)' : 'var(--border-glass)',
                      background: isPenalized ? 'rgba(255, 0, 85, 0.12)' : 'rgba(255,255,255,0.02)'
                    }}
                  >
                    <div style={styles.playerSelectInfo}>
                      <PlayerAvatar avatar={p.avatar} size="2rem" />
                      <div>
                        <h4 style={styles.playerSelectName}>{p.name}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {hasLives ? `Vidas: ${p.lives}` : 'Eliminado'}
                        </span>
                      </div>
                    </div>
                    {hasLives && (
                      <div style={{
                        ...styles.checkbox,
                        background: isPenalized ? 'var(--danger)' : 'rgba(255,255,255,0.05)',
                        borderColor: isPenalized ? 'var(--danger)' : 'var(--border-glass)'
                      }}>
                        {isPenalized && <Check size={14} color="white" />}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button 
              onClick={() => {
                syncService.applyEuDuvidoPenalties(penalizedIds);
                setPenalizedIds([]);
              }} 
              className="btn-accent" 
              style={{ width: '100%', marginTop: '20px' }}
            >
              Finalizar Rodada
            </button>
          </div>
        </div>
      );
    }

    // F. results (Ranking/Vidas Screen)
    if (status === 'results') {
      return (
        <div style={styles.gameContainer}>
          <div style={styles.contentArea}>
            <div style={styles.resultsOverview}>
              <Award size={48} color="var(--accent)" style={{ marginBottom: '10px' }} />
              <h2 style={{ color: 'white', fontWeight: '950', fontSize: '1.4rem' }}>Resultado Parcial</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Vidas restantes para a próxima rodada:</p>
            </div>

            <div style={styles.playerSelectionList}>
              {players.map(p => {
                const hasLives = (p.lives || 0) > 0;
                return (
                  <div key={p.id} style={{ ...styles.playerSelectRow, opacity: hasLives ? 1 : 0.4 }}>
                    <div style={styles.playerSelectInfo}>
                      <PlayerAvatar avatar={p.avatar} size="2rem" />
                      <div>
                        <h4 style={styles.playerSelectName}>{p.name}</h4>
                        <span style={{ fontSize: '0.75rem', color: hasLives ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>
                          {hasLives ? `Vidas: ${p.lives}` : 'ELIMINADO'}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex' }}>
                      {hasLives ? (
                        Array.from({ length: p.lives || 0 }).map((_, i) => (
                          <span key={i} style={{ fontSize: '1rem', marginRight: '2px' }}>❤️</span>
                        ))
                      ) : (
                        <span style={{ fontSize: '1rem' }}>💀</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button 
              onClick={() => {
                const nextChallenge = getRandomChallenge(settings.category);
                syncService.nextEuDuvidoHotseatRound(nextChallenge);
              }} 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '24px' }}
            >
              Próxima Rodada
            </button>
          </div>
        </div>
      );
    }
  }

  // ==================== 2. ONLINE MULTIPLAYER FLOW ====================
  const isEliminated = localPlayer?.lives === 0;

  const handleConfirmPenalties = () => {
    syncService.applyEuDuvidoPenalties(penalizedIds);
    setPenalizedIds([]); // reset selection
  };

  const handleNextRound = () => {
    const newChallenge = getRandomChallenge(settings.category);
    syncService.startEuDuvidoRound(newChallenge, settings.maxLives || 5);
  };

  const handleRestart = () => {
    syncService.resetEuDuvidoGame();
  };

  if (status === 'game_over') {
    return (
      <div style={styles.gameContainer}>
        <div style={styles.winCard} className="glass-panel">
          <Award size={80} color="var(--accent-gold)" style={{ filter: 'drop-shadow(0 0 15px rgba(255,190,11,0.5))', marginBottom: '20px' }} />
          <h2 style={{ fontSize: '1.8rem', color: 'white', textTransform: 'uppercase', marginBottom: '6px' }}>Partida Encerrada</h2>
          <span style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.85rem', fontWeight: 'bold', letterSpacing: '0.05em' }}>🏆 Vencedor</span>
          <h1 style={{ fontSize: '2.5rem', color: 'var(--accent-gold)', margin: '14px 0', textShadow: '0 0 10px rgba(255,190,11,0.3)' }}>{euDuvidoWinnerName}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '300px', lineHeight: '1.4', marginBottom: '30px' }}>
            Parabéns! Foi o último sobrevivente a restar com vidas na rodada.
          </p>
          {isHost && (
            <button onClick={handleRestart} className="btn-primary" style={{ width: '100%' }}>
              <RefreshCw size={20} /> Jogar Novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      ...styles.gameContainer, 
      background: isEliminated ? 'linear-gradient(180deg, rgba(255,0,80,0.15) 0%, rgba(9,7,20,0) 100%)' : 'none',
      border: isEliminated ? '2px solid rgba(255, 0, 85, 0.3)' : 'none',
      borderRadius: isEliminated ? '24px' : '0px'
    }}>
      {/* LIVES HEADER */}
      <div style={styles.livesHeader}>
        {isEliminated ? (
          <h2 style={styles.eliminatedText}>VOCÊ FOI ELIMINADO</h2>
        ) : (
          <>
            <span style={styles.livesLabel}>Suas Vidas</span>
            {localPlayer && renderHearts(localPlayer.lives || 0)}
          </>
        )}
      </div>

      {/* ACTIVE CHALLENGE SCREEN */}
      {(status === 'active_challenge' || status === 'reveal_ranking') && euDuvidoChallenge && (
        <div style={styles.contentArea}>
          <div className={`card-container ${showRanking ? 'revealed' : ''}`} style={styles.cardWrapper}>
            <div className="card-inner">
              {/* FRONT: Challenge Title (visible to everyone) */}
              <div className="card-front" style={styles.challengeFront}>
                <span style={styles.categoryBadge}>{euDuvidoChallenge.category}</span>
                <div style={styles.questionContainer}>
                  <h3 style={styles.questionSub}>Desafio da Rodada:</h3>
                  <h1 style={styles.challengeQuestion}>{euDuvidoChallenge.question}</h1>
                </div>
                <p style={styles.cardFooterNote}>Reunidos presencialmente para responder</p>
              </div>

              {/* BACK: Ranking Answers (only Host sees actual ranking) */}
              <div className="card-back" style={styles.challengeBack}>
                {isHost ? (
                  <>
                    <h3 style={styles.rankingTitle}>Ranking Oficial (Top 10)</h3>
                    <div style={styles.rankingList}>
                      {euDuvidoChallenge.ranking.map((item, idx) => (
                        <div key={idx} style={styles.rankingItem}>
                          <span style={styles.rankingIndex}>{idx + 1}</span>
                          <span style={styles.rankingText}>{item}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div style={styles.lockedBackContent}>
                    <AlertTriangle size={48} color="var(--accent-gold)" style={{ marginBottom: '12px' }} />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white', marginBottom: '8px' }}>Respostas Ocultas</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
                      Apenas o host visualiza o ranking correto. Responda presencialmente!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action buttons under card */}
          {isHost && (
            <div style={{ marginTop: '20px', width: '100%' }}>
              {!showRanking ? (
                <button onClick={() => syncService.toggleEuDuvidoRanking(true)} className="btn-primary" style={{ width: '100%' }}>
                  Finalizar Rodada
                </button>
              ) : (
                <button onClick={() => syncService.showPenaltySelection()} className="btn-accent" style={{ width: '100%' }}>
                  Continuar
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* SELECT PENALTIES SCREEN (Host chooses who lost) */}
      {status === 'select_penalties' && (
        <div style={styles.contentArea}>
          <div style={styles.penaltyHeader}>
            <h2>Quem Perdeu Vida?</h2>
            <p>Selecione os participantes que erraram o desafio nesta rodada.</p>
          </div>

          {isHost ? (
            <>
              <div style={styles.playerSelectionList}>
                {players.map(p => {
                  const hasLives = (p.lives || 0) > 0;
                  const isPenalized = penalizedIds.includes(p.id);
                  return (
                    <div 
                      key={p.id}
                      onClick={() => hasLives && handleTogglePenalize(p.id)}
                      style={{
                        ...styles.playerSelectRow,
                        opacity: hasLives ? 1 : 0.5,
                        cursor: hasLives ? 'pointer' : 'not-allowed',
                        borderColor: isPenalized ? 'var(--danger)' : 'var(--border-glass)',
                        background: isPenalized ? 'rgba(255, 0, 85, 0.1)' : 'var(--bg-card)'
                      }}
                    >
                      <div style={styles.playerSelectInfo}>
                        <PlayerAvatar avatar={p.avatar} size="2rem" />
                        <div>
                          <h4 style={styles.playerSelectName}>{p.name} {p.id === playerId && '(Você)'}</h4>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {hasLives ? `Vidas: ${p.lives}` : 'Eliminado'}
                          </span>
                        </div>
                      </div>
                      {hasLives && (
                        <div style={{
                          ...styles.checkbox,
                          background: isPenalized ? 'var(--danger)' : 'rgba(255,255,255,0.05)',
                          borderColor: isPenalized ? 'var(--danger)' : 'var(--border-glass)'
                        }}>
                          {isPenalized && <Check size={16} color="white" />}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button 
                onClick={handleConfirmPenalties} 
                className="btn-accent" 
                style={{ width: '100%', marginTop: '20px' }}
              >
                Confirmar Penalidades
              </button>
            </>
          ) : (
            <div style={styles.waitPanel} className="glass-panel">
              <RefreshCw className="spin" size={32} color="var(--primary)" style={{ marginBottom: '12px' }} />
              <h4>O Host está definindo as penalidades...</h4>
              <p>Aguarde enquanto os resultados são inseridos.</p>
            </div>
          )}
        </div>
      )}

      {/* ROUND RESULTS VIEW (Between Rounds) */}
      {status === 'results' && (
        <div style={styles.contentArea}>
          <div style={styles.resultsOverview}>
            <Award size={48} color="var(--accent)" style={{ marginBottom: '10px' }} />
            <h2>Resultado Atualizado</h2>
            <p>Vidas restantes para cada participante:</p>
          </div>

          <div style={styles.playerSelectionList}>
            {players.map(p => {
              const hasLives = (p.lives || 0) > 0;
              return (
                <div key={p.id} style={styles.playerSelectRow}>
                  <div style={styles.playerSelectInfo}>
                    <PlayerAvatar avatar={p.avatar} size="2rem" />
                    <div>
                      <h4 style={styles.playerSelectName}>{p.name}</h4>
                      <span style={{ fontSize: '0.75rem', color: hasLives ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>
                        {hasLives ? `Vidas: ${p.lives}` : 'ELIMINADO'}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex' }}>
                    {hasLives ? (
                      Array.from({ length: p.lives || 0 }).map((_, i) => (
                        <span key={i} style={{ fontSize: '1.1rem', marginRight: '2px' }}>❤️</span>
                      ))
                    ) : (
                      <span style={{ fontSize: '1.1rem' }}>💀</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {isHost && (
            <button 
              onClick={handleNextRound} 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '24px' }}
            >
              Próxima Rodada
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  gameContainer: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    flex: 1,
    padding: '16px 0',
    transition: 'var(--transition-smooth)'
  },
  livesHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '20px',
    textAlign: 'center'
  },
  livesLabel: {
    fontSize: '0.85rem',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--text-muted)',
    marginBottom: '8px'
  },
  heartsRow: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  eliminatedText: {
    color: '#ff3355',
    fontSize: '1.8rem',
    fontWeight: '900',
    letterSpacing: '0.05em',
    textShadow: '0 0 10px rgba(255, 51, 85, 0.4)',
    margin: '10px 0'
  },
  contentArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    flex: 1
  },
  cardWrapper: {
    width: '100%',
    maxWidth: '400px',
    aspectRatio: '3/4.2',
    margin: '0 auto'
  },
  challengeFront: {
    background: 'linear-gradient(135deg, #2b2355 0%, #15102c 100%)',
    border: '4px solid var(--border-glass)',
    borderRadius: '24px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    minHeight: '260px',
    padding: '36px',
    boxShadow: '0 10px 0 rgba(0, 0, 0, 0.25)'
  },
  categoryBadge: {
    background: 'rgba(157, 78, 221, 0.2)',
    color: 'var(--primary)',
    border: '1px solid var(--border-glass-active)',
    padding: '6px 14px',
    borderRadius: '12px',
    fontSize: '0.85rem',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  questionContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: '10px 0'
  },
  questionSub: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    marginBottom: '8px',
    textTransform: 'uppercase',
    fontWeight: 'bold'
  },
  challengeQuestion: {
    fontSize: '1.65rem',
    fontWeight: '800',
    color: 'white',
    lineHeight: '1.3',
    margin: '0 auto',
    maxWidth: '280px'
  },
  cardFooterNote: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
  },
  challengeBack: {
    background: 'linear-gradient(135deg, #231b47 0%, #0d0a1b 100%)',
    border: '4px solid var(--primary)',
    borderRadius: '24px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minHeight: '280px',
    overflowY: 'auto',
    boxShadow: '0 10px 0 rgba(0, 0, 0, 0.25)'
  },
  rankingTitle: {
    fontSize: '1.1rem',
    color: 'var(--accent-gold)',
    marginBottom: '16px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  rankingList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%'
  },
  rankingItem: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-glass)',
    borderRadius: '10px',
    padding: '8px 12px',
    width: '100%'
  },
  rankingIndex: {
    fontWeight: '900',
    fontSize: '0.95rem',
    color: 'var(--primary)',
    marginRight: '12px',
    width: '20px',
    textAlign: 'center'
  },
  rankingText: {
    fontSize: '0.9rem',
    color: 'white',
    fontWeight: '600'
  },
  lockedBackContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
    padding: '20px'
  },
  penaltyHeader: {
    textAlign: 'center',
    marginBottom: '20px'
  },
  playerSelectionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    width: '100%',
    maxHeight: '320px',
    overflowY: 'auto',
    paddingRight: '4px'
  },
  playerSelectRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderRadius: '20px',
    border: '2px solid var(--border-glass)',
    transition: 'all 0.2s ease',
    background: 'var(--bg-card)'
  },
  playerSelectInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  playerSelectAvatar: {
    fontSize: '1.6rem'
  },
  playerSelectName: {
    fontSize: '1.05rem',
    fontWeight: '700',
    color: 'white'
  },
  checkbox: {
    width: '24px',
    height: '24px',
    borderRadius: '8px',
    border: '2px solid var(--border-glass)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease'
  },
  waitPanel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '30px',
    borderRadius: '20px',
    textAlign: 'center',
    width: '100%',
    marginTop: '20px'
  },
  resultsOverview: {
    textAlign: 'center',
    marginBottom: '20px'
  },
  winCard: {
    width: '100%',
    maxWidth: '400px',
    padding: '40px 30px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    margin: '30px auto'
  },
  roundIndicator: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  discussionPill: {
    background: 'rgba(255, 190, 11, 0.1)',
    border: '1px solid rgba(255, 190, 11, 0.2)',
    color: 'var(--accent-gold)',
    padding: '10px 16px',
    borderRadius: '16px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    textAlign: 'center'
  }
};
