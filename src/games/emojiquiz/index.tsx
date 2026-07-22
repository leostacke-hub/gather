import React, { useState, useEffect } from 'react';
import { syncService, isAnswerCorrect } from '../../core/services/syncService';
import type { GameState } from '../../core/services/syncService';
import { X, Trophy, RefreshCw, LogOut, Send, Mic } from 'lucide-react';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { getRandomEmojiQuizChallenge } from './challenges';

interface EmojiQuizGameProps {
  state: GameState;
  playerId: string;
}

export const EmojiQuizGame: React.FC<EmojiQuizGameProps> = ({ state, playerId }) => {
  const { players, settings, status, emojiquizCurrentRound, emojiquizChallenge, emojiquizWinnerId } = state;
  const localPlayer = players.find(p => p.id === playerId);
  const isHost = localPlayer?.isHost || false;
  const mode = settings.emojiquizMode || 'typing';
  const roundsConfig = settings.roundsConfig || 10;

  // Typing Mode Local States
  const [userAnswer, setUserAnswer] = useState('');
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isError, setIsError] = useState(false);

  // Countdown Local State (3 seconds preparation)
  const [countdown, setCountdown] = useState(3);

  // Spoken Mode Host Modal
  const [showWinnerSelector, setShowWinnerSelector] = useState(false);

  // Time Trial (Contra o Tempo) Turn States
  const [timeTrialTimeLeft, setTimeTrialTimeLeft] = useState(settings.emojiquizTimeLimit || 60);
  const [timeTrialScore, setTimeTrialScore] = useState(0);
  const [timeTrialChallenge, setTimeTrialChallenge] = useState(emojiquizChallenge);

  // Speedrun (Recorde de Velocidade) Turn States
  const [speedrunElapsed, setSpeedrunElapsed] = useState(0);
  const [speedrunStartTime, setSpeedrunStartTime] = useState<number | null>(null);

  // Trigger 3s countdown on round/challenge change
  useEffect(() => {
    if (status === 'emojiquiz_round' && emojiquizChallenge?.id) {
      setCountdown(3);
      const interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [emojiquizChallenge?.id, status]);

  // Reset local form when challenge or player turn changes
  useEffect(() => {
    setUserAnswer('');
    setHasAnswered(false);
    setIsError(false);
  }, [emojiquizChallenge?.id, state.hotseatCurrentPlayerIdx]);

  // Initialize/Manage timers when hotseat Step becomes 'active_play'
  useEffect(() => {
    if (state.isHotseat && mode === 'typing' && state.hotseatStep === 'active_play') {
      if (settings.emojiquizTypingSubMode === 'time_trial') {
        setTimeTrialTimeLeft(settings.emojiquizTimeLimit || 60);
        setTimeTrialScore(0);
        setTimeTrialChallenge(emojiquizChallenge);

        const timer = setInterval(() => {
          setTimeTrialTimeLeft(prev => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        return () => clearInterval(timer);
      } else if (settings.emojiquizTypingSubMode === 'speedrun') {
        const start = performance.now();
        setSpeedrunStartTime(start);
        setSpeedrunElapsed(0);

        const stopwatch = setInterval(() => {
          setSpeedrunElapsed(performance.now() - start);
        }, 50);
        return () => clearInterval(stopwatch);
      }
    }
  }, [state.isHotseat, mode, state.hotseatStep, state.hotseatCurrentPlayerIdx, emojiquizChallenge?.id]);

  // Auto-submit Time Trial score when time runs out
  useEffect(() => {
    if (state.isHotseat && mode === 'typing' && state.hotseatStep === 'active_play' && settings.emojiquizTypingSubMode === 'time_trial') {
      if (timeTrialTimeLeft === 0) {
        syncService.submitHotseatTimeTrialScore(timeTrialScore);
      }
    }
  }, [timeTrialTimeLeft, state.isHotseat, mode, state.hotseatStep, settings.emojiquizTypingSubMode, timeTrialScore]);

  // Actions
  const handleSendAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer.trim() || hasAnswered) return;

    const currentChallenge = (state.isHotseat && settings.emojiquizTypingSubMode === 'time_trial' && state.hotseatStep === 'active_play')
      ? timeTrialChallenge
      : emojiquizChallenge;

    const isCorrect = isAnswerCorrect(
      userAnswer.trim(),
      currentChallenge ? [currentChallenge.answer, ...currentChallenge.acceptedAnswers] : []
    );

    if (isCorrect) {
      if (state.isHotseat && mode === 'typing' && state.hotseatStep === 'active_play') {
        if (settings.emojiquizTypingSubMode === 'time_trial') {
          setTimeTrialScore(prev => prev + 1);
          setUserAnswer('');
          const nextChallenge = getRandomEmojiQuizChallenge(settings.category, [currentChallenge?.id || '']);
          setTimeTrialChallenge(nextChallenge);
        } else if (settings.emojiquizTypingSubMode === 'speedrun') {
          setHasAnswered(true);
          const finalTimeMs = speedrunStartTime ? (performance.now() - speedrunStartTime) : 0;
          syncService.submitHotseatSpeedrunTime(finalTimeMs);
        }
      } else {
        setHasAnswered(true);
        if (state.isHotseat) {
          syncService.submitHotseatEmojiQuizAnswer(userAnswer.trim());
        } else {
          syncService.submitEmojiQuizAnswer(userAnswer.trim());
        }
      }
    } else {
      setIsError(true);
      setUserAnswer('');
      setTimeout(() => {
        setIsError(false);
      }, 500);
    }
  };

  const handleSelectSpokenWinner = (winnerId: string | null) => {
    syncService.submitSpokenWinner(winnerId);
    setShowWinnerSelector(false);
  };

  const handleAdvanceRound = () => {
    if (state.isHotseat) {
      syncService.advanceHotseatEmojiQuizRound();
    } else {
      syncService.advanceEmojiQuizRound();
    }
  };

  const handleEndGame = () => {
    syncService.finishEmojiQuizGame();
  };

  const handleResetGame = () => {
    syncService.resetEmojiQuizGame();
  };

  // 1. ACTIVE ROUND VIEW
  if (status === 'emojiquiz_round') {
    if (countdown > 0) {
      return (
        <div style={styles.countdownScreen}>
          <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.1em' }}>
            Prepare-se
          </span>
          <span key={countdown} style={styles.countdownNumber} className="countdown-pulse">
            {countdown}
          </span>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Rodada {emojiquizCurrentRound}
          </span>
        </div>
      );
    }

    if (state.isHotseat && mode === 'typing' && state.hotseatStep === 'pass_to_player') {
      const activeVoter = players[state.hotseatCurrentPlayerIdx || 0];
      return (
        <div style={styles.roundScreen}>
          <div style={styles.roundHeader}>
            <span style={styles.categoryBadge}>{settings.category}</span>
            <span style={styles.roundCountBadge}>
              Rodada {emojiquizCurrentRound} de {roundsConfig === 'unlimited' ? '∞' : roundsConfig}
            </span>
          </div>
          <div style={{ ...styles.waitingCard, margin: 'auto', maxWidth: '340px', padding: '24px' }} className="glass-panel">
            <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '12px' }}>🧩</span>
            <h3 style={{ color: 'white', fontWeight: '900', fontSize: '1.4rem' }}>Vez de {activeVoter?.name}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '8px', marginBottom: '20px' }}>
              Passe o celular para {activeVoter?.name} responder ao Quiz de Emojis em segredo.
            </p>
            <button 
              onClick={() => syncService.setHotseatStep('reveal_info')} 
              className="btn-primary"
              style={{ width: '100%', padding: '12px' }}
            >
              Estou Pronto
            </button>
          </div>
        </div>
      );
    }

    if (state.isHotseat && mode === 'typing' && state.hotseatStep === 'reveal_info') {
      const activeVoter = players[state.hotseatCurrentPlayerIdx || 0];
      const isTimeTrial = settings.emojiquizTypingSubMode === 'time_trial';
      return (
        <div style={styles.roundScreen}>
          <div style={styles.roundHeader}>
            <span style={styles.categoryBadge}>{settings.category}</span>
            <span style={styles.roundCountBadge}>
              Rodada {emojiquizCurrentRound} de {roundsConfig === 'unlimited' ? '∞' : roundsConfig}
            </span>
          </div>
          <div style={{ ...styles.waitingCard, margin: 'auto', maxWidth: '340px', padding: '24px' }} className="glass-panel">
            <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '12px' }}>
              {isTimeTrial ? '⏳' : '⚡'}
            </span>
            <h3 style={{ color: 'white', fontWeight: '900', fontSize: '1.4rem' }}>Turno de {activeVoter?.name}</h3>
            {isTimeTrial ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '8px', marginBottom: '20px' }}>
                Você terá <strong>{settings.emojiquizTimeLimit || 60} segundos</strong> para acertar o maior número possível de desafios de emojis!
              </p>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '8px', marginBottom: '20px' }}>
                Adivinhe o emoji o mais rápido possível. Ganha quem tiver o menor tempo!
              </p>
            )}
            <button 
              onClick={() => syncService.setHotseatStep('active_play')} 
              className="btn-primary"
              style={{ width: '100%', padding: '12px' }}
            >
              Iniciar Turno
            </button>
          </div>
        </div>
      );
    }

    return (
      <div style={styles.roundScreen}>
        {/* Header Badges */}
        <div style={styles.roundHeader}>
          <span style={styles.categoryBadge}>{settings.category}</span>
          <span style={styles.roundCountBadge}>
            Rodada {emojiquizCurrentRound} de {roundsConfig === 'unlimited' ? '∞' : roundsConfig}
          </span>
          {state.isHotseat && mode === 'typing' && state.hotseatStep === 'active_play' && (
            <span style={{ ...styles.modeBadge, background: 'rgba(255, 0, 110, 0.15)', borderColor: 'rgba(255, 0, 110, 0.3)' }}>
              {settings.emojiquizTypingSubMode === 'time_trial' ? '⏳ Contra o Tempo' : '⚡ Recorde Velocidade'}
            </span>
          )}
          {/* Skip Button (replaces DIGITAÇÃO badge, no emoji icon) */}
          {!(state.isHotseat && settings.emojiquizTypingSubMode === 'time_trial') && (
            <button 
              onClick={() => syncService.voteToSkipEmojiQuiz()}
              style={{
                ...styles.skipButton,
                background: state.emojiquizSkipVotes?.includes(playerId) ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                borderColor: state.emojiquizSkipVotes?.includes(playerId) ? 'var(--accent)' : 'var(--border-glass)'
              }}
            >
              Pular {state.isHotseat ? '' : `(${state.emojiquizSkipVotes?.length || 0}/${players.length})`}
            </button>
          )}
        </div>

        {/* Large Emojis Area */}
        <div style={styles.emojisDisplayArea}>
          <span style={styles.emojisText} className="emoji-glow-pulse">
            {(state.isHotseat && settings.emojiquizTypingSubMode === 'time_trial' && state.hotseatStep === 'active_play')
              ? timeTrialChallenge?.emojis
              : emojiquizChallenge?.emojis}
          </span>
        </div>

        {/* Play Area Bottom */}
        {mode === 'typing' ? (
          /* MODO 1: DIGITAÇÃO */
          <div style={styles.playContainer}>
            {state.isHotseat && state.hotseatStep === 'active_play' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 8px', color: 'white', fontWeight: 'bold', fontSize: '1rem' }}>
                {settings.emojiquizTypingSubMode === 'time_trial' ? (
                  <>
                    <span>Tempo Restante: <span style={{ color: 'var(--accent)' }}>{timeTrialTimeLeft}s</span></span>
                    <span>Acertos: <span style={{ color: '#00f5d4' }}>{timeTrialScore}</span></span>
                  </>
                ) : (
                  <>
                    <span>Tempo Corrido: <span style={{ color: 'var(--accent)' }}>{(speedrunElapsed / 1000).toFixed(2)}s</span></span>
                  </>
                )}
              </div>
            )}

            {hasAnswered ? (
              <div style={styles.waitingCard} className="glass-panel">
                <div className="spinner" style={{ margin: '0 auto 12px auto' }}></div>
                <h4 style={{ color: 'white', fontWeight: 'bold' }}>
                  {settings.emojiquizTypingSubMode === 'speedrun' ? 'Resposta Correta!' : `Sua resposta: "${localPlayer?.emojiquizAnswer}"`}
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '6px' }}>
                  Aguardando resultado...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendAnswer} style={styles.answerForm}>
                <input
                  type="text"
                  value={userAnswer}
                  onChange={e => setUserAnswer(e.target.value)}
                  placeholder="Digite sua resposta..."
                  className={`input-premium ${isError ? 'shake-error' : ''}`}
                  style={styles.answerInput}
                  autoFocus
                  required
                />
                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={styles.answerSubmitBtn}
                  disabled={!userAnswer.trim()}
                >
                  <Send size={18} />
                </button>
              </form>
            )}
          </div>
        ) : (
          /* MODO 2: FALADO */
          <div style={styles.playContainer}>
            <div style={styles.spokenInstructions} className="glass-panel">
              <Mic size={24} color="var(--accent)" style={{ marginBottom: '8px' }} />
              <p style={{ fontSize: '0.9rem', color: 'white', fontWeight: 'bold' }}>Fale seus palpites em voz alta!</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Quem falar a resposta correta primeiro ganha a rodada.
              </p>
            </div>

            {/* Discrete Host Secret Area */}
            {(isHost || state.isHotseat) && (
              <>
                <div style={styles.discreteAnswerBox} className="glass-panel">
                  <span style={styles.discreteLabel}>RESPOSTA SECRETA (SÓ VOCÊ VÊ):</span>
                  <span style={styles.discreteWord}>{emojiquizChallenge?.answer}</span>
                  <span style={styles.discreteAlternatives}>
                    Aceita também: {emojiquizChallenge?.acceptedAnswers.join(', ')}
                  </span>
                </div>

                <button 
                  onClick={() => setShowWinnerSelector(true)} 
                  className="btn-primary" 
                  style={{ 
                    width: '100%', 
                    marginTop: '16px', 
                    background: 'linear-gradient(135deg, #ff006e 0%, #ff3366 100%)', 
                    borderBottom: '5px solid #cc0052',
                    boxShadow: '0 6px 16px rgba(255, 0, 110, 0.3)'
                  }}
                >
                  <Trophy size={18} style={{ marginRight: '6px' }} /> Finalizar Rodada
                </button>
              </>
            )}
          </div>
        )}

        {/* Spoken Mode Winner Selection Modal (Host Only) */}
        {showWinnerSelector && (
          <div style={styles.modalOverlay} onClick={() => setShowWinnerSelector(false)}>
            <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
              <h3 style={{ marginBottom: '8px', color: 'white' }}>Quem acertou a rodada?</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '20px' }}>
                Escolha o jogador que respondeu primeiro ou clique em Ninguém.
              </p>

              <div style={styles.winnerList}>
                {players
                  .filter(p => !p.isHost) // Host never participates in Spoken mode
                  .map(p => (
                  <div 
                    key={p.id}
                    onClick={() => handleSelectSpokenWinner(p.id)}
                    style={styles.winnerItem}
                    className="glass-panel"
                  >
                    <PlayerAvatar avatar={p.avatar} size="1.4rem" />
                    <span style={{ fontWeight: 'bold', color: 'white', flex: 1, textAlign: 'left', marginLeft: '10px' }}>{p.name}</span>
                    <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '8px' }}>
                      Selecionar
                    </button>
                  </div>
                ))}

                <button 
                  onClick={() => handleSelectSpokenWinner(null)}
                  className="btn-secondary"
                  style={{ width: '100%', padding: '12px', marginTop: '10px', borderRadius: '12px' }}
                >
                  Ninguém Acertou
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. ROUND RESULTS VIEW
  if (status === 'emojiquiz_results') {
    const winnerPlayer = emojiquizWinnerId ? players.find(p => p.id === emojiquizWinnerId) : null;
    const sortedPlayers = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));

    const isHotseat = state.isHotseat;
    const isTimeTrial = isHotseat && settings.emojiquizTypingSubMode === 'time_trial';
    const isSpeedrun = isHotseat && settings.emojiquizTypingSubMode === 'speedrun';

    let winnerNoticeText = '';
    if (isTimeTrial) {
      if (winnerPlayer) {
        const topScore = state.emojiquizTimeTrialScores?.[winnerPlayer.id] || 0;
        winnerNoticeText = `🏆 ${winnerPlayer.name} acertou mais emojis (${topScore} acertos)! (+1 pt)`;
      } else {
        winnerNoticeText = 'Empate ou ninguém pontuou esta rodada!';
      }
    } else if (isSpeedrun) {
      if (winnerPlayer) {
        const topTime = state.emojiquizSpeedrunTimes?.[winnerPlayer.id] || 0;
        winnerNoticeText = `🏆 ${winnerPlayer.name} foi o mais rápido (${(topTime / 1000).toFixed(2)}s)! (+1 pt)`;
      } else {
        winnerNoticeText = 'Empate ou ninguém pontuou esta rodada!';
      }
    } else {
      winnerNoticeText = winnerPlayer ? `🏆 ${winnerPlayer.name} acertou primeiro! (+1 pt)` : 'Ninguém acertou esta rodada!';
    }

    return (
      <div style={styles.resultsScreen}>
        <div style={styles.resultsHeader}>
          <span style={styles.badge}>Rodada Finalizada</span>
          <h2 style={styles.title}>Resultados da Rodada</h2>
        </div>

        {/* Correct Answer Reveal */}
        {!isTimeTrial && (
          <div style={styles.answerRevealCard} className="glass-panel">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Desafio: {emojiquizChallenge?.emojis}
            </span>
            <h3 style={styles.correctAnswerText}>{emojiquizChallenge?.answer}</h3>
          </div>
        )}

        {/* Winner Badge Banner */}
        <div style={{ ...styles.answerRevealCard, marginTop: isTimeTrial ? '0' : '16px', padding: '16px' }} className="glass-panel">
          <div style={styles.winnerNoticeLine}>
            {winnerPlayer ? (
              <div style={styles.winnerBadge}>
                <Trophy size={16} color="gold" style={{ marginRight: '6px' }} />
                <span style={{ fontWeight: 'bold' }}>{winnerNoticeText}</span>
              </div>
            ) : (
              <div style={styles.noWinnerBadge}>
                <X size={16} color="var(--text-muted)" style={{ marginRight: '6px' }} />
                <span>{winnerNoticeText}</span>
              </div>
            )}
          </div>
        </div>

        {/* Round specifics: Time Trial scoreboard */}
        {isTimeTrial && state.emojiquizTimeTrialScores && (
          <div style={{ marginTop: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'white', textAlign: 'center', marginBottom: '12px' }}>
              🎯 Acertos nesta Rodada
            </h3>
            <div style={styles.leaderboardList}>
              {[...players].sort((a,b) => (state.emojiquizTimeTrialScores?.[b.id] || 0) - (state.emojiquizTimeTrialScores?.[a.id] || 0)).map((p, idx) => {
                const s = state.emojiquizTimeTrialScores?.[p.id] || 0;
                return (
                  <div key={p.id} style={styles.leaderboardItem} className="glass-panel">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontWeight: 'bold', color: 'white' }}>{idx + 1}º</span>
                      <PlayerAvatar avatar={p.avatar} size="1.2rem" />
                      <span style={styles.playerName}>{p.name}</span>
                    </div>
                    <span style={styles.leaderboardScore}>{s} acertos</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Round specifics: Speedrun scoreboard */}
        {isSpeedrun && state.emojiquizSpeedrunTimes && (
          <div style={{ marginTop: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'white', textAlign: 'center', marginBottom: '12px' }}>
              ⚡ Tempo de Resposta
            </h3>
            <div style={styles.leaderboardList}>
              {[...players].sort((a,b) => (state.emojiquizSpeedrunTimes?.[a.id] || Infinity) - (state.emojiquizSpeedrunTimes?.[b.id] || Infinity)).map((p, idx) => {
                const t = state.emojiquizSpeedrunTimes?.[p.id];
                return (
                  <div key={p.id} style={styles.leaderboardItem} className="glass-panel">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontWeight: 'bold', color: 'white' }}>{idx + 1}º</span>
                      <PlayerAvatar avatar={p.avatar} size="1.2rem" />
                      <span style={styles.playerName}>{p.name}</span>
                    </div>
                    <span style={styles.leaderboardScore}>{t ? `${(t / 1000).toFixed(2)}s` : 'Não respondeu'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* scoreboard section */}
        <div style={{ ...styles.resultsHeader, marginTop: '24px', marginBottom: '12px' }}>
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
              <span style={styles.leaderboardScore}>{p.score || 0} pts</span>
            </div>
          ))}
        </div>

        {/* Host controls */}
        {(isHost || state.isHotseat) && (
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

  // 3. GAME OVER (FINAL PODIUM) VIEW
  if (status === 'emojiquiz_gameover') {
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
              <PlayerAvatar avatar={secondPlace.avatar} size="2.5rem" />
              <span style={styles.podiumName}>{secondPlace.name}</span>
              <span style={styles.podiumScore}>{secondPlace.score || 0} pts</span>
              <div style={{ ...styles.podiumBase, background: '#a2a2a2', height: '40px' }}>2º</div>
            </div>
          )}

          {/* 1st Place */}
          {firstPlace && (
            <div style={{ ...styles.podiumColumn, height: '150px', transform: 'scale(1.05)' }} className="glass-panel">
              <PlayerAvatar avatar={firstPlace.avatar} size="3.5rem" />
              <span style={{ ...styles.podiumName, fontWeight: '900' }}>{firstPlace.name}</span>
              <span style={{ ...styles.podiumScore, color: 'var(--accent)' }}>{firstPlace.score || 0} pts</span>
              <div style={{ ...styles.podiumBase, background: 'gold', height: '60px' }}>1º</div>
            </div>
          )}

          {/* 3rd Place */}
          {thirdPlace && (
            <div style={{ ...styles.podiumColumn, height: '100px' }} className="glass-panel">
              <PlayerAvatar avatar={thirdPlace.avatar} size="2.2rem" />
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
  roundHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '16px'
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
    letterSpacing: '0.05em'
  },
  roundCountBadge: {
    fontSize: '0.85rem',
    fontWeight: '800',
    color: 'white',
    background: 'rgba(157, 78, 221, 0.15)',
    border: '1px solid rgba(157, 78, 221, 0.3)',
    padding: '6px 16px',
    borderRadius: '99px'
  },
  modeBadge: {
    fontSize: '0.85rem',
    fontWeight: '800',
    color: 'white',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-glass)',
    padding: '6px 16px',
    borderRadius: '99px',
    display: 'inline-flex',
    alignItems: 'center'
  },
  hostFloatHeader: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    zIndex: 10
  },
  spokenEndBtn: {
    padding: '8px 16px',
    fontSize: '0.85rem',
    borderRadius: '12px',
    fontWeight: '900'
  },
  emojisDisplayArea: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '220px',
    padding: '20px'
  },
  emojisText: {
    fontSize: '7.5rem',
    textAlign: 'center',
    lineHeight: '1',
    userSelect: 'none',
    filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.2))'
  },
  playContainer: {
    marginTop: 'auto',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  answerForm: {
    display: 'flex',
    gap: '10px',
    width: '100%'
  },
  answerInput: {
    flex: 1,
    height: '56px',
    fontSize: '1.1rem',
    borderRadius: '16px',
    padding: '0 16px'
  },
  answerSubmitBtn: {
    width: '56px',
    height: '56px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0
  },
  waitingCard: {
    padding: '20px',
    textAlign: 'center',
    background: 'rgba(8, 6, 18, 0.4)',
    border: '1px solid var(--border-glass)',
    borderRadius: '20px'
  },
  spokenInstructions: {
    padding: '16px 20px',
    textAlign: 'center',
    background: 'rgba(8, 6, 18, 0.4)',
    border: '1px solid var(--border-glass)',
    borderRadius: '20px'
  },
  discreteAnswerBox: {
    padding: '12px 16px',
    background: 'rgba(0,0,0,0.4)',
    border: '2px dashed var(--border-glass)',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    marginTop: '10px'
  },
  discreteLabel: {
    fontSize: '0.65rem',
    fontWeight: '800',
    color: 'var(--text-muted)',
    letterSpacing: '0.08em'
  },
  discreteWord: {
    fontSize: '1.25rem',
    fontWeight: '900',
    color: 'var(--accent)',
    textTransform: 'uppercase'
  },
  discreteAlternatives: {
    fontSize: '0.7rem',
    color: 'var(--text-secondary)'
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
  answerRevealCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px 20px',
    background: 'var(--bg-card)',
    border: '2px solid var(--border-glass)',
    borderRadius: '24px',
    textAlign: 'center',
    gap: '8px'
  },
  correctAnswerText: {
    fontSize: '2.2rem',
    fontWeight: '950',
    color: 'white',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
    textShadow: '0 0 15px rgba(255,255,255,0.3)',
    margin: '6px 0'
  },
  winnerNoticeLine: {
    marginTop: '8px',
    width: '100%'
  },
  winnerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(255, 190, 11, 0.15)',
    border: '1px solid rgba(255, 190, 11, 0.3)',
    color: 'var(--accent)',
    padding: '6px 14px',
    borderRadius: '12px',
    fontSize: '0.9rem'
  },
  noWinnerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-muted)',
    padding: '6px 14px',
    borderRadius: '12px',
    fontSize: '0.9rem'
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
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(4, 2, 10, 0.85)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    zIndex: 100
  },
  modalContent: {
    background: '#120d29',
    border: '2px solid var(--border-glass)',
    borderRadius: '24px',
    padding: '24px',
    width: '100%',
    maxWidth: '340px',
    textAlign: 'center',
    boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
  },
  winnerList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    maxHeight: '260px',
    overflowY: 'auto',
    padding: '4px'
  },
  winnerItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 14px',
    borderRadius: '16px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-glass)',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  countdownScreen: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
    minHeight: '400px',
    textAlign: 'center',
    gap: '24px'
  },
  countdownNumber: {
    fontSize: '5rem',
    fontWeight: '900',
    color: 'var(--primary)',
    textShadow: '0 0 20px rgba(157, 78, 221, 0.4)'
  },
  skipButton: {
    fontSize: '0.85rem',
    fontWeight: '800',
    color: 'white',
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid var(--border-glass)',
    padding: '6px 16px',
    borderRadius: '99px',
    display: 'inline-flex',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  }
};
