import React, { useState, useEffect, useCallback } from 'react';
import type { GameState } from '../../core/services/syncService';
import { syncService } from '../../core/services/syncService';
import { PlayerAvatar } from '../../components/PlayerAvatar';

export const CamaleaoGame: React.FC<{ state: GameState; playerId: string }> = ({ state, playerId }) => {
  const status = state.status;
  const players = state.players;
  const settings = state.settings;
  const isHost = players[0]?.id === playerId;
  const isChameleon = state.camaleaoChameleonId === playerId;
  const currentRound = state.camaleaoCurrentRound || 0;
  const maxRounds = settings.camaleaoRounds || 5;
  const timeLimit = settings.camaleaoTimeLimit || 30;
  const discussionTime = settings.camaleaoDiscussionTime || 120;

  const [answerInput, setAnswerInput] = useState('');
  const [hasSubmittedAnswer, setHasSubmittedAnswer] = useState(false);
  const [selectedVoteId, setSelectedVoteId] = useState<string | null>(null);
  const [hasSubmittedVote, setHasSubmittedVote] = useState(false);

  // Timers
  const [writingTimeLeft, setWritingTimeLeft] = useState(timeLimit);
  const [contextTimeLeft, setContextTimeLeft] = useState(5);
  const [discussionTimeLeft, setDiscussionTimeLeft] = useState(discussionTime);

  // Reset state on round changes
  useEffect(() => {
    setAnswerInput('');
    setHasSubmittedAnswer(false);
    setSelectedVoteId(null);
    setHasSubmittedVote(false);
    setWritingTimeLeft(timeLimit);
    setContextTimeLeft(5);
    setDiscussionTimeLeft(discussionTime);
  }, [currentRound, timeLimit, discussionTime]);

  // Writing phase timer
  useEffect(() => {
    if (status !== 'camaleao_writing' || hasSubmittedAnswer) return;
    const interval = setInterval(() => {
      setWritingTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          // Auto submit empty/partial answer
          if (!hasSubmittedAnswer) {
            syncService.submitCamaleaoAnswer(playerId, answerInput.trim() || 'Sem Resposta');
            setHasSubmittedAnswer(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [status, hasSubmittedAnswer, answerInput, playerId]);

  // Reveal Context 5s auto-transition timer
  useEffect(() => {
    if (status !== 'camaleao_reveal_context') return;
    const interval = setInterval(() => {
      setContextTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          if (isHost) {
            syncService.advanceCamaleaoToAnswers();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [status, isHost]);

  // Discussion phase timer
  useEffect(() => {
    if (status !== 'camaleao_discussion') return;
    const interval = setInterval(() => {
      setDiscussionTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          if (isHost) {
            syncService.startCamaleaoVoting();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [status, isHost]);

  const handleSendAnswer = useCallback(() => {
    if (!answerInput.trim()) return;
    syncService.submitCamaleaoAnswer(playerId, answerInput.trim());
    setHasSubmittedAnswer(true);
  }, [answerInput, playerId]);

  const handleSendVote = useCallback(() => {
    if (!selectedVoteId) return;
    syncService.submitCamaleaoVote(playerId, selectedVoteId);
    setHasSubmittedVote(true);
  }, [selectedVoteId, playerId]);

  // WRITING PHASE SCREEN
  if (status === 'camaleao_writing') {
    if (hasSubmittedAnswer) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: 'var(--bg-darker)', borderRadius: '24px', padding: '40px 24px', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '20px' }}>
          <span style={{ fontSize: '4rem' }}>⏳</span>
          <h2 style={{ fontSize: '2rem', fontWeight: '950', color: 'white', margin: 0 }}>Resposta enviada!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: '600' }}>Aguardando os outros jogadores responderem...</p>
          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '16px', padding: '12px 24px', border: '1px solid var(--border-glass)' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'block', marginBottom: '4px' }}>Sua resposta:</span>
            <span style={{ color: 'var(--accent)', fontSize: '1.5rem', fontWeight: '900', textTransform: 'uppercase' }}>{answerInput}</span>
          </div>
        </div>
      );
    }

    const contextText = isChameleon ? state.camaleaoContext?.chameleon : state.camaleaoContext?.original;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: '#0d0d13', borderRadius: '24px', padding: '30px 20px', justifyContent: 'space-between', gap: '20px' }}>
        <div>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 'bold' }}>Rodada {currentRound}/{maxRounds}</span>
            <div style={{ background: writingTimeLeft <= 10 ? 'rgba(255,0,0,0.25)' : 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--border-glass)' }}>
              <span style={{ color: 'white', fontWeight: '950', fontFamily: 'monospace' }}>{writingTimeLeft}s</span>
            </div>
          </div>

          {/* Context box */}
          <div style={{ background: isChameleon ? 'linear-gradient(135deg, rgba(247, 37, 133, 0.15) 0%, rgba(157, 78, 221, 0.15) 100%)' : 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '24px', padding: '24px', textAlign: 'center', marginBottom: '24px' }}>
            <span style={{ fontSize: '0.8rem', color: isChameleon ? 'var(--accent)' : 'var(--primary)', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>
              {isChameleon ? '🦎 Você é o Camaleão!' : '👥 Seu Contexto'}
            </span>
            <p style={{ color: 'white', fontSize: '1.4rem', fontWeight: '800', lineHeight: '1.4', margin: 0 }}>
              {contextText}
            </p>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: '600', textAlign: 'center', margin: '0 0 16px 0' }}>
            {isChameleon 
              ? 'Escreva uma resposta que se encaixe no seu contexto, mas tente se misturar com os inocentes!'
              : 'Escreva uma resposta baseada no seu contexto. Seja claro, mas não óbvio demais!'}
          </p>
        </div>

        {/* Input area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="text"
            placeholder="Digite sua resposta aqui..."
            value={answerInput}
            onChange={e => setAnswerInput(e.target.value)}
            maxLength={30}
            className="input-premium"
            style={{ width: '100%', height: '54px', textAlign: 'center', fontSize: '1.2rem', fontWeight: '800' }}
          />
          <button
            onClick={handleSendAnswer}
            disabled={!answerInput.trim()}
            className="btn-primary"
            style={{ width: '100%', height: '50px', fontSize: '1.1rem', fontWeight: '900' }}
          >
            Enviar Resposta
          </button>
        </div>
      </div>
    );
  }

  // REVEAL CONTEXT 5s
  if (status === 'camaleao_reveal_context') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: 'linear-gradient(135deg, #120d29 0%, #080514 100%)', borderRadius: '24px', padding: '40px 24px', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '20px' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.15em' }}>Atenção à Frase da Rodada</span>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '950', color: 'white', margin: '10px 0', lineHeight: '1.2' }}>
          "{state.camaleaoContext?.original}"
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: '600' }}>
          Memorize esta frase! Mostre sua resposta em seguida.
        </p>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '4px solid var(--primary)', borderTopColor: 'transparent', animation: 'spin 1s linear infinite', marginTop: '20px' }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 'bold' }}>Carregando em {contextTimeLeft}s...</span>
      </div>
    );
  }

  // SHOW GIANT ANSWER SCREEN
  if (status === 'camaleao_show_answers') {
    const myAnswer = state.camaleaoAnswers?.[playerId] || 'Sem Resposta';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: '#ffffff', borderRadius: '24px', padding: '24px', justifyContent: 'space-between', alignItems: 'center', color: '#000000' }}>
        {/* Top Info */}
        <div style={{ width: '100%', textAlign: 'center', paddingTop: '10px' }}>
          <span style={{ fontSize: '0.8rem', color: '#666', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mostre sua tela para o grupo!</span>
        </div>

        {/* Giant Answer Panel */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', transform: 'rotate(0deg)' }}>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '950', textAlign: 'center', margin: 0, wordBreak: 'break-word', textTransform: 'uppercase', color: '#000000', lineHeight: '1.1', letterSpacing: '-0.02em' }}>
            {myAnswer}
          </h1>
        </div>

        {/* Footer Action */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          {isHost ? (
            <button
              onClick={() => syncService.startCamaleaoVoting()}
              style={{ background: '#000000', color: '#ffffff', border: 'none', borderRadius: '30px', padding: '16px 40px', fontSize: '1.2rem', fontWeight: '900', cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', width: '100%', maxWidth: '300px' }}
            >
              Iniciar Discussão
            </button>
          ) : (
            <span style={{ fontSize: '0.9rem', color: '#666', fontWeight: 'bold' }}>Aguardando o host iniciar a discussão... ({discussionTimeLeft}s)</span>
          )}
        </div>
      </div>
    );
  }

  // DISCUSSION PHASE (Alternative/Optional Status if implemented, let's auto transition or display timer directly in voting or separate state)
  // Our syncService goes directly from show_answers to camaleao_voting because they discuss presencialmente. Wait, let's keep it simple: syncService startCamaleaoVoting transitions to 'camaleao_voting'. Let's render the list of players to vote on.

  // VOTING SCREEN
  if (status === 'camaleao_voting') {
    if (hasSubmittedVote) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: 'var(--bg-darker)', borderRadius: '24px', padding: '40px 24px', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '20px' }}>
          <span style={{ fontSize: '4rem' }}>🗳️</span>
          <h2 style={{ fontSize: '2rem', fontWeight: '950', color: 'white', margin: 0 }}>Voto Confirmado!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: '600' }}>Aguardando outros jogadores votarem...</p>
        </div>
      );
    }

    const otherPlayers = players.filter(p => p.id !== playerId);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: '#0d0d13', borderRadius: '24px', padding: '30px 20px', justifyContent: 'space-between', gap: '20px' }}>
        <div>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Quem é o Camaleão?</span>
            <h2 style={{ fontSize: '2rem', fontWeight: '950', color: 'white', margin: '4px 0 0 0' }}>Escolha seu Voto</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {otherPlayers.map(p => {
              const isSelected = selectedVoteId === p.id;
              const playerAnswer = state.camaleaoAnswers?.[p.id] || 'Sem Resposta';
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedVoteId(p.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: isSelected ? 'rgba(157, 78, 221, 0.15)' : '#151324',
                    border: isSelected ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '20px',
                    padding: '16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <PlayerAvatar avatar={p.avatar} size="2rem" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ color: 'white', fontWeight: '800', fontSize: '1.1rem' }}>{p.name}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>"{playerAnswer}"</span>
                    </div>
                  </div>
                  {isSelected && <span style={{ fontSize: '1.5rem' }}>🎯</span>}
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={handleSendVote}
          disabled={!selectedVoteId}
          className="btn-primary"
          style={{ width: '100%', height: '54px', fontSize: '1.2rem', fontWeight: '900' }}
        >
          Confirmar Voto
        </button>
      </div>
    );
  }

  // RESULTS SCREEN
  if (status === 'camaleao_results') {
    const leaderboard = state.camaleaoRoundLeaderboard || [];
    const votes = state.camaleaoVotes || {};
    const chameleonPlayer = players.find(p => p.id === state.camaleaoChameleonId);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: '#0d0d13', borderRadius: '24px', padding: '30px 20px', justifyContent: 'space-between', gap: '20px', overflowY: 'auto' }}>
        <div>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Rodada {currentRound}/{maxRounds}</span>
            <h2 style={{ fontSize: '2rem', fontWeight: '950', color: 'white', margin: '4px 0 0 0' }}>Fim da Votação</h2>
          </div>

          {/* Chameleon reveal banner */}
          <div style={{ background: 'linear-gradient(135deg, rgba(247, 37, 133, 0.2) 0%, rgba(157, 78, 221, 0.2) 100%)', border: '1px solid var(--border-glass)', borderRadius: '24px', padding: '24px', textAlign: 'center', marginBottom: '24px' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>🦎</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '4px' }}>O Camaleão era:</span>
            <h3 style={{ color: 'white', fontSize: '1.8rem', fontWeight: '950', margin: '0 0 12px 0' }}>{chameleonPlayer?.name}</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left', background: 'rgba(0,0,0,0.2)', padding: '14px', borderRadius: '16px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 'bold', display: 'block' }}>FRASE DOS JOGADORES:</span>
                <span style={{ color: 'white', fontSize: '0.95rem', fontWeight: '700' }}>{state.camaleaoContext?.original}</span>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '8px', marginTop: '4px' }}>
                <span style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 'bold', display: 'block' }}>FRASE DO CAMALEÃO:</span>
                <span style={{ color: 'white', fontSize: '0.95rem', fontWeight: '700' }}>{state.camaleaoContext?.chameleon}</span>
              </div>
            </div>
          </div>

          {/* Leaderboard/Points this round */}
          <h4 style={{ color: 'white', fontWeight: '900', fontSize: '1.1rem', marginBottom: '12px' }}>Classificação</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {leaderboard.map((entry) => {
              const votedForName = players.find(p => p.id === votes[entry.playerId])?.name || '';
              const receivedVotes = players.find(p => p.id === entry.playerId)?.votesReceived || 0;
              const isChameleonEntry = entry.playerId === state.camaleaoChameleonId;

              return (
                <div key={entry.playerId} style={{ background: '#151324', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '20px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <PlayerAvatar avatar={entry.avatar} size="1.8rem" />
                      <div>
                        <span style={{ color: 'white', fontWeight: '800', fontSize: '1.05rem' }}>
                          {entry.name} {isChameleonEntry && '🦎'}
                        </span>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '600' }}>
                          Votou em: <span style={{ color: 'white' }}>{votedForName}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: 'var(--accent)', fontWeight: '950', fontSize: '1.2rem' }}>+{entry.scoreThisRound} pt</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Total: {entry.score} pts</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '6px 12px', borderRadius: '10px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Resposta: <strong>"{state.camaleaoAnswers?.[entry.playerId] || 'Sem Resposta'}"</strong></span>
                    <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{receivedVotes} voto(s) recebido(s)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {isHost && (
          <button
            onClick={() => syncService.advanceCamaleaoRound()}
            className="btn-primary"
            style={{ width: '100%', height: '54px', fontSize: '1.2rem', fontWeight: '900', marginTop: '10px' }}
          >
            {currentRound >= maxRounds ? 'Ver Resultado Final' : 'Próxima Rodada'}
          </button>
        )}
      </div>
    );
  }

  // GAME OVER SCREEN
  if (status === 'camaleao_gameover') {
    const sortedPlayers = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));
    const podium = sortedPlayers.slice(0, 3);
    const PODIUM_COLORS = ['#ffd166', '#c0c0c0', '#cd7f32'];
    const PODIUM_MEDALS = ['🥇', '🥈', '🥉'];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '82vh', background: '#0d0d13', borderRadius: '24px', padding: '40px 20px', alignItems: 'center', gap: '24px', overflowY: 'auto' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '950', color: 'white', margin: 0, textAlign: 'center' }}>
          🦎 Fim de Jogo!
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
                  <span style={{ color: '#0d0d13', fontWeight: '950', fontSize: '1.3rem' }}>{p.score || 0}</span>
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
              <span style={{ color: idx === 0 ? '#ffd166' : 'white', fontWeight: '950', fontSize: '1.2rem' }}>{p.score || 0}</span>
            </div>
          ))}
        </div>

        {/* Play Again */}
        {isHost && (
          <button
            onClick={() => syncService.backToLobby()}
            className="btn-primary"
            style={{ width: '100%', height: '54px', fontSize: '1.2rem', fontWeight: '900', marginTop: '10px' }}
          >
            JOGAR NOVAMENTE ↻
          </button>
        )}
      </div>
    );
  }

  return <div style={{ color: 'white', padding: '40px', textAlign: 'center' }}>Carregando Camaleão...</div>;
};
