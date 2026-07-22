import React, { useState, useEffect, useRef } from 'react';
import { syncService } from '../../core/services/syncService';
import type { GameState } from '../../core/services/syncService';
import { Trophy, RefreshCw, LogOut, Check, X, Timer, TrendingUp, TrendingDown, Minus, Play } from 'lucide-react';
import { PlayerAvatar } from '../../components/PlayerAvatar';

interface QuizRoyaleGameProps {
  state: GameState;
  playerId: string;
}

export const QuizRoyaleGame: React.FC<QuizRoyaleGameProps> = ({ state, playerId }) => {
  const { players, settings, status, quizroyaleCurrentQuestionNum, quizroyaleQuestion } = state;
  const localPlayer = players.find(p => p.id === playerId);
  const isHost = localPlayer?.isHost || false;
  const timeLimit = settings.quizroyaleTimeLimit || 10;
  const totalQuestions = settings.quizroyaleQuestionsCount || 10;

  // Local Countdown Timer
  const [secondsLeft, setSecondsLeft] = useState<number>(timeLimit);
  // Storing rankings before score calculation to show rank shift indicators
  const [prevRanks, setPrevRanks] = useState<Record<string, number>>({});
  // Pre-question 3 seconds countdown
  const [preCountdown, setPreCountdown] = useState<number>(3);
  
  // Hotseat preparation countdown and start time tracking
  const [hotseatCountdown, setHotseatCountdown] = useState<number>(3);
  const [questionStartTime, setQuestionStartTime] = useState<number | null>(null);

  // Keep a ref of isPaused to avoid effect re-triggers on pause change
  const isPausedRef = useRef(!!state.isPaused);
  useEffect(() => {
    isPausedRef.current = !!state.isPaused;
  }, [state.isPaused]);

  // Reset/Start timer when a new question loads
  useEffect(() => {
    if (status === 'quizroyale_round') {
      // Store current ranks before answers tally
      const sorted = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));
      const ranks: Record<string, number> = {};
      sorted.forEach((p, idx) => {
        ranks[p.id] = idx;
      });
      setPrevRanks(ranks);
    }
  }, [status, quizroyaleQuestion?.id]);

  useEffect(() => {
    if (status === 'quizroyale_round') {
      if (state.isHotseat) return;
      setSecondsLeft(timeLimit);

      const interval = setInterval(() => {
        if (isPausedRef.current) return;

        setSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            if (isHost) {
              syncService.revealQuizRoyaleAnswer();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status, quizroyaleQuestion?.id, isHost, timeLimit, state.isHotseat]);

  // Pre-question countdown timer effect
  useEffect(() => {
    if (status === 'quizroyale_countdown') {
      setPreCountdown(3);
      const interval = setInterval(() => {
        if (isPausedRef.current) return;

        setPreCountdown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            if (isHost) {
              syncService.startQuizRoyaleQuestionRound();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status, quizroyaleQuestion?.id, isHost]);

  // Hotseat countdown effect when step is reveal_info
  useEffect(() => {
    if (state.isHotseat && state.hotseatStep === 'reveal_info') {
      setHotseatCountdown(3);
      const interval = setInterval(() => {
        setHotseatCountdown(prev => {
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
  }, [state.isHotseat, state.hotseatStep, state.hotseatCurrentPlayerIdx]);

  // Track the timestamp when the question is displayed
  useEffect(() => {
    if (state.isHotseat && state.hotseatStep === 'active_play') {
      setQuestionStartTime(performance.now());
    } else {
      setQuestionStartTime(null);
    }
  }, [state.isHotseat, state.hotseatStep, state.hotseatCurrentPlayerIdx]);

  // Automated transitions driven by Host client
  useEffect(() => {
    if (!isHost && !state.isHotseat) return;

    if (status === 'quizroyale_reveal') {
      const timer = setTimeout(() => {
        syncService.showQuizRoyaleRanking();
      }, 4000);
      return () => clearTimeout(timer);
    }

    if (status === 'quizroyale_ranking') {
      const timer = setTimeout(() => {
        syncService.advanceQuizRoyaleQuestion();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [status, isHost, state.isHotseat]);

  // Actions
  const handleSelectOption = (option: 'A' | 'B' | 'C' | 'D') => {
    if (status !== 'quizroyale_round') return;
    const currentActivePlayerId = state.isHotseat ? (state.hotseatTurnOrder?.[state.hotseatCurrentPlayerIdx || 0] || playerId) : playerId;
    const activePlayer = players.find(p => p.id === currentActivePlayerId);
    if (activePlayer?.quizroyaleAnswer) return;

    if (state.isHotseat) {
      const elapsedMs = questionStartTime ? (performance.now() - questionStartTime) : 1000;
      syncService.submitHotseatQuizRoyaleAnswer(option, elapsedMs);
    } else {
      syncService.submitQuizRoyaleAnswer(option);
    }
  };

  const handleResetGame = () => {
    syncService.resetQuizRoyaleGame();
  };

  // 0. PRE-QUESTION COUNTDOWN VIEW
  if (status === 'quizroyale_countdown') {
    return (
      <div style={styles.countdownScreen}>
        {state.isPaused && (
          <div style={styles.pauseOverlay} className="glass-panel">
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: '16px' }}>⏸️</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: '900', color: 'white' }}>Partida Pausada</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '8px', maxWidth: '280px', margin: '8px auto 24px auto' }}>
              {isHost ? 'Você pausou o jogo. Clique abaixo ou no topo para continuar.' : 'Aguardando o host despausar a partida para continuar.'}
            </p>
            {isHost && (
              <button 
                onClick={() => syncService.togglePauseGame()} 
                className="btn-primary" 
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontSize: '1rem' }}
              >
                <Play size={18} /> Retomar Partida
              </button>
            )}
          </div>
        )}

        <div style={styles.resultsHeader}>
          <span style={styles.badge}>Prepare-se</span>
          <h3 style={{ ...styles.title, fontSize: '1.3rem', color: 'var(--text-secondary)', marginTop: '16px' }}>
            Pergunta {quizroyaleCurrentQuestionNum} de {totalQuestions}
          </h3>
          <p style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: '1.1rem', marginTop: '6px' }}>
            Tema: {quizroyaleQuestion?.category}
          </p>
        </div>

        <div style={styles.countdownCircleWrapper}>
          <div style={styles.countdownNumber} className="countdown-pulse">
            {preCountdown}
          </div>
        </div>

        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 'auto' }}>
          Responda o mais rápido possível para ganhar mais pontos!
        </div>
      </div>
    );
  }

  // 1. ACTIVE ROUND VIEW
  if (status === 'quizroyale_round') {
    if (state.isHotseat && state.hotseatStep === 'pass_to_player') {
      const activeVoterId = state.hotseatTurnOrder?.[state.hotseatCurrentPlayerIdx || 0] || playerId;
      const activeVoter = players.find(p => p.id === activeVoterId);
      return (
        <div style={styles.countdownScreen}>
          <div style={styles.countdownCircleWrapper}>
            <span style={{ fontSize: '3.5rem' }}>👑</span>
          </div>
          <span style={styles.badge}>Passa o Celular 📱</span>
          <h2 style={{ ...styles.title, fontSize: '1.4rem', marginTop: '20px' }}>Vez de {activeVoter?.name}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '8px', marginBottom: '24px', maxWidth: '300px', textAlign: 'center', lineHeight: '1.4' }}>
            Passe o celular para {activeVoter?.name}. Responda à pergunta em segredo!
          </p>
          <button 
            onClick={() => syncService.setHotseatStep('reveal_info')} 
            className="btn-primary"
            style={{ padding: '12px 24px' }}
          >
            Estou Pronto
          </button>
        </div>
      );
    }

    if (state.isHotseat && state.hotseatStep === 'reveal_info') {
      return (
        <div style={styles.countdownScreen}>
          <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.1em' }}>
            Prepare-se
          </span>
          <div style={styles.countdownCircleWrapper}>
            <span key={hotseatCountdown} style={styles.countdownNumber} className="countdown-pulse">
              {hotseatCountdown}
            </span>
          </div>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            A pergunta já vai aparecer!
          </span>
        </div>
      );
    }

    const currentVoterId = state.isHotseat ? (state.hotseatTurnOrder?.[state.hotseatCurrentPlayerIdx || 0] || playerId) : playerId;
    const currentActivePlayer = players.find(p => p.id === currentVoterId);
    const hasAnswered = !!currentActivePlayer?.quizroyaleAnswer;
    const selectedAnswer = currentActivePlayer?.quizroyaleAnswer;

    return (
      <div style={styles.roundScreen}>
        {state.isPaused && (
          <div style={styles.pauseOverlay} className="glass-panel">
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: '16px' }}>⏸️</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: '900', color: 'white' }}>Partida Pausada</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '8px', maxWidth: '280px', margin: '8px auto 24px auto' }}>
              {isHost ? 'Você pausou o jogo. Clique abaixo ou no topo para continuar.' : 'Aguardando o host despausar a partida para continuar.'}
            </p>
            {isHost && (
              <button 
                onClick={() => syncService.togglePauseGame()} 
                className="btn-primary" 
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontSize: '1rem' }}
              >
                <Play size={18} /> Retomar Partida
              </button>
            )}
          </div>
        )}
        {/* Top Header - Timer & Progress */}
        <div style={styles.topHeader}>
          <div style={styles.questionNumIndicator}>
            Pergunta {quizroyaleCurrentQuestionNum} de {totalQuestions}
          </div>
          
          {state.isHotseat ? (
            <div style={{ ...styles.timerBadge, borderColor: 'var(--primary)', background: 'rgba(157, 78, 221, 0.15)', padding: '6px 14px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '800', color: 'white' }}>📱 Passa o Celular</span>
            </div>
          ) : (
            <div style={{
              ...styles.timerBadge,
              borderColor: secondsLeft <= 3 ? 'var(--danger)' : 'var(--primary)',
              background: secondsLeft <= 3 ? 'rgba(255, 51, 85, 0.15)' : 'rgba(157, 78, 221, 0.15)'
            }}>
              <Timer size={18} style={{ marginRight: '6px', color: secondsLeft <= 3 ? 'var(--danger)' : 'var(--primary)' }} />
              <span style={{ fontSize: '1.2rem', fontWeight: '900', color: secondsLeft <= 3 ? 'var(--danger)' : 'white' }}>
                {secondsLeft}s
              </span>
            </div>
          )}
        </div>

        {/* Question Text */}
        <div style={styles.questionArea} className="glass-panel">
          <span style={styles.categoryLabel}>{quizroyaleQuestion?.category}</span>
          <h2 style={styles.questionText}>{quizroyaleQuestion?.question}</h2>
        </div>

        {/* 4 Giant Option Buttons */}
        <div style={styles.optionsGrid}>
          {hasAnswered ? (
            <div style={styles.answeredWaitContainer} className="glass-panel">
              <div className="spinner" style={{ margin: '0 auto 16px auto' }}></div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '900', color: 'white' }}>Resposta enviada!</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '8px' }}>
                Sua escolha: <strong>Alternativa {selectedAnswer}</strong>
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '16px' }}>
                Aguardando os outros jogadores responderem...
              </p>
            </div>
          ) : (
            (['A', 'B', 'C', 'D'] as const).map(opt => {
              const optStyles = [styles.optionA, styles.optionB, styles.optionC, styles.optionD][['A', 'B', 'C', 'D'].indexOf(opt)];
              const label = quizroyaleQuestion?.options[opt] || '';
              return (
                <button 
                  key={opt}
                  onClick={() => handleSelectOption(opt)}
                  style={{ ...styles.giantOptionBtn, ...optStyles }}
                >
                  <span style={styles.optionLetter}>{opt}</span>
                  <span style={styles.optionText}>{label}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // 2. REVEAL CORRECT ANSWER SCREEN
  if (status === 'quizroyale_reveal') {
    const correctOpt = quizroyaleQuestion?.correctOption || 'A';
    const correctLabel = quizroyaleQuestion?.options[correctOpt] || '';
    const isCorrect = localPlayer?.quizroyaleAnswer === correctOpt;

    return (
      <div style={styles.revealScreen}>
        <div style={styles.resultsHeader}>
          <span style={styles.badge}>Fim do Tempo</span>
          <h2 style={styles.title}>Resposta Correta</h2>
        </div>

        {/* Answer Reveal Panel */}
        <div style={{
          ...styles.revealCard,
          borderColor: isCorrect ? 'var(--success)' : 'var(--danger)',
          background: isCorrect ? 'rgba(76, 201, 240, 0.05)' : 'rgba(255, 0, 110, 0.05)'
        }} className="glass-panel">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            A resposta correta era:
          </span>
          <div style={styles.correctRevealBadge}>
            <span style={styles.correctRevealLetter}>{correctOpt}</span>
            <span style={styles.correctRevealText}>{correctLabel}</span>
          </div>

          <div style={{ marginTop: '16px' }}>
            {isCorrect ? (
              <span style={{ ...styles.statusBanner, color: 'var(--success)', background: 'rgba(76, 201, 240, 0.15)' }}>
                <Check size={18} style={{ marginRight: '6px' }} /> Você acertou!
              </span>
            ) : (
              <span style={{ ...styles.statusBanner, color: 'var(--danger)', background: 'rgba(255, 0, 110, 0.15)' }}>
                <X size={18} style={{ marginRight: '6px' }} /> Você errou.
              </span>
            )}
          </div>
        </div>

        {/* Players Guess Summary */}
        <div style={{ ...styles.resultsHeader, marginTop: '24px', marginBottom: '12px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white' }}>Respostas da Rodada</h3>
        </div>

        <div style={styles.guessList}>
          {players.map(p => {
            const gained = state.quizroyaleGainedPoints?.[p.id] || 0;
            const isCorrectAnswer = p.quizroyaleAnswer === correctOpt;
            return (
              <div key={p.id} style={styles.guessItem} className="glass-panel">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <PlayerAvatar avatar={p.avatar} size="1.4rem" />
                  <span style={styles.playerName}>{p.name}</span>
                  {state.isHotseat && (
                    <span style={{ color: gained > 0 ? '#00f5d4' : '#ff6b6b', fontWeight: 'bold', fontSize: '0.85rem', marginLeft: '6px' }}>
                      +{gained} pts
                    </span>
                  )}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {p.quizroyaleAnswer ? (
                    <span style={styles.selectedBadge}>Escolheu {p.quizroyaleAnswer}</span>
                  ) : (
                    <span style={{ ...styles.selectedBadge, color: 'var(--text-muted)' }}>Sem Resposta</span>
                  )}

                  {isCorrectAnswer ? (
                    <Check size={18} color="var(--success)" />
                  ) : (
                    <X size={18} color="var(--danger)" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div style={styles.transitionTimerBar}>
          <div style={styles.progressBarFill} className="progress-reveal"></div>
        </div>
      </div>
    );
  }

  // 3. RANKING SCREEN
  if (status === 'quizroyale_ranking') {
    const sortedPlayers = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));

    return (
      <div style={styles.rankingScreen}>
        <div style={styles.resultsHeader}>
          <span style={styles.badge}>Classificação</span>
          <h2 style={styles.title}>Placar Geral</h2>
        </div>

        <div style={styles.leaderboardList}>
          {sortedPlayers.map((p, idx) => {
            const prevIdx = prevRanks[p.id];
            let rankChange: React.ReactNode = <Minus size={16} color="var(--text-muted)" />;
            
            if (prevIdx !== undefined) {
              if (idx < prevIdx) {
                rankChange = (
                  <span style={styles.rankUpBadge} className="countdown-pulse">
                    <TrendingUp size={14} style={{ marginRight: '4px' }} />
                    +{prevIdx - idx}
                  </span>
                );
              } else if (idx > prevIdx) {
                rankChange = (
                  <span style={styles.rankDownBadge}>
                    <TrendingDown size={14} />
                  </span>
                );
              }
            }

            return (
              <div key={p.id} style={styles.leaderboardItem} className="glass-panel">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={styles.rankBadge}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}º`}
                  </span>
                  <PlayerAvatar avatar={p.avatar} size="1.2rem" />
                  <span style={styles.playerName}>{p.name}</span>
                </div>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {rankChange}
                  <span style={styles.leaderboardScore}>
                    {p.score || 0} pts
                    {state.isHotseat && (state.quizroyaleGainedPoints?.[p.id] !== undefined) && (
                      <span style={{ color: '#00f5d4', fontSize: '0.85rem', marginLeft: '6px', fontWeight: 'bold' }}>
                        (+{state.quizroyaleGainedPoints[p.id]})
                      </span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={styles.transitionTimerBar}>
          <div style={styles.progressBarFill} className="progress-ranking"></div>
        </div>
      </div>
    );
  }

  // 4. GAME OVER (FINAL PODIUM) VIEW
  if (status === 'quizroyale_gameover') {
    const sorted = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));
    const firstPlace = sorted[0];
    const secondPlace = sorted[1];
    const thirdPlace = sorted[2];

    const correctAnswers = localPlayer?.quizroyaleCorrectCount || 0;
    const percentage = Math.round((correctAnswers / totalQuestions) * 100);
    const avgTimeSecs = localPlayer?.quizroyaleTotalTimeMs && correctAnswers
      ? (localPlayer.quizroyaleTotalTimeMs / 1000 / totalQuestions).toFixed(1)
      : '0.0';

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
            <div style={{ ...styles.podiumColumn, height: '200px' }} className="glass-panel">
              <PlayerAvatar avatar={secondPlace.avatar} size="3rem" />
              <span style={styles.podiumName}>{secondPlace.name}</span>
              <span style={styles.podiumScore}>{secondPlace.score || 0} pts</span>
              <div style={{ ...styles.podiumBase, background: '#a2a2a2', height: '70px' }}>2º</div>
            </div>
          )}

          {/* 1st Place */}
          {firstPlace && (
            <div style={{ ...styles.podiumColumn, height: '240px', transform: 'scale(1.05)' }} className="glass-panel">
              <PlayerAvatar avatar={firstPlace.avatar} size="3.5rem" />
              <span style={{ ...styles.podiumName, fontWeight: '900' }}>{firstPlace.name}</span>
              <span style={{ ...styles.podiumScore, color: 'var(--accent)' }}>{firstPlace.score || 0} pts</span>
              <div style={{ ...styles.podiumBase, background: 'gold', height: '100px' }}>1º</div>
            </div>
          )}

          {/* 3rd Place */}
          {thirdPlace && (
            <div style={{ ...styles.podiumColumn, height: '170px' }} className="glass-panel">
              <PlayerAvatar avatar={thirdPlace.avatar} size="2.5rem" />
              <span style={styles.podiumName}>{thirdPlace.name}</span>
              <span style={styles.podiumScore}>{thirdPlace.score || 0} pts</span>
              <div style={{ ...styles.podiumBase, background: '#cd7f32', height: '45px' }}>3º</div>
            </div>
          )}
        </div>

        {/* Stats card for the local player */}
        <div style={styles.statsContainer} className="glass-panel">
          <h4 style={styles.statsTitle}>Seus Resultados</h4>
          <div style={styles.statsGrid}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Acertos</span>
              <span style={styles.statValue}>{correctAnswers} de {totalQuestions}</span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Precisão</span>
              <span style={styles.statValue}>{percentage}%</span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Velocidade Média</span>
              <span style={styles.statValue}>{avgTimeSecs}s</span>
            </div>
          </div>
        </div>

        {/* Full Leaderboard Table */}
        <div style={{ ...styles.resultsHeader, marginTop: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white' }}>Classificação Completa</h3>
        </div>

        <div style={styles.leaderboardList} className="glass-panel">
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
  roundScreen: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: '82vh',
    position: 'relative'
  },
  topHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px'
  },
  questionNumIndicator: {
    fontSize: '0.85rem',
    fontWeight: '800',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  timerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '6px 14px',
    borderRadius: '99px',
    border: '2px solid',
    transition: 'var(--transition-smooth)'
  },
  questionArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '24px 20px',
    background: 'rgba(8, 6, 18, 0.4)',
    border: '2px solid var(--border-glass)',
    borderRadius: '24px',
    marginBottom: '20px',
    minHeight: '120px',
    justifyContent: 'center'
  },
  categoryLabel: {
    fontSize: '0.75rem',
    fontWeight: '800',
    textTransform: 'uppercase',
    color: 'var(--accent)',
    letterSpacing: '0.08em',
    marginBottom: '8px'
  },
  questionText: {
    fontSize: '1.45rem',
    fontWeight: '900',
    color: 'white',
    lineHeight: '1.4'
  },
  optionsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: 'auto',
    width: '100%'
  },
  giantOptionBtn: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    minHeight: '68px',
    borderRadius: '20px',
    border: 'none',
    padding: '12px 18px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'var(--transition-bounce)',
    boxShadow: '0 5px 0 rgba(0,0,0,0.2)'
  },
  optionLetter: {
    fontSize: '1.4rem',
    fontWeight: '900',
    color: 'white',
    background: 'rgba(255,255,255,0.15)',
    width: '36px',
    height: '36px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '14px',
    flexShrink: 0
  },
  optionText: {
    fontSize: '1.05rem',
    fontWeight: '800',
    color: 'white',
    lineHeight: '1.3'
  },
  // Distinct Option Button Colors
  optionA: {
    background: 'linear-gradient(135deg, #e63946 0%, #d62828 100%)',
    boxShadow: '0 5px 0 #9d1c1c'
  },
  optionB: {
    background: 'linear-gradient(135deg, #00bbf9 0%, #0096c7 100%)',
    boxShadow: '0 5px 0 #007799'
  },
  optionC: {
    background: 'linear-gradient(135deg, #ffbe0b 0%, #fb5607 100%)',
    boxShadow: '0 5px 0 #cc8500'
  },
  optionD: {
    background: 'linear-gradient(135deg, #00f5d4 0%, #00bbf9 100%)',
    boxShadow: '0 5px 0 #00bfa5'
  },
  answeredWaitContainer: {
    padding: '30px 20px',
    textAlign: 'center',
    background: 'rgba(8, 6, 18, 0.4)',
    border: '1px solid var(--border-glass)',
    borderRadius: '24px'
  },
  revealScreen: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    paddingBottom: '40px'
  },
  revealCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px 20px',
    border: '2px solid',
    borderRadius: '24px',
    textAlign: 'center',
    gap: '8px'
  },
  correctRevealBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(76, 201, 240, 0.15)',
    border: '2px solid var(--success)',
    padding: '12px 20px',
    borderRadius: '16px',
    marginTop: '10px',
    textAlign: 'left'
  },
  correctRevealLetter: {
    fontSize: '1.2rem',
    fontWeight: '900',
    color: 'white',
    background: 'var(--success)',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '12px'
  },
  correctRevealText: {
    fontSize: '1.15rem',
    fontWeight: '900',
    color: 'white'
  },
  statusBanner: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '6px 14px',
    borderRadius: '10px',
    fontSize: '0.9rem',
    fontWeight: '800'
  },
  guessList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  guessItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderRadius: '16px',
    background: 'var(--bg-card)',
    border: '1px solid var(--border-glass)'
  },
  selectedBadge: {
    fontSize: '0.75rem',
    fontWeight: '800',
    background: 'rgba(255,255,255,0.05)',
    padding: '4px 10px',
    borderRadius: '8px',
    color: 'var(--text-secondary)'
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
  rankingScreen: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    paddingBottom: '40px'
  },
  leaderboardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '10px'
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
  playerName: {
    fontWeight: '800',
    color: 'white',
    fontSize: '0.95rem'
  },
  leaderboardScore: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: '0.95rem'
  },
  rankUpBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(76, 201, 240, 0.15)',
    color: 'var(--success)',
    padding: '2px 8px',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: '900'
  },
  rankDownBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(255, 0, 110, 0.15)',
    color: 'var(--danger)',
    padding: '2px 6px',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: '900'
  },
  hostActionArea: {
    display: 'flex',
    gap: '12px',
    marginTop: '28px'
  },
  transitionTimerBar: {
    width: '100%',
    height: '4px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '2px',
    marginTop: '24px',
    overflow: 'hidden',
    position: 'relative'
  },
  progressBarFill: {
    height: '100%',
    background: 'var(--primary)',
    transformOrigin: 'left',
    width: '100%'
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
    maxWidth: '115px',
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
    fontSize: '0.8rem',
    color: 'white',
    fontWeight: 'bold',
    maxWidth: '100px',
    textAlign: 'center',
    overflowWrap: 'break-word',
    wordBreak: 'break-word',
    lineHeight: '1.2',
    marginBottom: '4px'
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
    boxShadow: '0 -2px 5px rgba(0,0,0,0.1)',
    marginTop: 'auto'
  },
  statsContainer: {
    padding: '16px 20px',
    background: 'rgba(8, 6, 18, 0.4)',
    border: '1px solid var(--border-glass)',
    borderRadius: '20px',
    marginTop: '12px',
    width: '100%',
    boxSizing: 'border-box'
  },
  statsTitle: {
    fontSize: '0.95rem',
    fontWeight: '900',
    color: 'white',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '12px',
    textAlign: 'center'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '10px'
  },
  statBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-glass)',
    padding: '8px',
    borderRadius: '12px'
  },
  statLabel: {
    fontSize: '0.65rem',
    color: 'var(--text-secondary)',
    fontWeight: '800',
    textTransform: 'uppercase'
  },
  statValue: {
    fontSize: '1rem',
    fontWeight: '900',
    color: 'var(--accent)',
    marginTop: '4px'
  },
  tallyItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '10px',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    padding: '10px 14px'
  },
  scoreText: {
    fontWeight: '800',
    color: 'var(--accent)',
    fontSize: '0.9rem'
  },
  countdownScreen: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    minHeight: '80vh',
    padding: '20px',
    position: 'relative'
  },
  countdownCircleWrapper: {
    width: '180px',
    height: '180px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(157, 78, 221, 0.2) 0%, rgba(13, 9, 30, 0.1) 70%)',
    border: '4px dashed var(--primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 'auto',
    boxShadow: '0 0 30px rgba(157, 78, 221, 0.4)'
  },
  countdownNumber: {
    fontSize: '6rem',
    fontWeight: '900',
    color: 'white',
    textShadow: '0 0 20px var(--primary)'
  },
  pauseOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(8, 6, 18, 0.95)',
    zIndex: 100,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '24px',
    padding: '24px',
    textAlign: 'center',
    backdropFilter: 'blur(10px)',
    border: '2px solid rgba(255, 255, 255, 0.05)'
  }
};
