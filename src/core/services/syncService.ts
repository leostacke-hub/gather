// Real-time synchronization service for the Gather platform.
import { getRandomWordsForPlayers } from '../../games/quemsoueu/words';
import { getRandomEmojiQuizChallenge } from '../../games/emojiquiz/challenges';
import { getRandomQuizRoyaleQuestion } from '../../games/quizroyale/questions';
import { getRandomWord } from '../../games/impostor/wordlist';
import { getRandomCamaleaoChallenge } from '../../games/camaleao/database';
import { getRandomChallenge } from '../../games/euduvido/challenges';

const AVATARS = ['🐶', '🐱', '🦊', '🦁', '🐼', '🐨', '🐸', '🐷', '🐵', '🦄', '🐙', '🦖'];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/[^\w\s]/gi, '') // remove punctuation
    .trim()
    .replace(/\s+/g, ' '); // collapse extra spaces
}

function getLevenshteinDistance(a: string, b: string): number {
  const tmp = [];
  let i, j, val;
  for (i = 0; i <= a.length; i++) {
    tmp.push([i]);
  }
  for (j = 0; j <= b.length; j++) {
    tmp[0][j] = j;
  }
  for (i = 1; i <= a.length; i++) {
    for (j = 1; j <= b.length; j++) {
      val = (a[i - 1] === b[j - 1]) ? 0 : 1;
      tmp[i][j] = Math.min(
        tmp[i - 1][j] + 1,
        tmp[i][j - 1] + 1,
        tmp[i - 1][j - 1] + val
      );
    }
  }
  return tmp[a.length][b.length];
}

export function isAnswerCorrect(userAnswer: string, correctAnswers: string[]): boolean {
  const normUser = normalizeText(userAnswer);
  if (!normUser) return false;
  
  for (const ans of correctAnswers) {
    const normAns = normalizeText(ans);
    if (!normAns) continue;
    
    // Exact match after normalization
    if (normUser === normAns) return true;
    
    // Levenshtein distance check for small typos
    if (normAns.length > 3) {
      const distance = getLevenshteinDistance(normUser, normAns);
      const maxAllowed = normAns.length <= 5 ? 1 : 2;
      if (distance <= maxAllowed) return true;
    }
  }
  return false;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
  status: 'connected' | 'ready';
  votedFor: string[]; // target player IDs
  votesReceived: number;
  hasConfirmedVotes: boolean;
  role?: 'innocent' | 'impostor';
  word?: string;
  hint?: string;
  lives?: number;
  score?: number;
  quemsoueuWord?: string;
  quemsoueuChoice?: 'correct' | 'wrong' | null;
  emojiquizAnswer?: string | null;
  emojiquizCorrect?: boolean | null;
  quizroyaleAnswer?: 'A' | 'B' | 'C' | 'D' | null;
  quizroyaleAnswerTimeMs?: number | null;
  quizroyaleCorrectCount?: number;
  quizroyaleTotalTimeMs?: number;
}

export interface GameSettings {
  minImpostors: number;
  maxImpostors: number;
  category: string;
  hasHint: boolean;
  hintDifficulty: 'easy' | 'medium' | 'hard';
  maxLives?: number;
  roundsConfig?: 5 | 10 | 15 | 'unlimited';
  emojiquizMode?: 'typing' | 'spoken';
  emojiquizTypingSubMode?: 'time_trial' | 'speedrun';
  emojiquizTimeLimit?: number;
  quizroyaleDifficulty?: 'easy' | 'medium' | 'hard' | 'random';
  quizroyaleQuestionsCount?: 10 | 20 | 30;
  quizroyaleTimeLimit?: 10 | 20 | 30;
  hotseatImpostorTimeLimit?: 120 | 240 | 360;
  colormatchRounds?: number;
  colormatchTimeLimit?: number;
  colormatchDifficulty?: 'easy' | 'medium' | 'hard';
  camaleaoRounds?: number;
  camaleaoTimeLimit?: number;
  camaleaoDiscussionTime?: number;
}

export interface GameState {
  roomCode: string;
  roomName: string;
  lastUpdatedAt?: number;
  createdAt?: number;
  status: 'lobby' | 'reveal' | 'discussion' | 'voting' | 'results' | 'deleted' | 'active_challenge' | 'reveal_ranking' | 'select_penalties' | 'game_over' | 'quemsoueu_countdown' | 'quemsoueu_round' | 'quemsoueu_results' | 'quemsoueu_gameover' | 'emojiquiz_round' | 'emojiquiz_results' | 'emojiquiz_gameover' | 'quizroyale_round' | 'quizroyale_reveal' | 'quizroyale_ranking' | 'quizroyale_gameover' | 'quizroyale_countdown' | 'colormatch_round' | 'colormatch_reveal' | 'colormatch_gameover' | 'camaleao_writing' | 'camaleao_reveal_context' | 'camaleao_show_answers' | 'camaleao_discussion' | 'camaleao_voting' | 'camaleao_results' | 'camaleao_gameover';
  players: Player[];
  settings: GameSettings;
  activeGameId: string;
  currentImpostorsCount: number;
  winner?: 'innocent' | 'impostor';
  password?: string;
  maxPlayers?: number;
  euDuvidoChallenge?: { category: string; question: string; ranking: string[] };
  showRanking?: boolean;
  euDuvidoWinnerName?: string;
  quemsoueuCurrentRound?: number;
  quemsoueuUsedWords?: string[];
  emojiquizCurrentRound?: number;
  emojiquizChallenge?: { id: string; category: string; emojis: string; answer: string; acceptedAnswers: string[] };
  emojiquizWinnerId?: string | null;
  emojiquizUsedChallengeIds?: string[];
  emojiquizSpeedrunTimes?: Record<string, number>;
  emojiquizTimeTrialScores?: Record<string, number>;
  quizroyaleCurrentQuestionNum?: number;
  quizroyaleGainedPoints?: Record<string, number>;
  quizroyaleQuestion?: { id: string; category: string; difficulty: 'easy' | 'medium' | 'hard'; question: string; options: { A: string; B: string; C: string; D: string }; correctOption: 'A' | 'B' | 'C' | 'D' };
  quizroyaleQuestionStartTime?: number;
  quizroyaleUsedQuestionIds?: string[];
  isPaused?: boolean;
  quizroyalePauseTime?: number;
  isHotseat?: boolean;
  hotseatCurrentPlayerIdx?: number;
  hotseatStep?: 'pass_to_player' | 'reveal_info' | 'active_play' | 'voting_turn' | 'results';
  hotseatTurnOrder?: string[];
  hotseatVoterIdx?: number;
  colormatchCurrentRound?: number;
  colormatchDescriberId?: string;
  colormatchTargetColor?: { h: number; s: number; l: number; name?: string };
  colormatchSubmissions?: Record<string, { h: number; s: number; l: number; score: number; deltaE: number }>;
  colormatchRoundLeaderboard?: { playerId: string; name: string; avatar: string; score: number; scoreThisRound: number }[];
  camaleaoCurrentRound?: number;
  camaleaoChameleonId?: string;
  camaleaoContext?: { original: string; chameleon: string; category: string };
  camaleaoAnswers?: Record<string, string>;
  camaleaoVotes?: Record<string, string>;
  camaleaoRoundLeaderboard?: { playerId: string; name: string; avatar: string; score: number; scoreThisRound: number }[];
  camaleaoUsedChallenges?: string[];
  euduvidoRound?: number;
  euduvidoMaxRounds?: number;
  emojiquizSkipVotes?: string[];
}

export type RoomSubscriptionCallback = (state: GameState) => void;

class SyncService {
  private channel: BroadcastChannel | null = null;
  private currentRoomCode: string = '';
  private localPlayerId: string = '';
  private state: GameState | null = null;
  private subscriptions: Set<RoomSubscriptionCallback> = new Set();

  constructor() {
    // Generate or retrieve a persistent tab/player ID isolated per tab session
    const key = 'gather_player_id';
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = 'p_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem(key, id);
    }
    this.localPlayerId = id;
  }

  getLocalPlayerId(): string {
    return this.localPlayerId;
  }

  private initChannel(roomCode: string) {
    if (this.channel) {
      this.channel.close();
    }
    this.currentRoomCode = roomCode.toUpperCase();
    this.channel = new BroadcastChannel(`gather_room_${this.currentRoomCode}`);

    this.channel.onmessage = (event) => {
      if (event.data && event.data.type === 'STATE_UPDATE') {
        this.state = event.data.state;
        this.notifySubscribers();
      } else if (event.data && event.data.type === 'PING') {
        // Send our current state if we are the host
        const isHost = this.state?.players.find(p => p.id === this.localPlayerId)?.isHost;
        if (isHost && this.state) {
          this.broadcastState(this.state);
        }
      }
    };
  }

  private broadcastState(newState: GameState) {
    newState.lastUpdatedAt = Date.now();
    this.state = newState;
    this.notifySubscribers();
    if (this.channel) {
      this.channel.postMessage({ type: 'STATE_UPDATE', state: newState });
    }
    // Save to local storage for local persistence
    localStorage.setItem(`gather_room_storage_${newState.roomCode}`, JSON.stringify(newState));
  }

  private notifySubscribers() {
    if (this.state) {
      this.subscriptions.forEach(cb => cb({ ...this.state! }));
    }
  }

  subscribe(roomCode: string, callback: RoomSubscriptionCallback): () => void {
    if (this.currentRoomCode !== roomCode.toUpperCase()) {
      this.initChannel(roomCode);
    }

    this.subscriptions.add(callback);

    // Try loading from localStorage first, or ask host for update
    const saved = localStorage.getItem(`gather_room_storage_${roomCode.toUpperCase()}`);
    if (saved) {
      this.state = JSON.parse(saved);
      callback({ ...this.state! });
    }

    // Ping the channel to ask the host for state
    if (this.channel) {
      this.channel.postMessage({ type: 'PING' });
    }

    return () => {
      this.subscriptions.delete(callback);
      if (this.subscriptions.size === 0 && this.channel) {
        this.channel.close();
        this.channel = null;
      }
    };
  }

  createRoom(
    hostName: string, 
    avatar: string, 
    roomName: string, 
    password?: string, 
    maxPlayers?: number,
    activeGameId: string = 'impostor'
  ): GameState {
    const roomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    const hostPlayer: Player = {
      id: this.localPlayerId,
      name: hostName,
      avatar,
      isHost: true,
      status: 'connected',
      votedFor: [],
      votesReceived: 0,
      hasConfirmedVotes: false
    };

    const initialState: GameState = {
      roomCode,
      roomName: roomName || `Sala de ${hostName}`,
      status: 'lobby',
      createdAt: Date.now(),
      players: [hostPlayer],
      settings: {
        minImpostors: 1,
        maxImpostors: 2,
        category: 'Aleatório',
        hasHint: true,
        hintDifficulty: 'easy',
        maxLives: 5 // Default starting lives for Eu Duvido
      },
      activeGameId,
      currentImpostorsCount: 0,
      password: password || undefined,
      maxPlayers: maxPlayers || undefined
    };

    this.initChannel(roomCode);
    this.broadcastState(initialState);
    return initialState;
  }

  leaveRoom() {
    if (!this.state) return;
    const roomCode = this.state.roomCode;
    const remainingPlayers = this.state.players.filter(p => p.id !== this.localPlayerId);

    if (remainingPlayers.length === 0) {
      // Room is empty! Delete it.
      localStorage.removeItem(`gather_room_storage_${roomCode}`);
      if (this.channel) {
        this.channel.postMessage({ type: 'STATE_UPDATE', state: { ...this.state, status: 'deleted', players: [] } });
      }
    } else {
      // Reassign host if the leaving player was host
      const isHostLeaving = this.state.players.find(p => p.id === this.localPlayerId)?.isHost;
      if (isHostLeaving) {
        remainingPlayers[0].isHost = true;
      }
      const updatedState = {
        ...this.state,
        players: remainingPlayers
      };
      this.broadcastState(updatedState);
    }

    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
    this.state = null;
    this.currentRoomCode = '';
  }

  joinRoom(
    roomCode: string, 
    playerName: string, 
    avatar: string, 
    passwordEnter?: string
  ): { success: boolean; error?: 'room_not_found' | 'game_in_progress' | 'password_required' | 'incorrect_password' | 'room_full' } {
    const code = roomCode.toUpperCase();
    const saved = localStorage.getItem(`gather_room_storage_${code}`);
    if (!saved) return { success: false, error: 'room_not_found' };

    const currentState: GameState = JSON.parse(saved);
    if (currentState.status !== 'lobby') {
      return { success: false, error: 'game_in_progress' };
    }

    // Password Check
    if (currentState.password && currentState.password !== passwordEnter) {
      if (!passwordEnter) {
        return { success: false, error: 'password_required' };
      }
      return { success: false, error: 'incorrect_password' };
    }

    // Max Players Check
    const existingIndex = currentState.players.findIndex(p => p.id === this.localPlayerId);
    if (existingIndex === -1 && currentState.maxPlayers && currentState.maxPlayers > 0) {
      if (currentState.players.length >= currentState.maxPlayers) {
        return { success: false, error: 'room_full' };
      }
    }

    const newPlayer: Player = {
      id: this.localPlayerId,
      name: playerName,
      avatar,
      isHost: this.localPlayerId === currentState.players[0]?.id, // fallback if host disconnected
      status: 'connected',
      votedFor: [],
      votesReceived: 0,
      hasConfirmedVotes: false
    };

    if (existingIndex > -1) {
      currentState.players[existingIndex] = {
        ...currentState.players[existingIndex],
        name: playerName,
        avatar,
        status: 'connected'
      };
    } else {
      currentState.players.push(newPlayer);
    }

    this.initChannel(code);
    this.broadcastState(currentState);
    return { success: true };
  }

  updateSettings(settings: Partial<GameSettings>) {
    if (!this.state) return;
    const updatedState: GameState = {
      ...this.state,
      settings: { ...this.state.settings, ...settings }
    };
    this.broadcastState(updatedState);
  }

  updatePlayerStatus(status: 'connected' | 'ready') {
    if (!this.state) return;
    const updatedPlayers = this.state.players.map(p => {
      if (p.id === this.localPlayerId) {
        return { ...p, status };
      }
      return p;
    });
    this.broadcastState({ ...this.state, players: updatedPlayers });
  }

  updatePlayerProfile(name: string, avatar: string) {
    if (!this.state) return;
    const updatedPlayers = this.state.players.map(p => {
      if (p.id === this.localPlayerId) {
        return { ...p, name, avatar };
      }
      return p;
    });
    this.broadcastState({ ...this.state, players: updatedPlayers });
  }

  startGame(playersSetup: Partial<Player>[], activeGameId: string, currentImpostorsCount: number) {
    if (!this.state) return;
    
    const updatedPlayers = this.state.players.map(p => {
      const setup = playersSetup.find(setupPlayer => setupPlayer.id === p.id);
      return {
        ...p,
        role: setup?.role || 'innocent',
        word: setup?.word || '',
        hint: setup?.hint || '',
        votedFor: [],
        votesReceived: 0,
        hasConfirmedVotes: false
      };
    });

    const updatedState: GameState = {
      ...this.state,
      status: 'reveal',
      players: updatedPlayers,
      activeGameId,
      currentImpostorsCount,
      winner: undefined
    };

    this.broadcastState(updatedState);
  }

  startVoting() {
    if (!this.state) return;
    const updatedState: GameState = {
      ...this.state,
      status: 'voting',
      hotseatVoterIdx: this.state.isHotseat ? 0 : undefined,
      hotseatStep: this.state.isHotseat ? 'pass_to_player' : undefined
    };
    if (this.state.isHotseat) {
      this.localPlayerId = this.state.players[0].id;
    }
    this.broadcastState(updatedState);
  }

  updateDraftVotes(votedForIds: string[]) {
    if (!this.state) return;
    const updatedPlayers = this.state.players.map(p => {
      if (p.id === this.localPlayerId) {
        return { ...p, votedFor: votedForIds };
      }
      return p;
    });
    this.broadcastState({ ...this.state, players: updatedPlayers });
  }

  vote(votedForIds: string[]) {
    if (!this.state) return;

    const updatedPlayers = this.state.players.map(p => {
      if (p.id === this.localPlayerId) {
        return {
          ...p,
          votedFor: votedForIds,
          hasConfirmedVotes: true
        };
      }
      return p;
    });

    // Recalculate votes received
    const votesCountMap: Record<string, number> = {};
    updatedPlayers.forEach(p => {
      if (p.hasConfirmedVotes) {
        p.votedFor.forEach(id => {
          votesCountMap[id] = (votesCountMap[id] || 0) + 1;
        });
      }
    });

    const playersWithVotes = updatedPlayers.map(p => ({
      ...p,
      votesReceived: votesCountMap[p.id] || 0
    }));

    // Check if everyone voted
    const allVoted = playersWithVotes.every(p => p.hasConfirmedVotes);

    if (allVoted) {
      // Determine winner
      // Find the player(s) with the highest votes
      let maxVotes = 0;
      playersWithVotes.forEach(p => {
        if (p.votesReceived > maxVotes) {
          maxVotes = p.votesReceived;
        }
      });

      const mostVotedPlayers = playersWithVotes.filter(p => p.votesReceived === maxVotes && maxVotes > 0);
      
      // If there is a tie where the number of most voted players is greater than the number of impostors, impostors win!
      let winner: 'innocent' | 'impostor' = 'impostor';
      if (mostVotedPlayers.length <= (this.state.currentImpostorsCount || 1)) {
        const impostorDiscovered = mostVotedPlayers.some(p => p.role === 'impostor');
        winner = impostorDiscovered ? 'innocent' : 'impostor';
      } else {
        winner = 'impostor';
      }

      const resultsState: GameState = {
        ...this.state,
        status: 'results',
        players: playersWithVotes,
        winner
      };
      this.broadcastState(resultsState);
    } else {
      this.broadcastState({
        ...this.state,
        players: playersWithVotes
      });
    }
  }

  backToLobby() {
    if (!this.state) return;

    const resetPlayers = this.state.players.map(p => ({
      ...p,
      status: 'connected' as const,
      votedFor: [],
      votesReceived: 0,
      hasConfirmedVotes: false,
      role: undefined,
      word: undefined,
      hint: undefined,
      lives: undefined
    }));

    const lobbyState: GameState = {
      ...this.state,
      status: 'lobby',
      players: resetPlayers,
      winner: undefined,
      euDuvidoChallenge: undefined,
      showRanking: false,
      euDuvidoWinnerName: undefined
    };
    this.broadcastState(lobbyState);
  }

  startEuDuvidoRound(challenge: { category: string; question: string; ranking: string[] }, maxLives: number) {
    if (!this.state) return;
    
    // Set initial lives for players who don't have it yet (new players or first round)
    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      lives: p.lives !== undefined ? p.lives : maxLives
    }));

    const updatedState: GameState = {
      ...this.state,
      status: 'active_challenge',
      players: updatedPlayers,
      euDuvidoChallenge: challenge,
      showRanking: false,
      euDuvidoWinnerName: undefined
    };

    this.broadcastState(updatedState);
  }

  toggleEuDuvidoRanking(show: boolean) {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: show ? 'reveal_ranking' : 'active_challenge',
      showRanking: show
    });
  }

  startEuDuvidoDiscussion() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'discussion'
    });
  }

  nextEuDuvidoHotseatRound(challenge: { category: string; question: string; ranking: string[] }) {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'active_challenge',
      euDuvidoChallenge: challenge,
      showRanking: false,
      euduvidoRound: (this.state.euduvidoRound || 1) + 1
    });
  }

  showPenaltySelection() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'select_penalties'
    });
  }

  applyEuDuvidoPenalties(penalizedPlayerIds: string[]) {
    if (!this.state) return;

    // Deduct lives
    const updatedPlayers = this.state.players.map(p => {
      if (penalizedPlayerIds.includes(p.id) && p.lives !== undefined && p.lives > 0) {
        return { ...p, lives: p.lives - 1 };
      }
      return p;
    });

    // Check survivors (players with lives > 0)
    const survivors = updatedPlayers.filter(p => p.lives !== undefined && p.lives > 0);

    let nextStatus: GameState['status'] = 'results';
    let winnerName: string | undefined = undefined;

    if (survivors.length === 1) {
      nextStatus = 'game_over';
      winnerName = survivors[0].name;
    } else if (survivors.length === 0) {
      nextStatus = 'game_over';
      // If everyone is eliminated in the same round, the survivor(s) before this round wins/draw
      const prevSurvivors = this.state.players.filter(p => p.lives !== undefined && p.lives > 0);
      winnerName = prevSurvivors.map(p => p.name).join(' & ');
    }

    const updatedState: GameState = {
      ...this.state,
      status: nextStatus,
      players: updatedPlayers,
      euDuvidoWinnerName: winnerName
    };

    this.broadcastState(updatedState);
  }

  resetEuDuvidoGame() {
    if (!this.state) return;
    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      lives: undefined,
      votedFor: [],
      votesReceived: 0,
      hasConfirmedVotes: false
    }));
    this.broadcastState({
      ...this.state,
      status: 'lobby',
      players: updatedPlayers,
      euDuvidoChallenge: undefined,
      showRanking: false,
      euDuvidoWinnerName: undefined
    });
  }

  startQuemSouEuGame(category: string, roundsConfig: 5 | 10 | 15 | 'unlimited') {
    if (!this.state) return;

    const assignedWords = getRandomWordsForPlayers(category, this.state.players.length, []);

    const updatedPlayers = this.state.players.map((p, idx) => ({
      ...p,
      score: 0,
      quemsoueuWord: assignedWords[idx] || 'Indefinido',
      quemsoueuChoice: null
    }));

    const updatedState: GameState = {
      ...this.state,
      status: 'quemsoueu_countdown',
      players: updatedPlayers,
      settings: {
        ...this.state.settings,
        category,
        roundsConfig
      },
      quemsoueuCurrentRound: 1,
      quemsoueuUsedWords: assignedWords
    };

    this.broadcastState(updatedState);
  }

  setPlayerQuemSouEuChoice(choice: 'correct' | 'wrong' | null) {
    if (!this.state) return;

    const updatedPlayers = this.state.players.map(p => {
      if (p.id === this.localPlayerId) {
        return { ...p, quemsoueuChoice: choice };
      }
      return p;
    });

    const allAnswered = updatedPlayers.every(p => p.quemsoueuChoice === 'correct' || p.quemsoueuChoice === 'wrong');

    if (allAnswered) {
      // Automatically end round and tally points!
      const talliedPlayers = updatedPlayers.map(p => {
        const isCorrect = p.quemsoueuChoice === 'correct';
        return {
          ...p,
          score: (p.score || 0) + (isCorrect ? 1 : 0)
        };
      });

      this.broadcastState({
        ...this.state,
        status: 'quemsoueu_results',
        players: talliedPlayers
      });
    } else {
      this.broadcastState({
        ...this.state,
        players: updatedPlayers
      });
    }
  }

  endQuemSouEuRound() {
    if (!this.state) return;

    // Tally points: +1 for correct, 0 for wrong/unmarked
    const updatedPlayers = this.state.players.map(p => {
      const isCorrect = p.quemsoueuChoice === 'correct';
      return {
        ...p,
        score: (p.score || 0) + (isCorrect ? 1 : 0)
      };
    });

    this.broadcastState({
      ...this.state,
      status: 'quemsoueu_results',
      players: updatedPlayers
    });
  }

  advanceQuemSouEuRound() {
    if (!this.state) return;

    const roundsConfig = this.state.settings.roundsConfig || 10;
    const category = this.state.settings.category;
    const currentRound = this.state.quemsoueuCurrentRound || 1;

    // Check if game is over
    if (roundsConfig !== 'unlimited' && currentRound >= roundsConfig) {
      this.finishQuemSouEuGame();
      return;
    }

    const nextRound = currentRound + 1;

    // Record words to avoid repeating them in future rounds if possible
    const currentWords = this.state.players.map(p => p.quemsoueuWord).filter(Boolean) as string[];
    const nextUsedWords = [...(this.state.quemsoueuUsedWords || []), ...currentWords];

    // Pick new unique words
    const assignedWords = getRandomWordsForPlayers(category, this.state.players.length, nextUsedWords);

    const updatedPlayers = this.state.players.map((p, idx) => ({
      ...p,
      quemsoueuWord: assignedWords[idx] || 'Indefinido',
      quemsoueuChoice: null
    }));

    this.broadcastState({
      ...this.state,
      status: 'quemsoueu_countdown',
      players: updatedPlayers,
      quemsoueuCurrentRound: nextRound,
      quemsoueuUsedWords: nextUsedWords
    });
  }

  finishQuemSouEuGame() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'quemsoueu_gameover'
    });
  }

  resetQuemSouEuGame() {
    if (!this.state) return;
    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      score: undefined,
      quemsoueuWord: undefined,
      quemsoueuChoice: undefined
    }));

    this.broadcastState({
      ...this.state,
      status: 'lobby',
      players: updatedPlayers,
      quemsoueuCurrentRound: undefined,
      quemsoueuUsedWords: undefined
    });
  }

  setQuemSouEuStatus(status: GameState['status']) {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status
    });
  }

  // EMOJI QUIZ GAME METHODS
  startEmojiQuizGame(category: string, roundsConfig: 5 | 10 | 15 | 'unlimited', mode: 'typing' | 'spoken') {
    if (!this.state) return;

    const firstChallenge = getRandomEmojiQuizChallenge(category, []);

    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      score: 0,
      emojiquizAnswer: null,
      emojiquizCorrect: null
    }));

    const updatedState: GameState = {
      ...this.state,
      status: 'emojiquiz_round',
      players: updatedPlayers,
      settings: {
        ...this.state.settings,
        category,
        roundsConfig,
        emojiquizMode: mode
      },
      emojiquizCurrentRound: 1,
      emojiquizWinnerId: null,
      emojiquizChallenge: {
        id: firstChallenge.id,
        category: firstChallenge.category,
        emojis: firstChallenge.emojis,
        answer: firstChallenge.answer,
        acceptedAnswers: firstChallenge.acceptedAnswers
      },
      emojiquizUsedChallengeIds: [firstChallenge.id],
      emojiquizSkipVotes: []
    };

    this.broadcastState(updatedState);
  }

  submitEmojiQuizAnswer(answer: string) {
    if (!this.state || this.state.status !== 'emojiquiz_round') return;
    if (!this.state.emojiquizChallenge) return;

    const isCorrect = isAnswerCorrect(
      answer,
      [this.state.emojiquizChallenge.answer, ...this.state.emojiquizChallenge.acceptedAnswers]
    );

    const updatedPlayers = this.state.players.map(p => {
      if (p.id === this.localPlayerId) {
        return {
          ...p,
          emojiquizAnswer: answer,
          emojiquizCorrect: isCorrect,
          score: (p.score || 0) + (isCorrect ? 1 : 0)
        };
      }
      return p;
    });

    const hasWinner = isCorrect;
    const nextStatus = hasWinner ? 'emojiquiz_results' : 'emojiquiz_round';

    this.broadcastState({
      ...this.state,
      status: nextStatus,
      players: updatedPlayers,
      emojiquizWinnerId: hasWinner ? this.localPlayerId : null
    });
  }

  submitSpokenWinner(winnerId: string | null) {
    if (!this.state || this.state.status !== 'emojiquiz_round') return;

    const updatedPlayers = this.state.players.map(p => {
      if (winnerId !== null && p.id === winnerId) {
        return {
          ...p,
          score: (p.score || 0) + 1
        };
      }
      return p;
    });

    this.broadcastState({
      ...this.state,
      status: 'emojiquiz_results',
      players: updatedPlayers,
      emojiquizWinnerId: winnerId
    });
  }

  advanceEmojiQuizRound() {
    if (!this.state) return;

    const roundsConfig = this.state.settings.roundsConfig || 10;
    const category = this.state.settings.category;
    const currentRound = this.state.emojiquizCurrentRound || 1;

    // Check if game is over
    if (roundsConfig !== 'unlimited' && currentRound >= roundsConfig) {
      this.finishEmojiQuizGame();
      return;
    }

    const nextRound = currentRound + 1;
    const usedIds = this.state.emojiquizUsedChallengeIds || [];
    const nextChallenge = getRandomEmojiQuizChallenge(category, usedIds);

    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      emojiquizAnswer: null,
      emojiquizCorrect: null
    }));

    this.broadcastState({
      ...this.state,
      status: 'emojiquiz_round',
      players: updatedPlayers,
      emojiquizCurrentRound: nextRound,
      emojiquizWinnerId: null,
      emojiquizChallenge: {
        id: nextChallenge.id,
        category: nextChallenge.category,
        emojis: nextChallenge.emojis,
        answer: nextChallenge.answer,
        acceptedAnswers: nextChallenge.acceptedAnswers
      },
      emojiquizUsedChallengeIds: [...usedIds, nextChallenge.id],
      emojiquizSkipVotes: []
    });
  }

  finishEmojiQuizGame() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'emojiquiz_gameover'
    });
  }

  resetEmojiQuizGame() {
    if (!this.state) return;

    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      score: undefined,
      emojiquizAnswer: undefined,
      emojiquizCorrect: undefined
    }));

    this.broadcastState({
      ...this.state,
      status: 'lobby',
      players: updatedPlayers,
      emojiquizCurrentRound: undefined,
      emojiquizChallenge: undefined,
      emojiquizWinnerId: undefined,
      emojiquizUsedChallengeIds: undefined,
      emojiquizSkipVotes: undefined
    });
  }

  voteToSkipEmojiQuiz() {
    if (!this.state) return;

    if (this.state.isHotseat) {
      this.advanceHotseatEmojiQuizRound();
      return;
    }

    const votes = this.state.emojiquizSkipVotes || [];
    const newVotes = votes.includes(this.localPlayerId)
      ? votes.filter(id => id !== this.localPlayerId)
      : [...votes, this.localPlayerId];

    const activePlayers = this.state.players;
    
    if (newVotes.length >= activePlayers.length) {
      this.advanceEmojiQuizRound();
    } else {
      this.broadcastState({
        ...this.state,
        emojiquizSkipVotes: newVotes
      });
    }
  }

  // QUIZ ROYALE GAME METHODS
  startQuizRoyaleGame(category: string, difficulty: 'easy' | 'medium' | 'hard' | 'random', numQuestions: 10 | 20 | 30, timeLimit: 10 | 20 | 30) {
    if (!this.state) return;

    const firstQuestion = getRandomQuizRoyaleQuestion(category, difficulty, []);

    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      score: 0,
      quizroyaleAnswer: null,
      quizroyaleAnswerTimeMs: null,
      quizroyaleCorrectCount: 0,
      quizroyaleTotalTimeMs: 0,
      emojiquizCorrect: null
    }));

    const updatedState: GameState = {
      ...this.state,
      status: 'quizroyale_countdown',
      players: updatedPlayers,
      settings: {
        ...this.state.settings,
        category,
        quizroyaleDifficulty: difficulty,
        quizroyaleQuestionsCount: numQuestions,
        quizroyaleTimeLimit: timeLimit
      },
      quizroyaleCurrentQuestionNum: 1,
      quizroyaleQuestion: {
        id: firstQuestion.id,
        category: firstQuestion.category,
        difficulty: firstQuestion.difficulty,
        question: firstQuestion.question,
        options: firstQuestion.options,
        correctOption: firstQuestion.correctOption
      },
      quizroyaleUsedQuestionIds: [firstQuestion.id],
      isPaused: false
    };

    this.broadcastState(updatedState);
  }

  submitQuizRoyaleAnswer(answer: 'A' | 'B' | 'C' | 'D') {
    if (!this.state || this.state.status !== 'quizroyale_round') return;

    const startTime = this.state.quizroyaleQuestionStartTime || Date.now();
    const elapsed = Date.now() - startTime;

    const updatedPlayers = this.state.players.map(p => {
      if (p.id === this.localPlayerId) {
        return {
          ...p,
          quizroyaleAnswer: answer,
          quizroyaleAnswerTimeMs: elapsed
        };
      }
      return p;
    });

    // Check if everyone has submitted
    const allSubmitted = updatedPlayers.every(p => p.quizroyaleAnswer !== null && p.quizroyaleAnswer !== undefined);

    if (allSubmitted) {
      // Tally immediately!
      this.tallyQuizRoyaleScoreAndReveal(updatedPlayers);
    } else {
      this.broadcastState({
        ...this.state,
        players: updatedPlayers
      });
    }
  }

  revealQuizRoyaleAnswer() {
    if (!this.state || this.state.status !== 'quizroyale_round') return;
    this.tallyQuizRoyaleScoreAndReveal(this.state.players);
  }

  private tallyQuizRoyaleScoreAndReveal(currentPlayers: Player[]) {
    if (!this.state || !this.state.quizroyaleQuestion) return;

    const correctOpt = this.state.quizroyaleQuestion.correctOption;
    const timeLimit = this.state.settings.quizroyaleTimeLimit || 10;
    const timeLimitMs = timeLimit * 1000;

    const updatedPlayers = currentPlayers.map(p => {
      const isCorrect = p.quizroyaleAnswer === correctOpt;
      const elapsed = p.quizroyaleAnswerTimeMs || timeLimitMs;
      
      let speedBonus = 0;
      if (isCorrect) {
        const speedRatio = Math.max(0, (timeLimitMs - elapsed) / timeLimitMs);
        speedBonus = Math.round(speedRatio * 100); // Max bonus is 100 points
      }

      return {
        ...p,
        emojiquizCorrect: isCorrect,
        score: (p.score || 0) + (isCorrect ? (100 + speedBonus) : 0),
        quizroyaleCorrectCount: (p.quizroyaleCorrectCount || 0) + (isCorrect ? 1 : 0),
        quizroyaleTotalTimeMs: (p.quizroyaleTotalTimeMs || 0) + elapsed
      };
    });

    this.broadcastState({
      ...this.state,
      status: 'quizroyale_reveal',
      players: updatedPlayers
    });
  }

  showQuizRoyaleRanking() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'quizroyale_ranking'
    });
  }

  advanceQuizRoyaleQuestion() {
    if (!this.state) return;

    const totalQuestionsNum = this.state.settings.quizroyaleQuestionsCount || 10;
    const currentNum = this.state.quizroyaleCurrentQuestionNum || 1;

    if (currentNum >= totalQuestionsNum) {
      this.finishQuizRoyaleGame();
      return;
    }

    const nextNum = currentNum + 1;
    const usedIds = this.state.quizroyaleUsedQuestionIds || [];
    const nextQuestion = getRandomQuizRoyaleQuestion(
      this.state.settings.category,
      this.state.settings.quizroyaleDifficulty || 'random',
      usedIds
    );

    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      quizroyaleAnswer: null,
      quizroyaleAnswerTimeMs: null,
      emojiquizCorrect: null
    }));

    const turnOrder = this.state.isHotseat ? this.state.players.map(p => p.id).sort(() => Math.random() - 0.5) : undefined;
    if (this.state.isHotseat && turnOrder) {
      this.localPlayerId = turnOrder[0];
    }

    this.broadcastState({
      ...this.state,
      status: this.state.isHotseat ? 'quizroyale_round' : 'quizroyale_countdown',
      players: updatedPlayers,
      quizroyaleCurrentQuestionNum: nextNum,
      quizroyaleQuestion: {
        id: nextQuestion.id,
        category: nextQuestion.category,
        difficulty: nextQuestion.difficulty,
        question: nextQuestion.question,
        options: nextQuestion.options,
        correctOption: nextQuestion.correctOption
      },
      quizroyaleUsedQuestionIds: [...usedIds, nextQuestion.id],
      isPaused: false,
      hotseatCurrentPlayerIdx: this.state.isHotseat ? 0 : undefined,
      hotseatStep: this.state.isHotseat ? 'pass_to_player' : undefined,
      hotseatTurnOrder: turnOrder,
      quizroyaleGainedPoints: {}
    });
  }

  finishQuizRoyaleGame() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'quizroyale_gameover'
    });
  }

  resetQuizRoyaleGame() {
    if (!this.state) return;

    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      score: undefined,
      quizroyaleAnswer: undefined,
      quizroyaleAnswerTimeMs: undefined,
      quizroyaleCorrectCount: undefined,
      quizroyaleTotalTimeMs: undefined,
      emojiquizCorrect: undefined
    }));

    this.broadcastState({
      ...this.state,
      status: 'lobby',
      players: updatedPlayers,
      quizroyaleCurrentQuestionNum: undefined,
      quizroyaleQuestion: undefined,
      quizroyaleQuestionStartTime: undefined,
      quizroyaleUsedQuestionIds: undefined
    });
  }

  startQuizRoyaleQuestionRound() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'quizroyale_round',
      quizroyaleQuestionStartTime: Date.now(),
      isPaused: false
    });
  }

  togglePauseGame() {
    if (!this.state) return;
    const nextPaused = !this.state.isPaused;

    let updatedStartTime = this.state.quizroyaleQuestionStartTime;
    if (!nextPaused && this.state.quizroyaleQuestionStartTime && this.state.quizroyalePauseTime) {
      const pausedDuration = Date.now() - this.state.quizroyalePauseTime;
      updatedStartTime = this.state.quizroyaleQuestionStartTime + pausedDuration;
    }

    this.broadcastState({
      ...this.state,
      isPaused: nextPaused,
      quizroyaleQuestionStartTime: updatedStartTime,
      quizroyalePauseTime: nextPaused ? Date.now() : undefined
    });
  }

  // HOTSEAT (PASSA O CELULAR) METHODS
  createHotseatRoom(
    playerNames: string[],
    activeGameId: string,
    category: string,
    settings: Partial<GameSettings>
  ): GameState {
    const roomCode = 'HOTSEAT';
    const playerObjects: Player[] = playerNames.map((name, idx) => ({
      id: `hs_${idx}`,
      name,
      avatar: AVATARS[idx % AVATARS.length] || '🐶',
      isHost: idx === 0,
      status: 'connected',
      votedFor: [],
      votesReceived: 0,
      hasConfirmedVotes: false
    }));

    this.localPlayerId = 'hs_0';

    const initialState: GameState = {
      roomCode,
      roomName: `Partida Passa o Celular`,
      status: 'lobby',
      players: playerObjects,
      settings: {
        minImpostors: 1,
        maxImpostors: 2,
        category: category || 'Aleatório',
        hasHint: true,
        hintDifficulty: 'easy',
        maxLives: 5,
        ...settings
      },
      activeGameId,
      currentImpostorsCount: 0,
      isHotseat: true,
      hotseatCurrentPlayerIdx: 0,
      hotseatStep: 'pass_to_player'
    };

    this.initChannel(roomCode);
    this.broadcastState(initialState);
    return initialState;
  }

  startHotseatGame() {
    if (!this.state) return;
    const { players: currentPlayers, settings: currentSettings, activeGameId } = this.state;

    let updatedPlayers: Player[] = currentPlayers.map(p => ({
      ...p,
      score: 0,
      votedFor: [],
      votesReceived: 0,
      hasConfirmedVotes: false,
      role: undefined,
      word: undefined,
      hint: undefined,
      lives: undefined,
      quemsoueuWord: undefined,
      quemsoueuChoice: undefined,
      emojiquizAnswer: undefined,
      emojiquizCorrect: undefined,
      quizroyaleAnswer: undefined,
      quizroyaleAnswerTimeMs: undefined,
      quizroyaleCorrectCount: undefined,
      quizroyaleTotalTimeMs: undefined
    }));

    if (activeGameId === 'impostor') {
      const minImp = currentSettings.minImpostors || 1;
      const maxImp = currentSettings.maxImpostors || 1;
      const possibleCount = Math.floor(Math.random() * (maxImp - minImp + 1)) + minImp;
      const finalImpostorsCount = Math.min(possibleCount, currentPlayers.length - 1);
      const wordEntry = getRandomWord(currentSettings.category);

      const shuffled = [...updatedPlayers].sort(() => Math.random() - 0.5);
      const impostorIds = shuffled.slice(0, finalImpostorsCount).map(p => p.id);

      updatedPlayers = updatedPlayers.map(p => {
        const isImp = impostorIds.includes(p.id);
        return {
          ...p,
          role: (isImp ? 'impostor' : 'innocent') as 'impostor' | 'innocent',
          word: isImp ? undefined : wordEntry.word,
          hint: isImp && currentSettings.hasHint ? wordEntry.hints[currentSettings.hintDifficulty] : undefined
        };
      });

      this.localPlayerId = updatedPlayers[0].id;
      this.broadcastState({
        ...this.state,
        status: 'reveal',
        players: updatedPlayers,
        hotseatCurrentPlayerIdx: 0,
        hotseatStep: 'pass_to_player',
        currentImpostorsCount: finalImpostorsCount
      });

    } else if (activeGameId === 'quemsoueu') {
      const words = getRandomWordsForPlayers(currentSettings.category, updatedPlayers.length, []);
      updatedPlayers = updatedPlayers.map((p, idx) => ({
        ...p,
        quemsoueuWord: words[idx],
        quemsoueuChoice: null
      }));

      this.localPlayerId = updatedPlayers[0].id;
      this.broadcastState({
        ...this.state,
        status: 'quemsoueu_round',
        players: updatedPlayers,
        quemsoueuCurrentRound: 1,
        quemsoueuUsedWords: words,
        hotseatCurrentPlayerIdx: 0,
        hotseatStep: 'pass_to_player'
      });

    } else if (activeGameId === 'emojiquiz') {
      const firstChallenge = getRandomEmojiQuizChallenge(currentSettings.category, []);
      this.broadcastState({
        ...this.state,
        status: 'emojiquiz_round',
        players: updatedPlayers,
        emojiquizCurrentRound: 1,
        emojiquizWinnerId: null,
        emojiquizChallenge: {
          id: firstChallenge.id,
          category: firstChallenge.category,
          emojis: firstChallenge.emojis,
          answer: firstChallenge.answer,
          acceptedAnswers: firstChallenge.acceptedAnswers
        },
        emojiquizUsedChallengeIds: [firstChallenge.id],
        hotseatCurrentPlayerIdx: 0,
        hotseatStep: 'pass_to_player',
        emojiquizSpeedrunTimes: {},
        emojiquizTimeTrialScores: {}
      });

    } else if (activeGameId === 'quizroyale') {
      const firstQuestion = getRandomQuizRoyaleQuestion(currentSettings.category, currentSettings.quizroyaleDifficulty || 'random', []);
      const turnOrder = updatedPlayers.map(p => p.id).sort(() => Math.random() - 0.5);

      this.localPlayerId = turnOrder[0];
      this.broadcastState({
        ...this.state,
        status: 'quizroyale_round',
        players: updatedPlayers,
        quizroyaleCurrentQuestionNum: 1,
        quizroyaleQuestion: {
          id: firstQuestion.id,
          category: firstQuestion.category,
          difficulty: firstQuestion.difficulty,
          question: firstQuestion.question,
          options: firstQuestion.options,
          correctOption: firstQuestion.correctOption
        },
        quizroyaleUsedQuestionIds: [firstQuestion.id],
        hotseatCurrentPlayerIdx: 0,
        hotseatStep: 'pass_to_player',
        hotseatTurnOrder: turnOrder,
        isPaused: false,
        quizroyaleGainedPoints: {}
      });

    } else if (activeGameId === 'colormatch') {
      this.broadcastState({
        ...this.state,
        players: updatedPlayers,
        colormatchCurrentRound: 0
      });
      this.startColorMatchGame();
    } else if (activeGameId === 'euduvido') {
      const firstChallenge = getRandomChallenge(currentSettings.category);
      const startLives = currentSettings.maxLives || 5;
      updatedPlayers = updatedPlayers.map(p => ({
        ...p,
        lives: startLives
      }));

      this.broadcastState({
        ...this.state,
        status: 'active_challenge',
        players: updatedPlayers,
        euDuvidoChallenge: firstChallenge,
        euduvidoRound: 1,
        euduvidoMaxRounds: 8,
        showRanking: false,
        euDuvidoWinnerName: undefined
      });
    }
  }

  nextHotseatTurn() {
    if (!this.state) return;
    const currentIdx = this.state.hotseatCurrentPlayerIdx || 0;
    const nextIdx = (currentIdx + 1) % this.state.players.length;

    this.localPlayerId = this.state.players[nextIdx].id;

    this.broadcastState({
      ...this.state,
      hotseatCurrentPlayerIdx: nextIdx,
      hotseatStep: 'pass_to_player'
    });
  }

  setHotseatStep(step: 'pass_to_player' | 'reveal_info' | 'active_play' | 'voting_turn' | 'results') {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      hotseatStep: step
    });
  }

  submitHotseatImpostorVote(voterId: string, votedForIds: string[]) {
    if (!this.state) return;

    const updatedPlayers = this.state.players.map(p => {
      if (p.id === voterId) {
        return {
          ...p,
          votedFor: votedForIds,
          hasConfirmedVotes: true
        };
      }
      return p;
    });

    const nextVoterIdx = (this.state.hotseatVoterIdx || 0) + 1;
    const allVoted = nextVoterIdx >= updatedPlayers.length;

    if (allVoted) {
      const votesCountMap: Record<string, number> = {};
      updatedPlayers.forEach(p => {
        p.votedFor.forEach(id => {
          votesCountMap[id] = (votesCountMap[id] || 0) + 1;
        });
      });

      const playersWithVotes = updatedPlayers.map(p => ({
        ...p,
        votesReceived: votesCountMap[p.id] || 0
      }));

      let maxVotes = 0;
      playersWithVotes.forEach(p => {
        if (p.votesReceived > maxVotes) {
          maxVotes = p.votesReceived;
        }
      });

      const mostVotedPlayers = playersWithVotes.filter(p => p.votesReceived === maxVotes && maxVotes > 0);
      
      let winner: 'innocent' | 'impostor' = 'impostor';
      if (mostVotedPlayers.length <= (this.state.currentImpostorsCount || 1)) {
        const impostorDiscovered = mostVotedPlayers.some(p => p.role === 'impostor');
        winner = impostorDiscovered ? 'innocent' : 'impostor';
      } else {
        winner = 'impostor';
      }

      this.broadcastState({
        ...this.state,
        status: 'results',
        players: playersWithVotes,
        winner,
        hotseatStep: 'results'
      });
    } else {
      this.broadcastState({
        ...this.state,
        players: updatedPlayers,
        hotseatVoterIdx: nextVoterIdx,
        hotseatStep: 'pass_to_player'
      });
    }
  }

  submitHotseatQuemSouEuChoice(choice: 'correct' | 'wrong') {
    if (!this.state) return;
    const currentIdx = this.state.hotseatCurrentPlayerIdx || 0;
    const activePlayer = this.state.players[currentIdx];

    const updatedPlayers = this.state.players.map(p => {
      if (p.id === activePlayer.id) {
        return {
          ...p,
          score: (p.score || 0) + (choice === 'correct' ? 1 : 0),
          quemsoueuChoice: choice
        };
      }
      return p;
    });

    const isLastPlayerOfRound = currentIdx === updatedPlayers.length - 1;

    if (isLastPlayerOfRound) {
      this.broadcastState({
        ...this.state,
        status: 'quemsoueu_results',
        players: updatedPlayers,
        hotseatStep: 'results'
      });
    } else {
      const nextIdx = currentIdx + 1;
      this.localPlayerId = updatedPlayers[nextIdx].id;
      this.broadcastState({
        ...this.state,
        players: updatedPlayers,
        hotseatCurrentPlayerIdx: nextIdx,
        hotseatStep: 'pass_to_player'
      });
    }
  }

  advanceHotseatQuemSouEuRound() {
    if (!this.state) return;
    const nextRoundNum = (this.state.quemsoueuCurrentRound || 1) + 1;
    const totalRounds = this.state.settings.roundsConfig || 10;

    if (totalRounds !== 'unlimited' && nextRoundNum > Number(totalRounds)) {
      this.broadcastState({
        ...this.state,
        status: 'quemsoueu_gameover'
      });
      return;
    }

    const words = getRandomWordsForPlayers(this.state.settings.category, this.state.players.length, this.state.quemsoueuUsedWords || []);
    const updatedPlayers = this.state.players.map((p, idx) => ({
      ...p,
      quemsoueuWord: words[idx],
      quemsoueuChoice: null
    }));

    this.localPlayerId = updatedPlayers[0].id;
    this.broadcastState({
      ...this.state,
      status: 'quemsoueu_round',
      players: updatedPlayers,
      quemsoueuCurrentRound: nextRoundNum,
      hotseatCurrentPlayerIdx: 0,
      hotseatStep: 'pass_to_player'
    });
  }

  submitHotseatEmojiQuizAnswer(answer: string) {
    if (!this.state || this.state.status !== 'emojiquiz_round') return;
    if (!this.state.emojiquizChallenge) return;

    const currentIdx = this.state.hotseatCurrentPlayerIdx || 0;
    const activePlayer = this.state.players[currentIdx];

    const isCorrect = isAnswerCorrect(
      answer,
      [this.state.emojiquizChallenge.answer, ...this.state.emojiquizChallenge.acceptedAnswers]
    );

    const updatedPlayers = this.state.players.map(p => {
      if (p.id === activePlayer.id) {
        return {
          ...p,
          emojiquizAnswer: answer,
          emojiquizCorrect: isCorrect,
          score: (p.score || 0) + (isCorrect ? 1 : 0)
        };
      }
      return p;
    });

    const isLastPlayerOfRound = currentIdx === updatedPlayers.length - 1;

    if (isLastPlayerOfRound) {
      const correctPlayer = updatedPlayers.find(p => p.emojiquizCorrect);
      this.broadcastState({
        ...this.state,
        status: 'emojiquiz_results',
        players: updatedPlayers,
        emojiquizWinnerId: correctPlayer ? correctPlayer.id : null,
        hotseatStep: 'results'
      });
    } else {
      const nextIdx = currentIdx + 1;
      this.localPlayerId = updatedPlayers[nextIdx].id;
      this.broadcastState({
        ...this.state,
        players: updatedPlayers,
        hotseatCurrentPlayerIdx: nextIdx,
        hotseatStep: 'pass_to_player'
      });
    }
  }

  submitHotseatTimeTrialScore(score: number) {
    if (!this.state || this.state.status !== 'emojiquiz_round') return;
    const currentIdx = this.state.hotseatCurrentPlayerIdx || 0;
    const activePlayer = this.state.players[currentIdx];

    const currentScores = { ...(this.state.emojiquizTimeTrialScores || {}) };
    currentScores[activePlayer.id] = score;

    const isLastPlayer = currentIdx === this.state.players.length - 1;

    if (isLastPlayer) {
      // Find highest score
      let maxScore = -1;
      let winnerId: string | null = null;
      let isTie = false;

      Object.entries(currentScores).forEach(([playerId, s]) => {
        if (s > maxScore) {
          maxScore = s;
          winnerId = playerId;
          isTie = false;
        } else if (s === maxScore && maxScore > 0) {
          isTie = true;
        }
      });

      // Update general scores of the players
      const updatedPlayers = this.state.players.map(p => {
        const gotPoint = !isTie && winnerId === p.id && maxScore > 0;
        return {
          ...p,
          score: (p.score || 0) + (gotPoint ? 1 : 0)
        };
      });

      this.broadcastState({
        ...this.state,
        status: 'emojiquiz_results',
        players: updatedPlayers,
        emojiquizWinnerId: isTie ? null : winnerId,
        emojiquizTimeTrialScores: currentScores,
        hotseatStep: 'results'
      });
    } else {
      const nextIdx = currentIdx + 1;
      this.broadcastState({
        ...this.state,
        emojiquizTimeTrialScores: currentScores,
        hotseatCurrentPlayerIdx: nextIdx,
        hotseatStep: 'pass_to_player'
      });
    }
  }

  submitHotseatSpeedrunTime(timeMs: number) {
    if (!this.state || this.state.status !== 'emojiquiz_round') return;
    const currentIdx = this.state.hotseatCurrentPlayerIdx || 0;
    const activePlayer = this.state.players[currentIdx];

    const currentTimes = { ...(this.state.emojiquizSpeedrunTimes || {}) };
    currentTimes[activePlayer.id] = timeMs;

    const isLastPlayer = currentIdx === this.state.players.length - 1;

    if (isLastPlayer) {
      // Find lowest time (meaning fastest)
      let minTime = Infinity;
      let winnerId: string | null = null;
      let isTie = false;

      Object.entries(currentTimes).forEach(([playerId, t]) => {
        if (t < minTime && t > 0) {
          minTime = t;
          winnerId = playerId;
          isTie = false;
        } else if (t === minTime && minTime < Infinity) {
          isTie = true;
        }
      });

      // Update general scores
      const updatedPlayers = this.state.players.map(p => {
        const gotPoint = !isTie && winnerId === p.id && minTime < Infinity;
        return {
          ...p,
          score: (p.score || 0) + (gotPoint ? 1 : 0)
        };
      });

      this.broadcastState({
        ...this.state,
        status: 'emojiquiz_results',
        players: updatedPlayers,
        emojiquizWinnerId: isTie ? null : winnerId,
        emojiquizSpeedrunTimes: currentTimes,
        hotseatStep: 'results'
      });
    } else {
      const nextIdx = currentIdx + 1;
      this.broadcastState({
        ...this.state,
        emojiquizSpeedrunTimes: currentTimes,
        hotseatCurrentPlayerIdx: nextIdx,
        hotseatStep: 'pass_to_player'
      });
    }
  }

  advanceHotseatEmojiQuizRound() {
    if (!this.state) return;

    const roundsConfig = this.state.settings.roundsConfig || 10;
    const category = this.state.settings.category;
    const currentRound = this.state.emojiquizCurrentRound || 1;

    if (roundsConfig !== 'unlimited' && currentRound >= roundsConfig) {
      this.finishEmojiQuizGame();
      return;
    }

    const nextRound = currentRound + 1;
    const usedIds = this.state.emojiquizUsedChallengeIds || [];
    const nextChallenge = getRandomEmojiQuizChallenge(category, usedIds);

    const updatedPlayers = this.state.players.map(p => ({
      ...p,
      emojiquizAnswer: null,
      emojiquizCorrect: null
    }));

    this.localPlayerId = updatedPlayers[0].id;
    this.broadcastState({
      ...this.state,
      status: 'emojiquiz_round',
      players: updatedPlayers,
      emojiquizCurrentRound: nextRound,
      emojiquizWinnerId: null,
      emojiquizChallenge: {
        id: nextChallenge.id,
        category: nextChallenge.category,
        emojis: nextChallenge.emojis,
        answer: nextChallenge.answer,
        acceptedAnswers: nextChallenge.acceptedAnswers
      },
      emojiquizUsedChallengeIds: [...usedIds, nextChallenge.id],
      hotseatCurrentPlayerIdx: 0,
      hotseatStep: 'pass_to_player',
      emojiquizSkipVotes: [],
      emojiquizSpeedrunTimes: {},
      emojiquizTimeTrialScores: {}
    });
  }

  submitHotseatQuizRoyaleAnswer(answer: 'A' | 'B' | 'C' | 'D', timeMs?: number) {
    if (!this.state || this.state.status !== 'quizroyale_round') return;
    if (!this.state.quizroyaleQuestion) return;

    const currentIdx = this.state.hotseatCurrentPlayerIdx || 0;
    const turnOrder = this.state.hotseatTurnOrder || [];
    const activePlayerId = turnOrder[currentIdx];

    const isCorrect = answer === this.state.quizroyaleQuestion.correctOption;
    const reactionTime = timeMs !== undefined ? timeMs : 1000;

    const updatedPlayers = this.state.players.map(p => {
      if (p.id === activePlayerId) {
        return {
          ...p,
          quizroyaleAnswer: answer,
          quizroyaleAnswerTimeMs: reactionTime,
          quizroyaleCorrectCount: (p.quizroyaleCorrectCount || 0) + (isCorrect ? 1 : 0)
        };
      }
      return p;
    });

    const isLastPlayerOfRound = currentIdx === turnOrder.length - 1;

    if (isLastPlayerOfRound) {
      // Calculate speed-based points for players who got it correct
      const correctPlayers = updatedPlayers.filter(p => p.quizroyaleAnswer === this.state?.quizroyaleQuestion?.correctOption);
      const sortedCorrect = [...correctPlayers].sort((a, b) => (a.quizroyaleAnswerTimeMs || 0) - (b.quizroyaleAnswerTimeMs || 0));

      const gainedPoints: Record<string, number> = {};
      updatedPlayers.forEach(p => {
        gainedPoints[p.id] = 0;
      });

      sortedCorrect.forEach((p, idx) => {
        let pts = 40;
        if (idx === 0) pts = 100;
        else if (idx === 1) pts = 80;
        else if (idx === 2) pts = 60;
        else if (idx === 3) pts = 50;
        gainedPoints[p.id] = pts;
      });

      const playersWithUpdatedScores = updatedPlayers.map(p => {
        const pts = gainedPoints[p.id] || 0;
        return {
          ...p,
          score: (p.score || 0) + pts
        };
      });

      this.broadcastState({
        ...this.state,
        status: 'quizroyale_reveal',
        players: playersWithUpdatedScores,
        quizroyaleGainedPoints: gainedPoints,
        hotseatStep: 'results'
      });
    } else {
      const nextIdx = currentIdx + 1;
      this.localPlayerId = turnOrder[nextIdx];
      this.broadcastState({
        ...this.state,
        players: updatedPlayers,
        hotseatCurrentPlayerIdx: nextIdx,
        hotseatStep: 'pass_to_player'
      });
    }
  }

  // COLOR MATCH GAME LOGIC AND METHODS
  startColorMatchGame() {
    if (!this.state) return;
    const currentRound = (this.state.colormatchCurrentRound || 0) + 1;
    const playersCount = this.state.players.length;
    // Rotate describer turn so everyone gets equal turns
    const describerIdx = (currentRound - 1) % playersCount;
    const describerId = this.state.players[describerIdx].id;

    // Pick target color
    const category = this.state.settings.category || 'Aleatório';
    const difficulty = this.state.settings.colormatchDifficulty || 'medium';
    const targetColor = this.getRandomColorMatchColor(difficulty, category);

    // Reset scores if round 1
    const updatedPlayers = this.state.players.map(p => {
      if (currentRound === 1) {
        return { ...p, score: 0 };
      }
      return p;
    });

    this.broadcastState({
      ...this.state,
      status: 'colormatch_round',
      players: updatedPlayers,
      colormatchCurrentRound: currentRound,
      colormatchDescriberId: describerId,
      colormatchTargetColor: targetColor,
      colormatchSubmissions: {},
      colormatchRoundLeaderboard: undefined,
      hotseatCurrentPlayerIdx: 0,
      hotseatStep: 'pass_to_player'
    });
  }

  submitColorMatchMatch(playerId: string, h: number, s: number, l: number) {
    if (!this.state || !this.state.colormatchTargetColor) return;

    const target = this.state.colormatchTargetColor;
    const deltaE = this.calculateDeltaE([target.h, target.s, target.l], [h, s, l]);
    // Perceptual exponential decay scoring mapping
    const rawScore = 100 * Math.exp(-0.015 * deltaE);
    const score = Math.round(rawScore * 10) / 10; // 1 decimal place precision

    const submissions = {
      ...(this.state.colormatchSubmissions || {}),
      [playerId]: { h, s, l, score, deltaE }
    };

    // Check if everyone (except describer) has submitted
    const nonDescribers = this.state.players.filter(p => p.id !== this.state?.colormatchDescriberId);
    const allSubmitted = nonDescribers.every(p => submissions[p.id] !== undefined);

    if (allSubmitted) {
      // Calculate round leaderboard and accumulate scores
      const updatedPlayers = this.state.players.map(p => {
        const sub = submissions[p.id];
        const points = sub ? sub.score : 0;
        return {
          ...p,
          score: Math.round(((p.score || 0) + points) * 10) / 10
        };
      });

      const roundLeaderboard = updatedPlayers
        .filter(p => p.id !== this.state?.colormatchDescriberId)
        .map(p => ({
          playerId: p.id,
          name: p.name,
          avatar: p.avatar,
          score: p.score || 0,
          scoreThisRound: submissions[p.id]?.score || 0
        }))
        .sort((a, b) => b.scoreThisRound - a.scoreThisRound);

      this.broadcastState({
        ...this.state,
        status: 'colormatch_reveal',
        players: updatedPlayers,
        colormatchSubmissions: submissions,
        colormatchRoundLeaderboard: roundLeaderboard,
        hotseatStep: 'results'
      });
    } else {
      this.broadcastState({
        ...this.state,
        colormatchSubmissions: submissions
      });
    }
  }

  advanceColorMatchRound() {
    if (!this.state) return;
    const maxRounds = this.state.settings.colormatchRounds || 5;
    const currentRound = this.state.colormatchCurrentRound || 0;

    if (currentRound >= maxRounds) {
      this.broadcastState({
        ...this.state,
        status: 'colormatch_gameover'
      });
    } else {
      this.startColorMatchGame();
    }
  }

  // CIE76 Delta E Perceptual Color Math
  private calculateDeltaE(hsl1: [number, number, number], hsl2: [number, number, number]): number {
    const rgb1 = this.hslToRgb(...hsl1);
    const rgb2 = this.hslToRgb(...hsl2);
    const xyz1 = this.rgbToXyz(...rgb1);
    const xyz2 = this.rgbToXyz(...rgb2);
    const lab1 = this.xyzToLab(...xyz1);
    const lab2 = this.xyzToLab(...xyz2);

    return Math.sqrt(
      Math.pow(lab1[0] - lab2[0], 2) +
      Math.pow(lab1[1] - lab2[1], 2) +
      Math.pow(lab1[2] - lab2[2], 2)
    );
  }

  private hslToRgb(h: number, s: number, l: number): [number, number, number] {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
  }

  private rgbToXyz(r: number, g: number, b: number): [number, number, number] {
    let rNorm = r / 255;
    let gNorm = g / 255;
    let bNorm = b / 255;

    rNorm = rNorm > 0.04045 ? Math.pow((rNorm + 0.055) / 1.055, 2.4) : rNorm / 12.92;
    gNorm = gNorm > 0.04045 ? Math.pow((gNorm + 0.055) / 1.055, 2.4) : gNorm / 12.92;
    bNorm = bNorm > 0.04045 ? Math.pow((bNorm + 0.055) / 1.055, 2.4) : bNorm / 12.92;

    rNorm *= 100;
    gNorm *= 100;
    bNorm *= 100;

    const x = rNorm * 0.4124 + gNorm * 0.3576 + bNorm * 0.1805;
    const y = rNorm * 0.2126 + gNorm * 0.7152 + bNorm * 0.0722;
    const z = rNorm * 0.0193 + gNorm * 0.1192 + bNorm * 0.9505;

    return [x, y, z];
  }

  private xyzToLab(x: number, y: number, z: number): [number, number, number] {
    const xRef = 95.047;
    const yRef = 100.000;
    const zRef = 108.883;

    let xN = x / xRef;
    let yN = y / yRef;
    let zN = z / zRef;

    const f = (val: number) => val > 0.008856 ? Math.pow(val, 1/3) : (7.787 * val) + (16/116);

    const l = (116 * f(yN)) - 16;
    const a = 500 * (f(xN) - f(yN));
    const bVal = 200 * (f(yN) - f(zN));

    return [l, a, bVal];
  }

  private getRandomColorMatchColor(difficulty: string, category: string): { h: number; s: number; l: number; name?: string } {
    const FAMOUS_COLORS = [
      { name: 'Verde Militar', h: 90, s: 30, l: 30 },
      { name: 'Azul Tiffany', h: 180, s: 56, l: 60 },
      { name: 'Azul Royal', h: 225, s: 73, l: 45 },
      { name: 'Vermelho Ferrari', h: 359, s: 100, l: 48 },
      { name: 'Verde Limão', h: 120, s: 100, l: 50 },
      { name: 'Rosa Chiclete', h: 330, s: 100, l: 70 },
      { name: 'Mostarda', h: 45, s: 100, l: 45 },
      { name: 'Bordô', h: 340, s: 60, l: 25 },
      { name: 'Salmão', h: 14, s: 100, l: 70 },
      { name: 'Turquesa', h: 174, s: 72, l: 56 }
    ];

    if (category === 'Cores Famosas') {
      const idx = Math.floor(Math.random() * FAMOUS_COLORS.length);
      return FAMOUS_COLORS[idx];
    }

    // Generate random based on difficulty
    const h = Math.floor(Math.random() * 360);
    let s = 50;
    let l = 50;

    if (difficulty === 'easy') {
      s = Math.floor(Math.random() * 30) + 70; // 70 to 100 (vibrant)
      l = Math.floor(Math.random() * 20) + 40; // 40 to 60 (centered lightness)
    } else if (difficulty === 'medium') {
      s = Math.floor(Math.random() * 50) + 40; // 40 to 90
      l = Math.floor(Math.random() * 40) + 30; // 30 to 70
    } else {
      s = Math.floor(Math.random() * 40) + 10; // 10 to 50 (very muted/greyish)
      l = Math.floor(Math.random() * 60) + 20; // 20 to 80 (very light/very dark)
    }

    return { h, s, l };
  }

  // CAMALEÃO GAME METHODS
  startCamaleaoGame() {
    if (!this.state) return;
    const players = this.state.players.map(p => ({ ...p, score: 0 }));
    
    // Choose chameleon randomly
    const chameleon = players[Math.floor(Math.random() * players.length)];
    const category = this.state.settings.category || 'Aleatório';
    const challenge = getRandomCamaleaoChallenge(category, []);

    this.broadcastState({
      ...this.state,
      status: 'camaleao_writing',
      players,
      camaleaoCurrentRound: 1,
      camaleaoChameleonId: chameleon.id,
      camaleaoContext: challenge,
      camaleaoAnswers: {},
      camaleaoVotes: {},
      camaleaoUsedChallenges: [challenge.original]
    });
  }

  submitCamaleaoAnswer(playerId: string, answer: string) {
    if (!this.state) return;
    const answers = { ...this.state.camaleaoAnswers, [playerId]: answer };
    const allAnswered = this.state.players.every(p => !!answers[p.id]);

    this.broadcastState({
      ...this.state,
      camaleaoAnswers: answers,
      status: allAnswered ? 'camaleao_reveal_context' : this.state.status
    });
  }

  advanceCamaleaoToAnswers() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'camaleao_show_answers'
    });
  }

  startCamaleaoVoting() {
    if (!this.state) return;
    this.broadcastState({
      ...this.state,
      status: 'camaleao_voting'
    });
  }

  submitCamaleaoVote(voterId: string, votedId: string) {
    if (!this.state) return;
    const votes = { ...this.state.camaleaoVotes, [voterId]: votedId };
    const allVoted = this.state.players.every(p => !!votes[p.id]);

    if (allVoted) {
      // Calculate votes received
      const voteCounts: Record<string, number> = {};
      this.state.players.forEach(p => { voteCounts[p.id] = 0; });
      Object.values(votes).forEach(voted => {
        if (voteCounts[voted] !== undefined) {
          voteCounts[voted]++;
        }
      });

      const chameleonId = this.state.camaleaoChameleonId || '';
      
      // Determine if chameleon is discovered
      let maxVotes = 0;
      this.state.players.forEach(p => {
        if (voteCounts[p.id] > maxVotes) {
          maxVotes = voteCounts[p.id];
        }
      });

      const chameleonVotes = voteCounts[chameleonId] || 0;
      const isChameleonDiscovered = chameleonVotes === maxVotes && maxVotes > 0;

      // Calculate round score and update total score
      const updatedPlayers = this.state.players.map(p => {
        let scoreThisRound = 0;
        if (isChameleonDiscovered) {
          // Innocent players who voted correctly get +1, Chameleon gets 0
          if (p.id !== chameleonId && votes[p.id] === chameleonId) {
            scoreThisRound = 1;
          }
        } else {
          // Chameleon gets +2, innocents get 0
          if (p.id === chameleonId) {
            scoreThisRound = 2;
          }
        }

        return {
          ...p,
          score: (p.score || 0) + scoreThisRound,
          votesReceived: voteCounts[p.id]
        };
      });

      const leaderboard = updatedPlayers.map(p => {
        const scoreThisRound = isChameleonDiscovered
          ? (p.id !== chameleonId && votes[p.id] === chameleonId ? 1 : 0)
          : (p.id === chameleonId ? 2 : 0);
        return {
          playerId: p.id,
          name: p.name,
          avatar: p.avatar,
          score: p.score || 0,
          scoreThisRound
        };
      }).sort((a, b) => b.score - a.score);

      this.broadcastState({
        ...this.state,
        players: updatedPlayers,
        camaleaoVotes: votes,
        camaleaoRoundLeaderboard: leaderboard,
        status: 'camaleao_results'
      });
    } else {
      this.broadcastState({
        ...this.state,
        camaleaoVotes: votes
      });
    }
  }

  advanceCamaleaoRound() {
    if (!this.state) return;
    const currentRound = this.state.camaleaoCurrentRound || 1;
    const totalRounds = this.state.settings.camaleaoRounds || 5;

    if (currentRound >= totalRounds) {
      this.broadcastState({
        ...this.state,
        status: 'camaleao_gameover'
      });
    } else {
      const players = this.state.players;
      const chameleon = players[Math.floor(Math.random() * players.length)];
      const category = this.state.settings.category || 'Aleatório';
      const used = this.state.camaleaoUsedChallenges || [];
      const challenge = getRandomCamaleaoChallenge(category, used);

      this.broadcastState({
        ...this.state,
        status: 'camaleao_writing',
        camaleaoCurrentRound: currentRound + 1,
        camaleaoChameleonId: chameleon.id,
        camaleaoContext: challenge,
        camaleaoAnswers: {},
        camaleaoVotes: {},
        camaleaoUsedChallenges: [...used, challenge.original]
      });
    }
  }
}

export const syncService = new SyncService();
