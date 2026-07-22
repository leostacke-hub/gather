import React, { useState, useEffect, useRef } from 'react';
import { syncService } from './core/services/syncService';
import type { GameState, GameSettings } from './core/services/syncService';
import { GAMES_REGISTRY } from './games';
import { getRandomWord } from './games/impostor/wordlist';
import { getRandomChallenge, CATEGORIES_LIST as EUDUVIDO_CATEGORIES } from './games/euduvido/challenges';
import { CATEGORIES_LIST as QUEMSOUEU_CATEGORIES } from './games/quemsoueu/words';
import { CATEGORIES_LIST as EMOJIQUIZ_CATEGORIES } from './games/emojiquiz/challenges';
import { CATEGORIES_LIST as QUIZROYALE_CATEGORIES } from './games/quizroyale/questions';
import { CAMALEAO_CATEGORIES } from './games/camaleao/database';
import { AdminPanel } from './games/admin';
import { PlayerAvatar } from './components/PlayerAvatar';
import { 
  Users, Settings, Play, Plus, ArrowLeft, LogIn, LogOut, Sparkles, ShieldAlert, Info, X as CloseIcon,
  Search, Globe, Lock, Clock
} from 'lucide-react';

const AVATARS = [
  '/avatars/1.png',
  '/avatars/2.png',
  '/avatars/3.png',
  '/avatars/4.png',
  '/avatars/5.png',
  '/avatars/6.png',
  '/avatars/7.png',
  '/avatars/8.png',
  '/avatars/9.png',
  '/avatars/10.png',
  '/avatars/11.png',
  '/avatars/12.png',
  '/avatars/13.png',
  '/avatars/14.png',
  '/avatars/15.png'
];
const ALL_AVATARS = [
  ...AVATARS,
  '🐱', '🦁', '🦊', '🐻', '🐼', '🐨', '🐯', '🐸', '🦄', '🚀', '👑', '🌈', '💎', '🎮', '🍕'
];
const BANNERS = {
  neon: 'linear-gradient(135deg, #ff007f 0%, #7f00ff 100%)',
  halloween: 'linear-gradient(135deg, #ff9f1c 0%, #ff5400 100%)',
  galaxy: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
  gold: 'linear-gradient(135deg, #ffe259 0%, #ffa751 100%)',
  purple: 'linear-gradient(135deg, #6441a5 0%, #2a0845 100%)',
  retro: 'linear-gradient(135deg, #f12711 0%, #f5af19 100%)'
};
const IMPOSTOR_CATEGORIES = [
  'Aleatório', 'Objetos', 'Lugares', 'Celebridades', 'Esportes', 
  'Times Brasileiros', 'Times Internacionais', 'Jogadores Brasileiros', 'Jogadores Internacionais',
  'Animais', 'Comidas', 'História', 'Anos', 'Filmes', 'Séries', 'Tecnologia', 'Profissões', 'Países'
];

function getRelativeTimeString(createdAt?: number): string {
  if (!createdAt) return 'Agora';
  const diffMs = Date.now() - createdAt;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);

  if (diffSec < 60) return 'Agora';
  if (diffMin < 60) return `${diffMin} min`;
  return `${diffHr} h`;
}

interface UserProfile {
  id: string;
  nickname: string;
  tag: string;
  avatar: string;
  banner: 'neon' | 'halloween' | 'galaxy' | 'gold' | 'purple' | 'retro';
  bio: string;
  level: number;
  xp: number;
  status: 'online' | 'offline' | 'playing';
  created_at: number;
  last_online: number;
  title: string;
}

function App() {
  const [screen, setScreen] = useState<'home' | 'login' | 'signup' | 'create_config' | 'join' | 'lobby' | 'game'>('home');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [playerId] = useState<string>(() => syncService.getLocalPlayerId());
  const [isAdmin, setIsAdmin] = useState(() => window.location.pathname === '/admin');

  // Gather 2.0 User Profile States
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('gather_current_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    const randomTag = Math.floor(Math.random() * 9000 + 1000).toString();
    const nickname = sessionStorage.getItem('gather_player_nickname') || `Jogador ${Math.floor(Math.random() * 900) + 100}`;
    const avatar = sessionStorage.getItem('gather_player_avatar') || '/avatars/1.png';
    const profile: UserProfile = {
      id: syncService.getLocalPlayerId(),
      nickname,
      tag: randomTag,
      avatar,
      banner: 'purple',
      bio: 'Iniciando minha jornada no Gather!',
      level: 1,
      xp: 0,
      status: 'online',
      created_at: Date.now(),
      last_online: Date.now(),
      title: 'Novato'
    };
    localStorage.setItem('gather_current_user', JSON.stringify(profile));
    return profile;
  });
  
  const [xpNotification, setXpNotification] = useState<{ amount: number; reason: string; leveledUp: boolean; level: number } | null>(null);
  const [showProfileEditModal, setShowProfileEditModal] = useState(false);

  const [editNickname, setEditNickname] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editBanner, setEditBanner] = useState<'neon' | 'halloween' | 'galaxy' | 'gold' | 'purple' | 'retro'>('purple');

  useEffect(() => {
    if (showProfileEditModal) {
      setEditNickname(currentUser.nickname);
      setEditBio(currentUser.bio);
      setEditAvatar(currentUser.avatar);
      setEditTitle(currentUser.title);
      setEditBanner(currentUser.banner);
    }
  }, [showProfileEditModal, currentUser]);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdmin(window.location.pathname === '/admin');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // User input states
  const [guestName, setGuestName] = useState(() => {
    return sessionStorage.getItem('gather_player_nickname') || `Jogador ${Math.floor(Math.random() * 900) + 100}`;
  });
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(() => {
    return sessionStorage.getItem('gather_player_avatar') || AVATARS[Math.floor(Math.random() * AVATARS.length)];
  });

  // Keep guestName and selectedAvatar sync'd with currentUser profile
  useEffect(() => {
    setGuestName(currentUser.nickname);
    setSelectedAvatar(currentUser.avatar);
  }, [currentUser.nickname, currentUser.avatar]);

  const awardXP = (amount: number, reason: string) => {
    setCurrentUser(prev => {
      const updated = { ...prev };
      updated.xp += amount;
      
      let xpNeeded = updated.level * 1000;
      let leveledUp = false;
      
      while (updated.xp >= xpNeeded) {
        updated.xp -= xpNeeded;
        updated.level += 1;
        leveledUp = true;
        xpNeeded = updated.level * 1000;
      }
      
      localStorage.setItem('gather_current_user', JSON.stringify(updated));
      
      setXpNotification({
        amount,
        reason,
        leveledUp,
        level: updated.level
      });
      
      return updated;
    });
  };

  const handleSaveProfile = () => {
    if (!editNickname.trim()) {
      alert('O apelido não pode ficar em branco!');
      return;
    }
    const updated = {
      ...currentUser,
      nickname: editNickname,
      bio: editBio,
      avatar: editAvatar,
      title: editTitle,
      banner: editBanner
    };
    localStorage.setItem('gather_current_user', JSON.stringify(updated));
    setCurrentUser(updated);
    localStorage.setItem('gather_user_name', editNickname);
    setShowProfileEditModal(false);
  };

  useEffect(() => {
    if (xpNotification) {
      const timer = setTimeout(() => {
        setXpNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [xpNotification]);
  
  // Room Creation Config states
  const [roomNameConfig, setRoomNameConfig] = useState('');
  const [roomPasswordConfig, setRoomPasswordConfig] = useState('');
  const [maxPlayersConfig, setMaxPlayersConfig] = useState(20); // 20 by default
  const [passwordToEnter, setPasswordToEnter] = useState('');
  const [activeRooms, setActiveRooms] = useState<GameState[]>([]);
  const [hostLeftPopup, setHostLeftPopup] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [flippedGameIds, setFlippedGameIds] = useState<string[]>([]);
  const [playModeSelection, setPlayModeSelection] = useState<'online' | 'hotseat' | null>(null);
  const [hotseatConfigStep, setHotseatConfigStep] = useState<'players' | 'config'>('players');
  const [hotseatPlayers, setHotseatPlayers] = useState<string[]>(['', '', '']);
  const [maxLives, setMaxLives] = useState(5);
  const [roundsConfig, setRoundsConfig] = useState<5 | 10 | 15 | 'unlimited'>(10);
  const [activeHomeTab, setActiveHomeTab] = useState<'games' | 'rooms' | 'friends'>('games');
  const [emojiquizMode, setEmojiquizMode] = useState<'typing' | 'spoken'>('typing');
  const [emojiquizTypingSubMode, setEmojiquizTypingSubMode] = useState<'time_trial' | 'speedrun'>('time_trial');
  const [emojiquizTimeLimit, setEmojiquizTimeLimit] = useState<number>(60); // default 60s
  const [quizroyaleDifficulty, setQuizroyaleDifficulty] = useState<'easy' | 'medium' | 'hard' | 'random'>('random');
  const [quizroyaleQuestionsCount, setQuizroyaleQuestionsCount] = useState<10 | 20 | 30>(10);
  const [quizroyaleTimeLimit, setQuizroyaleTimeLimit] = useState<10 | 20 | 30>(10);
  const [hotseatImpostorTimeLimit, setHotseatImpostorTimeLimit] = useState<120 | 240 | 360>(240);
  const [colormatchRounds, setColormatchRounds] = useState<number>(5);
  const [colormatchTimeLimit, setColormatchTimeLimit] = useState<number>(30);
  const [colormatchDifficulty, setColormatchDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [camaleaoRounds, setCamaleaoRounds] = useState<number>(5);
  const [camaleaoTimeLimit, setCamaleaoTimeLimit] = useState<number>(30);
  const [camaleaoDiscussionTime, setCamaleaoDiscussionTime] = useState<number>(120);

  // Search and Filter states for the Rooms Tab
  const [roomSearchQuery, setRoomSearchQuery] = useState('');
  const [roomFilterGame, setRoomFilterGame] = useState('all');
  const [roomFilterVisibility, setRoomFilterVisibility] = useState('all');
  const [roomFilterStatus, setRoomFilterStatus] = useState('all');
  
  // Lobby profile editing states
  const [lobbyNameInput, setLobbyNameInput] = useState('');
  const [lobbyAvatarInput, setLobbyAvatarInput] = useState('/avatars/1.png');
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  
  // Auth Form State (Simulated)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signupForm, setSignupForm] = useState({ name: '', surname: '', email: '', password: '' });
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Settings local state (synchronized immediately to other devices by host)
  const [minImp, setMinImp] = useState(1);
  const [maxImp, setMaxImp] = useState(1);
  const [category, setCategory] = useState('Aleatório');
  const [hasHint, setHasHint] = useState(true);
  const [hintDifficulty, setHintDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');


  // Load rooms periodically when on rooms tab or join screen
  useEffect(() => {
    refreshActiveRooms();
    const interval = setInterval(() => {
      refreshActiveRooms();
    }, 3000);
    return () => clearInterval(interval);
  }, [activeHomeTab, screen]);

  // Save global nickname and avatar defaults to sessionStorage
  useEffect(() => {
    if (!sessionStorage.getItem('gather_player_nickname')) {
      sessionStorage.setItem('gather_player_nickname', guestName);
    }
    if (!sessionStorage.getItem('gather_player_avatar')) {
      sessionStorage.setItem('gather_player_avatar', selectedAvatar);
    }
  }, [guestName, selectedAvatar]);

  const lastRoomStatusRef = useRef<string | null>(null);

  // Listen to game room updates if we are in a room
  useEffect(() => {
    if (gameState?.roomCode) {
      const unsubscribe = syncService.subscribe(gameState.roomCode, (state) => {
        const prevStatus = lastRoomStatusRef.current;
        lastRoomStatusRef.current = state.status;

        const isGameOver = state.status.endsWith('_gameover') || state.status === 'game_over';
        const wasGameOver = prevStatus ? (prevStatus.endsWith('_gameover') || prevStatus === 'game_over') : false;

        if (isGameOver && !wasGameOver) {
          awardXP(20, 'Partida terminada');

          let isWinner = false;
          const me = state.players.find(p => p.id === playerId);

          if (state.activeGameId === 'impostor') {
            const isMeImpostor = me?.role === 'impostor';
            const impostorWon = state.winner === 'impostor';
            if (isMeImpostor && impostorWon) isWinner = true;
            if (!isMeImpostor && !impostorWon && state.winner === 'innocent') isWinner = true;
          } else if (state.activeGameId === 'camaleao') {
            const isMeChameleon = me?.id === state.camaleaoChameleonId;
            const chameleonWon = state.winner === 'impostor';
            if (isMeChameleon && chameleonWon) isWinner = true;
            if (!isMeChameleon && !chameleonWon && state.winner === 'innocent') isWinner = true;
          } else {
            const sortedPlayers = [...state.players].sort((a, b) => (b.score || 0) - (a.score || 0));
            if (sortedPlayers[0]?.id === playerId) {
              isWinner = true;
            }
          }

          if (isWinner) {
            const lastWinDate = localStorage.getItem('gather_last_win_date');
            const todayStr = new Date().toDateString();
            if (lastWinDate !== todayStr) {
              localStorage.setItem('gather_last_win_date', todayStr);
              awardXP(40 + 30, 'Primeira Vitória do Dia! 🏆');
            } else {
              awardXP(40, 'Vitória na Partida! 🏆');
            }
          }
        }

        if (state.status === 'deleted') {
          setGameState(null);
          setScreen('home');
          setHostLeftPopup(true);
          return;
        }

        if (state.isHotseat && state.status === 'lobby') {
          setScreen('home');
          setPlayModeSelection('hotseat');
          setHotseatConfigStep('config');
          setGameState(state);
          return;
        }

        setGameState(state);
        
        // Sync local settings UI with host changes
        if (state.settings) {
          setMinImp(state.settings.minImpostors);
          setMaxImp(state.settings.maxImpostors);
          setCategory(state.settings.category);
          setHasHint(state.settings.hasHint);
          setHintDifficulty(state.settings.hintDifficulty);
          if (state.settings.maxLives) {
            setMaxLives(state.settings.maxLives);
          }
          if (state.settings.roundsConfig) {
            setRoundsConfig(state.settings.roundsConfig);
          }
          if (state.settings.emojiquizMode) {
            setEmojiquizMode(state.settings.emojiquizMode);
          }
          if (state.settings.quizroyaleDifficulty) {
            setQuizroyaleDifficulty(state.settings.quizroyaleDifficulty);
          }
          if (state.settings.quizroyaleQuestionsCount) {
            setQuizroyaleQuestionsCount(state.settings.quizroyaleQuestionsCount);
          }
          if (state.settings.quizroyaleTimeLimit) {
            setQuizroyaleTimeLimit(state.settings.quizroyaleTimeLimit);
          }
          if (state.settings.hotseatImpostorTimeLimit) {
            setHotseatImpostorTimeLimit(state.settings.hotseatImpostorTimeLimit);
          }
          if (state.settings.colormatchRounds) {
            setColormatchRounds(state.settings.colormatchRounds);
          }
          if (state.settings.colormatchTimeLimit) {
            setColormatchTimeLimit(state.settings.colormatchTimeLimit);
          }
          if (state.settings.colormatchDifficulty) {
            setColormatchDifficulty(state.settings.colormatchDifficulty);
          }
          if (state.settings.camaleaoRounds) {
            setCamaleaoRounds(state.settings.camaleaoRounds);
          }
          if (state.settings.camaleaoTimeLimit) {
            setCamaleaoTimeLimit(state.settings.camaleaoTimeLimit);
          }
          if (state.settings.camaleaoDiscussionTime) {
            setCamaleaoDiscussionTime(state.settings.camaleaoDiscussionTime);
          }
        }

        // Auto transition screens
        if (state.status === 'lobby') {
          setScreen('lobby');
        } else {
          setScreen('game');
        }
      });
      return () => unsubscribe();
    }
  }, [gameState?.roomCode]);

  // Periodic heartbeat for host to update room timestamp in localStorage
  useEffect(() => {
    if (gameState?.roomCode && gameState.players.some(p => p.id === playerId && p.isHost)) {
      const interval = setInterval(() => {
        const key = `gather_room_storage_${gameState.roomCode.toUpperCase()}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            parsed.lastUpdatedAt = Date.now();
            localStorage.setItem(key, JSON.stringify(parsed));
          } catch (e) {
            // ignore
          }
        }
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [gameState?.roomCode, playerId]);

  // Periodic room list auto-refresh
  useEffect(() => {
    refreshActiveRooms();
    const interval = setInterval(() => {
      refreshActiveRooms();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Clean room when host leaves/closes window
  useEffect(() => {
    const handleUnload = () => {
      syncService.leaveRoom();
    };

    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);

  // Fetch rooms from localStorage for local testing
  const refreshActiveRooms = () => {
    const rooms: GameState[] = [];
    const now = Date.now();
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('gather_room_storage_')) {
        try {
          const state = JSON.parse(localStorage.getItem(key) || '');
          if (state && state.roomCode) {
            // Delete room if not hotseat and either:
            // 1. Has no players
            // 2. Has no player marked as host
            // 3. Has been idle/no heartbeat for more than 10 seconds (lastUpdatedAt is older than 10s)
            const isHotseat = state.roomCode === 'HOTSEAT';
            const hasHost = state.players && state.players.some((p: any) => p.isHost);
            const isIdle = !state.lastUpdatedAt || (now - state.lastUpdatedAt > 10000);

            if (!isHotseat && (!hasHost || isIdle || state.players.length === 0)) {
              keysToRemove.push(key);
            } else {
              rooms.push(state);
            }
          }
        } catch (e) {
          // ignore
        }
      }
    }

    // Perform removal of dead rooms
    keysToRemove.forEach(k => localStorage.removeItem(k));
    setActiveRooms(rooms);
  };

  const handleUpdateName = (val: string) => {
    setGuestName(val);
    sessionStorage.setItem('gather_player_nickname', val);
  };
  const handleUpdateAvatar = (val: string) => {
    setSelectedAvatar(val);
    sessionStorage.setItem('gather_player_avatar', val);
  };

  // CREATE ROOM Action (Go to config screen first)
  const handleCreateRoom = () => {
    if (!isLoggedIn) {
      setScreen('login');
      return;
    }
    const name = localStorage.getItem('gather_user_name') || 'Host';
    setRoomNameConfig(`Sala de ${name}`);
    setRoomPasswordConfig('');
    setMaxPlayersConfig(20);
    setScreen('create_config');
  };

  const handleConfirmCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const name = localStorage.getItem('gather_user_name') || 'Host';
    const limit = maxPlayersConfig === 31 ? 999 : maxPlayersConfig;

    const state = syncService.createRoom(
      name, 
      selectedAvatar, 
      roomNameConfig, 
      roomPasswordConfig, 
      limit,
      selectedGameId || 'impostor'
    );
    setGameState(state);
    setLobbyNameInput(name);
    setLobbyAvatarInput(selectedAvatar);
    awardXP(5, 'Criou uma sala');
    setScreen('lobby');
  };

  // JOIN ROOM Action
  const handleJoinRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !roomCodeInput) return;

    const res = syncService.joinRoom(roomCodeInput, guestName, selectedAvatar, passwordToEnter);
    if (res.success) {
      setLobbyNameInput(guestName);
      setLobbyAvatarInput(selectedAvatar);
      awardXP(5, 'Entrou em uma sala');
      setGameState({
        roomCode: roomCodeInput.toUpperCase(),
        roomName: '',
        status: 'lobby',
        players: [],
        settings: { minImpostors: 1, maxImpostors: 1, category: 'Aleatório', hasHint: true, hintDifficulty: 'easy' },
        activeGameId: '',
        currentImpostorsCount: 0
      });
      setScreen('lobby');
    } else {
      if (res.error === 'room_not_found') {
        alert('Sala não encontrada.');
      } else if (res.error === 'game_in_progress') {
        alert('Partida em andamento nesta sala.');
      } else if (res.error === 'room_full') {
        alert('A sala está cheia!');
      } else if (res.error === 'password_required') {
        alert('Esta sala é privada. Por favor, insira a senha.');
      } else if (res.error === 'incorrect_password') {
        alert('Senha incorreta!');
      }
    }
  };

  // Host update configs
  const handleSettingsChange = (updates: Partial<GameSettings>) => {
    syncService.updateSettings(updates);
  };

  // Toggle ready status for players
  const handleToggleReady = () => {
    const localPlayer = gameState?.players.find(p => p.id === playerId);
    if (!localPlayer) return;
    const nextStatus = localPlayer.status === 'ready' ? 'connected' : 'ready';
    syncService.updatePlayerStatus(nextStatus);
  };

  // Iniciar Partida
  const handleStartGame = () => {
    if (!gameState) return;
    const { players: currentPlayers, settings: currentSettings, activeGameId } = gameState;

    if (currentPlayers.length < 3) {
      alert('É necessário ter no mínimo 3 jogadores para iniciar o jogo!');
      return;
    }

    if (gameState.isHotseat) {
      syncService.startHotseatGame();
      return;
    }

    if (activeGameId === 'euduvido') {
      const firstChallenge = getRandomChallenge(currentSettings.category);
      const startLives = currentSettings.maxLives || 5;
      syncService.startEuDuvidoRound(firstChallenge, startLives);
    } else if (activeGameId === 'quemsoueu') {
      const roundCount = currentSettings.roundsConfig || 10;
      syncService.startQuemSouEuGame(currentSettings.category, roundCount);
    } else if (activeGameId === 'emojiquiz') {
      const roundCount = currentSettings.roundsConfig || 10;
      const gameMode = currentSettings.emojiquizMode || 'typing';
      syncService.startEmojiQuizGame(currentSettings.category, roundCount, gameMode);
    } else if (activeGameId === 'quizroyale') {
      syncService.startQuizRoyaleGame(
        currentSettings.category,
        quizroyaleDifficulty,
        quizroyaleQuestionsCount,
        quizroyaleTimeLimit
      );
    } else if (activeGameId === 'colormatch') {
      syncService.startColorMatchGame();
    } else if (activeGameId === 'camaleao') {
      syncService.startCamaleaoGame();
    } else {
      // Impostor
      const possibleCount = Math.floor(Math.random() * (currentSettings.maxImpostors - currentSettings.minImpostors + 1)) + currentSettings.minImpostors;
      const finalImpostorsCount = Math.min(possibleCount, currentPlayers.length - 1);
      const wordEntry = getRandomWord(currentSettings.category);

      const shuffled = [...currentPlayers].sort(() => Math.random() - 0.5);
      const impostorIds = shuffled.slice(0, finalImpostorsCount).map(p => p.id);

      const playersSetup = currentPlayers.map(p => {
        const isImp = impostorIds.includes(p.id);
        return {
          id: p.id,
          role: (isImp ? 'impostor' : 'innocent') as 'impostor' | 'innocent',
          word: isImp ? undefined : wordEntry.word,
          hint: isImp && currentSettings.hasHint ? wordEntry.hints[currentSettings.hintDifficulty] : undefined
        };
      });

      syncService.startGame(playersSetup, 'impostor', finalImpostorsCount);
    }
  };

  const handleRestartGame = () => {
    if (!gameState) return;
    const { players: currentPlayers, settings: currentSettings, activeGameId } = gameState;

    if (currentPlayers.length < 3) {
      alert('É necessário ter no mínimo 3 jogadores para iniciar o jogo!');
      return;
    }

    if (gameState.isHotseat) {
      syncService.startHotseatGame();
      return;
    }

    if (activeGameId === 'euduvido') {
      const firstChallenge = getRandomChallenge(currentSettings.category);
      const startLives = currentSettings.maxLives || 5;
      syncService.startEuDuvidoRound(firstChallenge, startLives);
    } else if (activeGameId === 'quemsoueu') {
      const roundCount = currentSettings.roundsConfig || 10;
      syncService.startQuemSouEuGame(currentSettings.category, roundCount);
    } else if (activeGameId === 'emojiquiz') {
      const roundCount = currentSettings.roundsConfig || 10;
      const gameMode = currentSettings.emojiquizMode || 'typing';
      syncService.startEmojiQuizGame(currentSettings.category, roundCount, gameMode);
    } else if (activeGameId === 'quizroyale') {
      syncService.startQuizRoyaleGame(
        currentSettings.category,
        quizroyaleDifficulty,
        quizroyaleQuestionsCount,
        quizroyaleTimeLimit
      );
    } else if (activeGameId === 'colormatch') {
      syncService.startColorMatchGame();
    } else if (activeGameId === 'camaleao') {
      syncService.startCamaleaoGame();
    } else {
      // Impostor
      const possibleCount = Math.floor(Math.random() * (currentSettings.maxImpostors - currentSettings.minImpostors + 1)) + currentSettings.minImpostors;
      const finalImpostorsCount = Math.min(possibleCount, currentPlayers.length - 1);
      const wordEntry = getRandomWord(currentSettings.category);

      const shuffled = [...currentPlayers].sort(() => Math.random() - 0.5);
      const impostorIds = shuffled.slice(0, finalImpostorsCount).map(p => p.id);

      const playersSetup = currentPlayers.map(p => {
        const isImp = impostorIds.includes(p.id);
        return {
          id: p.id,
          role: (isImp ? 'impostor' : 'innocent') as 'impostor' | 'innocent',
          word: isImp ? undefined : wordEntry.word,
          hint: isImp && currentSettings.hasHint ? wordEntry.hints[currentSettings.hintDifficulty] : undefined
        };
      });

      syncService.startGame(playersSetup, 'impostor', finalImpostorsCount);
    }
  };

  // Auth Handling
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      const name = email.split('@')[0];
      const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
      localStorage.setItem('gather_user_name', capitalized);
      setIsLoggedIn(true);
      setScreen('home');
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (signupForm.name && signupForm.email && signupForm.password) {
      localStorage.setItem('gather_user_name', signupForm.name);
      setIsLoggedIn(true);
      setScreen('home');
    }
  };

  const handleLeaveRoom = () => {
    syncService.leaveRoom();
    setGameState(null);
    setScreen('home');
    refreshActiveRooms();
  };

  const handleLogout = () => {
    localStorage.removeItem('gather_user_name');
    setIsLoggedIn(false);
    setScreen('home');
  };

  return (
    <div style={styles.appShell}>
      {/* Top Header Bar */}
      <header style={styles.headerBar}>
        <div style={styles.logoGroup} onClick={() => {
          if (screen === 'lobby' || screen === 'game') {
            handleLeaveRoom();
          } else {
            setScreen('home');
          }
        }}>
          <Sparkles size={24} color="var(--primary)" />
          <span style={styles.logoText}>Gather</span>
        </div>
        {screen === 'lobby' || screen === 'game' ? (
          <div style={{ display: 'flex', gap: '8px' }}>
            {screen === 'game' && gameState && gameState.players.find(p => p.id === playerId)?.isHost && (
              <>
                <button 
                  onClick={() => syncService.togglePauseGame()} 
                  style={{ 
                    ...styles.authBadge, 
                    background: gameState.isPaused ? 'rgba(0, 245, 212, 0.15)' : 'rgba(255, 190, 11, 0.15)', 
                    borderColor: gameState.isPaused ? 'rgba(0, 245, 212, 0.3)' : 'rgba(255, 190, 11, 0.3)', 
                    color: gameState.isPaused ? '#00f5d4' : '#ffbe0b' 
                  }}
                >
                  {gameState.isPaused ? '▶️ Despausar' : '⏸️ Pausar'}
                </button>
                <button onClick={handleRestartGame} style={{ ...styles.authBadge, background: 'rgba(255, 51, 85, 0.15)', borderColor: 'rgba(255, 51, 85, 0.3)', color: '#ff3333' }}>
                  Reiniciar
                </button>
              </>
            )}
            <button onClick={handleLeaveRoom} style={styles.authBadge}>
              <LogOut size={16} /> {gameState?.isHotseat ? 'Sair do Jogo' : 'Sair da Sala'}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => {
                setIsAdmin(true);
                window.history.pushState({}, '', '/admin');
              }} 
              style={{ ...styles.authBadge, background: 'rgba(157, 78, 221, 0.15)', borderColor: 'rgba(157, 78, 221, 0.3)', color: '#9d4edd' }}
            >
              ⚙️ Painel Admin
            </button>
            {isLoggedIn ? (
              <button onClick={handleLogout} style={styles.authBadge}>
                <LogOut size={16} /> Sair
              </button>
            ) : (
              <button onClick={() => setScreen('login')} style={styles.authBadge}>
                <LogIn size={16} /> Entrar
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main Container */}
      <main style={styles.mainContent}>
        {/* 1. HOME SCREEN (GAME SELECTION GRID) */}
        {screen === 'home' && selectedGameId === null && (
          <div style={styles.screenContainer}>
            {/* Gather 2.0 Premium Profile Card */}
            <div 
              style={{
                width: '100%',
                background: 'rgba(30, 20, 60, 0.25)',
                border: '1px solid var(--border-glass)',
                borderRadius: '24px',
                overflow: 'hidden',
                marginBottom: '20px',
                position: 'relative'
              }}
              className="glass-panel"
            >
              {/* Banner Area */}
              <div 
                style={{
                  height: '70px',
                  background: BANNERS[currentUser.banner || 'purple'],
                  width: '100%'
                }}
              ></div>

              {/* Avatar and Info Block */}
              <div style={{ padding: '0 20px 20px 20px', position: 'relative', textAlign: 'left' }}>
                
                {/* Top row: Avatar placeholder and Edit Profile button */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '42px', marginBottom: '8px' }}>
                  {/* Avatar overlapping banner */}
                  <div 
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: '50%',
                      border: '4px solid #140e2d',
                      overflow: 'hidden',
                      position: 'absolute',
                      top: '-37px',
                      left: '20px',
                      background: '#140e2d',
                      zIndex: 2
                    }}
                  >
                    <PlayerAvatar avatar={currentUser.avatar} size="100%" />
                  </div>
                  
                  {/* Empty div to preserve space for absolutely positioned avatar */}
                  <div style={{ width: '74px' }}></div>

                  {/* Edit Profile Button */}
                  <button
                    onClick={() => setShowProfileEditModal(true)}
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid var(--border-glass)',
                      color: 'white',
                      padding: '6px 14px',
                      borderRadius: '50px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)'
                    }}
                    className="btn-secondary"
                  >
                    Editar Perfil
                  </button>
                </div>

                {/* Nickname, Tag, Title */}
                <div style={{ marginTop: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'white' }}>
                      {currentUser.nickname}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                      #{currentUser.tag}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 'bold', background: 'rgba(157, 78, 221, 0.15)', padding: '2px 8px', borderRadius: '4px' }}>
                      🏅 {currentUser.title || 'Novato'}
                    </span>
                  </div>
                </div>

                {/* Bio */}
                {currentUser.bio && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '12px 0', fontStyle: 'italic', lineHeight: '1.4' }}>
                    "{currentUser.bio}"
                  </p>
                )}

                {/* Level and XP progress bar */}
                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', marginBottom: '6px' }}>
                    <span style={{ color: 'white', fontWeight: 'bold' }}>Nível {currentUser.level}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{currentUser.xp} / {currentUser.level * 1000} XP</span>
                  </div>
                  {/* Progress Bar Container */}
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', width: '100%', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        height: '100%', 
                        background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)', 
                        width: `${Math.min(100, (currentUser.xp / (currentUser.level * 1000)) * 100)}%`,
                        transition: 'width 0.4s ease-out'
                      }}
                    ></div>
                  </div>
                </div>

                {/* Account details */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  <span>📅 Criada em {new Date(currentUser.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)' }}></span> Online
                  </span>
                </div>
              </div>
            </div>

            {/* Tab Bar Navigation */}
            <div style={styles.homeTabContainer}>
              {(['games', 'rooms', 'friends'] as const).map(tab => (
                <div 
                  key={tab}
                  onClick={() => setActiveHomeTab(tab)}
                  style={{
                    ...styles.homeTabItem,
                    ...(activeHomeTab === tab ? styles.homeTabItemActive : {})
                  }}
                >
                  {tab === 'games' ? 'JOGOS' : tab === 'rooms' ? 'SALAS' : 'AMIGOS'}
                </div>
              ))}
            </div>

            {/* Conditionally Render Content based on active tab */}
            {activeHomeTab === 'games' && (
              <div style={styles.gamesGrid}>
                {Object.values(GAMES_REGISTRY).map(game => (
                  <div key={game.id} className={`flip-card ${flippedGameIds.includes(game.id) ? 'flipped' : ''}`}>
                    <div className="flip-card-inner">
                      {/* FRONT OF THE CARD */}
                      <div 
                        className="flip-card-front game-card-hover" 
                        onClick={() => setSelectedGameId(game.id)}
                        style={{
                          ...styles.gameCard,
                          backgroundImage: `url(${game.coverImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          position: 'relative',
                          width: '100%',
                          height: '100%'
                        }}
                      >
                        {/* Info Button in top-right */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setFlippedGameIds(prev => [...prev, game.id]);
                          }}
                          style={styles.infoIconBtn}
                        >
                          <Info size={16} />
                        </button>
                      </div>

                      {/* BACK OF THE CARD */}
                      <div 
                        className="flip-card-back" 
                        onClick={() => setSelectedGameId(game.id)}
                        style={{ position: 'absolute', width: '100%', height: '100%' }}
                      >
                        {/* Back Close Icon Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setFlippedGameIds(prev => prev.filter(id => id !== game.id));
                          }}
                          style={styles.infoIconBtn}
                        >
                          <CloseIcon size={16} />
                        </button>

                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', padding: '16px', boxSizing: 'border-box' }}>
                          <div>
                            <h3 style={{ color: 'white', fontSize: '1.25rem', fontWeight: '950', margin: '0 0 10px 0', textTransform: 'uppercase', letterSpacing: '0.02em' }}>{game.name}</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: '1.4', margin: 0 }}>{game.description}</p>
                          </div>

                          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '10px', marginTop: '10px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
                              <span>Jogadores Mínimos</span>
                              <span style={{ color: 'white', fontWeight: 'bold' }}>{game.minPlayers}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
                              <span>Jogadores Máximos</span>
                              <span style={{ color: 'white', fontWeight: 'bold' }}>{game.maxPlayers}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeHomeTab === 'rooms' && (() => {
              // 1. Process Filtering
              const filtered = activeRooms.filter(rm => {
                const query = roomSearchQuery.toLowerCase().trim();
                const hostPlayer = rm.players.find(p => p.isHost);
                const hostName = hostPlayer ? hostPlayer.name : '';
                const matchSearch = !query || 
                  rm.roomName.toLowerCase().includes(query) || 
                  rm.roomCode.toLowerCase().includes(query) || 
                  hostName.toLowerCase().includes(query);

                const matchGame = roomFilterGame === 'all' || rm.activeGameId === roomFilterGame;

                const isPrivate = !!rm.password;
                const playerInRoom = rm.players.some(p => p.id === playerId);
                const isSearchMatchCode = query && rm.roomCode.toLowerCase() === query;
                const canSeePrivate = !isPrivate || playerInRoom || isSearchMatchCode;
                
                const matchVisibility = roomFilterVisibility === 'all' ||
                  (roomFilterVisibility === 'public' && !isPrivate) ||
                  (roomFilterVisibility === 'private' && isPrivate);

                let normalizedStatus: 'waiting' | 'starting' | 'playing' | 'ended' = 'playing';
                if (rm.status === 'lobby') {
                  normalizedStatus = 'waiting';
                } else if (rm.status.endsWith('_countdown')) {
                  normalizedStatus = 'starting';
                } else if (rm.status === 'game_over' || rm.status === 'deleted') {
                  normalizedStatus = 'ended';
                }

                if (normalizedStatus === 'ended') return false;

                const matchStatus = roomFilterStatus === 'all' ||
                  (roomFilterStatus === 'waiting' && normalizedStatus === 'waiting') ||
                  (roomFilterStatus === 'playing' && (normalizedStatus === 'starting' || normalizedStatus === 'playing'));

                return matchSearch && matchGame && canSeePrivate && matchVisibility && matchStatus;
              });

              // 2. Process Sorting: 1. waiting, 2. starting, 3. playing. Inside each group: newest first.
              const sorted = [...filtered].sort((a, b) => {
                const getStatusVal = (statusStr: string) => {
                  if (statusStr === 'lobby') return 1;
                  if (statusStr.endsWith('_countdown')) return 2;
                  return 3;
                };

                const valA = getStatusVal(a.status);
                const valB = getStatusVal(b.status);

                if (valA !== valB) {
                  return valA - valB;
                }

                const timeA = a.createdAt || 0;
                const timeB = b.createdAt || 0;
                return timeB - timeA;
              });

              return (
                <div style={{ ...styles.lobbySection, marginTop: '12px', width: '100%', boxSizing: 'border-box' }}>
                  <h3 style={styles.lobbySectionTitle}>Salas de Jogos Disponíveis</h3>

                  {/* Search Bar */}
                  <div style={{ position: 'relative', width: '100%', marginBottom: '12px' }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      type="text"
                      value={roomSearchQuery}
                      onChange={e => setRoomSearchQuery(e.target.value)}
                      placeholder="Pesquisar por nome da sala, host ou código..."
                      className="input-premium"
                      style={{ paddingLeft: '42px', width: '100%', boxSizing: 'border-box' }}
                    />
                    {roomSearchQuery && (
                      <button 
                        onClick={() => setRoomSearchQuery('')}
                        style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Filters Bar */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', marginBottom: '16px' }}>
                    {/* Game Filter */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Jogo</label>
                      <select
                        value={roomFilterGame}
                        onChange={e => setRoomFilterGame(e.target.value)}
                        className="input-premium"
                        style={{ padding: '8px 12px', fontSize: '0.85rem', width: '100%' }}
                      >
                        <option value="all">Todos os Jogos</option>
                        <option value="impostor">O Impostor</option>
                        <option value="euduvido">Eu Duvido</option>
                        <option value="quemsoueu">Quem Sou Eu</option>
                        <option value="emojiquiz">Emoji Quiz</option>
                        <option value="quizroyale">Quiz Royale</option>
                        <option value="stop">Stop Multiplayer</option>
                        <option value="camaleao">Camaleão</option>
                        <option value="colormatch">Color Match</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
                      {/* Visibility Filter */}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Visibilidade</label>
                        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '2px', border: '1px solid var(--border-glass)' }}>
                          {(['all', 'public', 'private'] as const).map(vis => (
                            <button
                              key={vis}
                              onClick={() => setRoomFilterVisibility(vis)}
                              style={{
                                flex: 1,
                                background: roomFilterVisibility === vis ? 'var(--primary)' : 'transparent',
                                border: 'none',
                                color: roomFilterVisibility === vis ? 'white' : 'var(--text-secondary)',
                                padding: '6px 0',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                transition: 'var(--transition-smooth)'
                              }}
                            >
                              {vis === 'all' ? 'Todas' : vis === 'public' ? 'Públicas' : 'Privadas'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Status Filter */}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Status</label>
                        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '2px', border: '1px solid var(--border-glass)' }}>
                          {(['all', 'waiting', 'playing'] as const).map(st => (
                            <button
                              key={st}
                              onClick={() => setRoomFilterStatus(st)}
                              style={{
                                flex: 1,
                                background: roomFilterStatus === st ? 'var(--primary)' : 'transparent',
                                border: 'none',
                                color: roomFilterStatus === st ? 'white' : 'var(--text-secondary)',
                                padding: '6px 0',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                transition: 'var(--transition-smooth)'
                              }}
                            >
                              {st === 'all' ? 'Todas' : st === 'waiting' ? 'Aguardando' : 'Em jogo'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rooms Cards List */}
                  {sorted.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid var(--border-glass)', marginTop: '8px' }}>
                      <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🔍</span>
                      <h4 style={{ color: 'white', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '8px' }}>Nenhuma sala encontrada.</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px', lineHeight: '1.4' }}>
                        Tente alterar os filtros ou crie uma nova sala para começar.
                      </p>
                      <button 
                        onClick={() => setActiveHomeTab('games')}
                        className="btn-primary"
                        style={{ padding: '10px 24px', fontSize: '0.9rem' }}
                      >
                        Criar Sala
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {sorted.map(rm => {
                        const isPrivate = !!rm.password;
                        const maxCountStr = rm.maxPlayers && rm.maxPlayers < 900 ? rm.maxPlayers : '8';
                        const gameInfo = GAMES_REGISTRY[rm.activeGameId];
                        const gameName = gameInfo?.name || 'Jogo';
                        const gameIcon = gameInfo?.icon || '🎮';

                        const hostPlayer = rm.players.find(p => p.isHost);
                        const hostName = hostPlayer ? hostPlayer.name : 'Desconhecido';

                        // Status calculations
                        let statusColor = 'var(--success)';
                        let statusText = 'Aguardando jogadores';
                        let actionLabel = 'ENTRAR';
                        
                        if (rm.status === 'lobby') {
                          statusColor = 'var(--success)';
                          statusText = 'Aguardando jogadores';
                          actionLabel = 'ENTRAR';
                        } else if (rm.status.endsWith('_countdown')) {
                          statusColor = '#ffb703'; // Orange
                          statusText = 'Contagem regressiva';
                          actionLabel = 'ENTRAR';
                        } else {
                          statusColor = 'var(--danger)'; // Red
                          statusText = 'Em andamento';
                          actionLabel = 'ASSISTIR';
                        }

                        // Round count if present
                        let roundStr = '';
                        if (rm.status === 'quemsoueu_round' || rm.status === 'quemsoueu_results') {
                          roundStr = `Rodada ${rm.quemsoueuCurrentRound || 1} de ${rm.settings.roundsConfig || 10}`;
                        } else if (rm.status === 'emojiquiz_round' || rm.status === 'emojiquiz_results') {
                          roundStr = `Rodada ${rm.emojiquizCurrentRound || 1} de ${rm.settings.roundsConfig || 10}`;
                        } else if (rm.status === 'quizroyale_round' || rm.status === 'quizroyale_reveal' || rm.status === 'quizroyale_ranking') {
                          roundStr = `Pergunta ${rm.quizroyaleCurrentQuestionNum || 1} de ${rm.settings.quizroyaleQuestionsCount || 10}`;
                        } else if (rm.status === 'colormatch_round' || rm.status === 'colormatch_reveal') {
                          roundStr = `Rodada ${rm.colormatchCurrentRound || 1} de ${rm.settings.colormatchRounds || 5}`;
                        } else if (rm.status.startsWith('camaleao_')) {
                          roundStr = `Rodada ${rm.camaleaoCurrentRound || 1} de ${rm.settings.camaleaoRounds || 5}`;
                        }

                        return (
                          <div 
                            key={rm.roomCode}
                            onClick={() => {
                              setSelectedGameId(rm.activeGameId);
                              setRoomCodeInput(rm.roomCode);
                              setPasswordToEnter('');
                              setScreen('join');
                            }}
                            style={{
                              ...styles.globalRoomCard,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '12px',
                              alignItems: 'stretch',
                              padding: '16px',
                              textAlign: 'left'
                            }}
                            className="glass-panel"
                          >
                            {/* Top row: Game and Visibility */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.85rem', fontWeight: '900', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {gameIcon} {gameName}
                              </span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                {isPrivate ? (
                                  <>
                                    <Lock size={12} color="var(--danger)" />
                                    <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>Privada</span>
                                  </>
                                ) : (
                                  <>
                                    <Globe size={12} color="var(--success)" />
                                    <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>Pública</span>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Middle details: Name and Host */}
                            <div>
                              <h4 style={{ color: 'white', fontWeight: 'bold', fontSize: '1.05rem', margin: 0 }}>
                                {rm.roomName}
                              </h4>
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '4px 0 0 0' }}>
                                Host: <strong>{hostName}</strong>
                              </p>
                            </div>

                            {/* Status indicator row */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: statusColor }}></span>
                              <span style={{ fontSize: '0.8rem', color: statusColor, fontWeight: 'bold' }}>
                                {statusText}
                              </span>
                              {roundStr && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '6px' }}>
                                  ({roundStr})
                                </span>
                              )}
                            </div>

                            {/* Divider */}
                            <div style={{ height: '1px', background: 'var(--border-glass)' }}></div>

                            {/* Bottom row: Players, Time, Code, Join Button */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  👥 {rm.players.length}/{maxCountStr} jogadores
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <Clock size={12} /> {getRelativeTimeString(rm.createdAt)}
                                </span>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ textAlign: 'right' }}>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Código</span>
                                  <span style={{ fontSize: '0.85rem', color: 'white', fontWeight: 'bold', fontFamily: 'monospace' }}>{rm.roomCode}</span>
                                </div>
                                <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '10px' }}>
                                  {actionLabel}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {activeHomeTab === 'friends' && (
              <div style={{ ...styles.lobbySection, marginTop: '12px', padding: '30px 20px', textAlign: 'center', width: '100%', boxSizing: 'border-box' }}>
                <Users size={48} color="var(--accent)" style={{ margin: '0 auto 12px auto', opacity: 0.6 }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'white', marginBottom: '8px' }}>
                  Amigos (Em breve)
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', maxWidth: '280px', margin: '0 auto' }}>
                  Conecte-se com seus amigos para criar salas rápidas, ver quem está ativo e jogar juntos presencialmente!
                </p>
              </div>
            )}
          </div>
        )}

        {/* SPECIFIC GAME ACTIONS SCREEN */}
        {screen === 'home' && selectedGameId !== null && (() => {
          const game = GAMES_REGISTRY[selectedGameId];
          return (
            <div style={styles.screenContainer}>
              {/* Top Banner Area with Cover Image */}
              <div style={{
                position: 'relative',
                margin: '-24px -24px 20px -24px',
                width: 'calc(100% + 48px)',
                height: '280px',
                backgroundImage: `linear-gradient(to bottom, rgba(13, 10, 27, 0.1) 0%, rgba(13, 10, 27, 0.8) 80%, #0d0a1b 100%), url(${game.coverImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                padding: '24px',
                boxSizing: 'border-box'
              }}>
                {/* Custom circular back arrow button */}
                <button 
                  onClick={() => { setSelectedGameId(null); setPlayModeSelection(null); }} 
                  style={{
                    position: 'absolute',
                    top: '20px',
                    left: '20px',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    zIndex: 10
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; }}
                >
                  <ArrowLeft size={20} />
                </button>

                {/* Game Title & Subtitle overlayed at the bottom of the banner */}
                <h1 style={{
                  fontSize: '2.5rem',
                  fontWeight: '950',
                  color: 'white',
                  textTransform: 'uppercase',
                  margin: '0 0 8px 0',
                  textAlign: 'center',
                  fontFamily: 'Outfit, sans-serif',
                  textShadow: '0 4px 12px rgba(0,0,0,0.6)'
                }}>
                  {game.name}
                </h1>
                <p style={{
                  fontSize: '0.95rem',
                  color: 'rgba(255, 255, 255, 0.85)',
                  margin: 0,
                  textAlign: 'center',
                  maxWidth: '320px',
                  lineHeight: '1.4',
                  textShadow: '0 2px 6px rgba(0,0,0,0.6)'
                }}>
                  {game.description}
                </p>
              </div>

              {playModeSelection === null && (
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '16px', maxWidth: '400px', margin: '0 auto', boxSizing: 'border-box' }}>
                  <h3 style={{ color: 'white', textAlign: 'center', marginBottom: '8px', fontWeight: '800', fontSize: '1.15rem' }}>Escolha o modo de jogo:</h3>
                  
                  {/* PASSE O CELULAR BUTTON (Hotseat) */}
                  <button 
                    disabled={game.id === 'camaleao'}
                    onClick={() => {
                      setPlayModeSelection('hotseat');
                      setHotseatConfigStep('players');
                    }} 
                    className="btn-primary"
                    style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      padding: '20px 16px', 
                      height: 'auto', 
                      gap: '4px', 
                      background: game.id === 'camaleao' ? 'rgba(255,255,255,0.02)' : 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)', 
                      border: 'none',
                      borderRadius: '24px',
                      opacity: game.id === 'camaleao' ? 0.4 : 1,
                      cursor: game.id === 'camaleao' ? 'not-allowed' : 'pointer',
                      boxShadow: game.id === 'camaleao' ? 'none' : '0 8px 20px rgba(236, 72, 153, 0.3)'
                    }}
                  >
                    <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>PASSE O CELULAR</span>
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.75)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {game.id === 'camaleao' ? 'Não disponível para este jogo' : 'USADO UM ÚNICO APARELHO'}
                    </span>
                  </button>

                  {/* ONLINE LOCAL BUTTON (Online) */}
                  <button 
                    onClick={() => setPlayModeSelection('online')} 
                    className="btn-secondary"
                    style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      padding: '20px 16px', 
                      height: 'auto', 
                      gap: '4px',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      border: 'none',
                      borderRadius: '24px',
                      boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)'
                    }}
                  >
                    <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ONLINE LOCAL</span>
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.75)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>VÁRIOS APARELHOS CONECTADOS</span>
                  </button>

                  {/* Recommendations Section */}
                  <div style={{ width: 'calc(100% + 48px)', margin: '60px -24px 0 -24px', boxSizing: 'border-box' }}>
                    <h4 style={{ color: 'var(--text-secondary)', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0 24px', textAlign: 'left' }}>
                      Você também vai gostar:
                    </h4>
                    <div 
                      className="hide-scrollbar"
                      style={{ 
                        display: 'flex', 
                        gap: '12px', 
                        overflowX: 'auto', 
                        width: '100%', 
                        padding: '0 24px 8px 24px', 
                        boxSizing: 'border-box',
                        WebkitOverflowScrolling: 'touch' 
                      }}
                    >
                      {Object.values(GAMES_REGISTRY)
                        .filter(g => g.id !== game.id)
                        .slice(0, 4)
                        .map(recGame => (
                          <div
                            key={recGame.id}
                            onClick={() => {
                              setSelectedGameId(recGame.id);
                              setPlayModeSelection(null);
                            }}
                            style={{
                              flex: '0 0 140px',
                              aspectRatio: '3/4',
                              borderRadius: '16px',
                              backgroundImage: `url(${recGame.coverImage})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              border: '1px solid var(--border-glass)',
                              cursor: 'pointer',
                              transition: 'transform 0.2s ease',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                            }}
                            className="game-card-hover"
                          />
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {playModeSelection === 'online' && (
                <div style={styles.buttonList}>
                  <button onClick={handleCreateRoom} className="btn-primary">
                    <Plus size={20} /> Criar Sala
                  </button>
                  <button onClick={() => { refreshActiveRooms(); setScreen('join'); }} className="btn-secondary">
                    <Users size={20} /> Entrar em Sala
                  </button>
                  <button 
                    onClick={() => setPlayModeSelection(null)} 
                    className="btn-secondary"
                    style={{ width: '100%', marginTop: '8px', border: 'none', background: 'transparent', color: 'var(--text-muted)' }}
                  >
                    Mudar Modo de Jogo
                  </button>
                </div>
              )}

              {playModeSelection === 'hotseat' && (
                <div style={{ width: '100%', maxWidth: '100%', margin: '20px auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxSizing: 'border-box' }} className="glass-panel">
                  {hotseatConfigStep === 'players' ? (
                    <>
                      <h3 style={{ color: 'white', textAlign: 'center', marginBottom: '24px', fontWeight: '950', fontSize: '1.8rem' }}>Quem vai jogar?</h3>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxHeight: '280px', overflowY: 'auto', paddingRight: '4px', marginBottom: '16px' }}>
                        {hotseatPlayers.map((name, idx) => (
                          <div key={idx} style={styles.hotseatPill} onClick={() => document.getElementById(`hotseat-input-${idx}`)?.focus()}>
                            <div style={styles.hotseatIndexBubble}>{idx + 1}</div>
                            <input 
                              id={`hotseat-input-${idx}`}
                              type="text" 
                              value={name} 
                              onChange={(e) => {
                                const updated = [...hotseatPlayers];
                                updated[idx] = e.target.value;
                                setHotseatPlayers(updated);
                              }}
                              placeholder={`Nome do jogador ${idx + 1}...`}
                              style={styles.hotseatPillInput}
                            />
                            {hotseatPlayers.length > 3 && (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation(); // prevent focusing input after removing
                                  const updated = hotseatPlayers.filter((_, i) => i !== idx);
                                  setHotseatPlayers(updated);
                                }}
                                style={styles.hotseatPillRemoveBtn}
                              >
                                &times;
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <button 
                        onClick={() => {
                          setHotseatPlayers([...hotseatPlayers, '']);
                        }}
                        style={styles.hotseatDashedAdd}
                      >
                        <Plus size={16} /> Adicionar jogador
                      </button>

                      <button 
                        onClick={() => {
                          const shuffled = [...hotseatPlayers].sort(() => Math.random() - 0.5);
                          setHotseatPlayers(shuffled);
                        }}
                        style={styles.hotseatShuffleLink}
                      >
                        🔀 Embaralhar Ordem
                      </button>

                      <button 
                        onClick={() => {
                          const sanitized = hotseatPlayers.map((n, i) => n.trim() || `Jogador ${i + 1}`);
                          if (sanitized.length < 3) {
                            alert('É necessário ter no mínimo 3 jogadores!');
                            return;
                          }
                          setHotseatPlayers(sanitized);
                          setHotseatConfigStep('config');
                        }} 
                        style={styles.hotseatContinuar}
                      >
                        Continuar
                      </button>
                      
                      <button 
                        onClick={() => setPlayModeSelection(null)} 
                        style={styles.hotseatVoltarLink}
                      >
                        VOLTAR
                      </button>
                    </>
                  ) : (
                    <>
                      <h3 style={{ color: 'white', textAlign: 'center', marginBottom: '24px', fontWeight: '950', fontSize: '1.8rem' }}>Configurar partida</h3>
                      
                      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                        {/* 1. Category selector */}
                        {selectedGameId !== 'colormatch' && (
                          <div className="input-group" style={{ width: '100%' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Categoria</label>
                            <select 
                              value={category}
                              onChange={e => setCategory(e.target.value)}
                              className="input-premium"
                              style={{ width: '100%', height: '48px', borderRadius: '12px', background: '#120d29', color: 'white', border: '1px solid var(--border-glass)', padding: '0 12px' }}
                            >
                              {selectedGameId === 'euduvido' && EUDUVIDO_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                              {selectedGameId === 'quemsoueu' && QUEMSOUEU_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                              {selectedGameId === 'emojiquiz' && EMOJIQUIZ_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                              {selectedGameId === 'quizroyale' && QUIZROYALE_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                              {selectedGameId === 'impostor' && IMPOSTOR_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* 2. Specific game configurations */}
                        {selectedGameId === 'impostor' && (
                          <>
                            <div className="slider-container" style={{ width: '100%' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                                <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Quantidade de Impostores</span>
                                <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{minImp}</span>
                              </div>
                              <input 
                                type="range" 
                                min="1" 
                                max={Math.max(1, hotseatPlayers.length - 1)}
                                value={minImp}
                                onChange={e => {
                                  const val = parseInt(e.target.value);
                                  setMinImp(val);
                                  setMaxImp(val);
                                }}
                                className="slider-premium"
                                style={{ width: '100%' }}
                              />
                            </div>

                            <div className="input-group" style={{ width: '100%' }}>
                              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Tempo de Partida</label>
                              <div style={styles.tabContainer}>
                                {([120, 240, 360] as const).map(t => (
                                  <div 
                                    key={t}
                                    onClick={() => setHotseatImpostorTimeLimit(t)}
                                    style={{
                                      ...styles.tabItem,
                                      background: hotseatImpostorTimeLimit === t ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                      borderColor: hotseatImpostorTimeLimit === t ? 'var(--primary)' : 'var(--border-glass)'
                                    }}
                                  >
                                    {t / 60} Minutos
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}

                        {selectedGameId === 'quemsoueu' && (
                          <div className="input-group" style={{ width: '100%' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Quantidade de Rodadas</label>
                            <div style={styles.tabContainer}>
                              {([5, 10, 15, 'unlimited'] as const).map(r => (
                                <div 
                                  key={r}
                                  onClick={() => setRoundsConfig(r)}
                                  style={{
                                    ...styles.tabItem,
                                    background: roundsConfig === r ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: roundsConfig === r ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {r === 'unlimited' ? 'Ilimitado' : `${r} Rodadas`}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {selectedGameId === 'emojiquiz' && (
                          <>
                            <div className="input-group" style={{ width: '100%' }}>
                              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Quantidade de Rodadas</label>
                              <div style={styles.tabContainer}>
                                {([5, 10, 15, 'unlimited'] as const).map(r => (
                                  <div 
                                    key={r}
                                    onClick={() => setRoundsConfig(r)}
                                    style={{
                                      ...styles.tabItem,
                                      background: roundsConfig === r ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                      borderColor: roundsConfig === r ? 'var(--primary)' : 'var(--border-glass)'
                                    }}
                                  >
                                    {r === 'unlimited' ? 'Ilimitado' : `${r} Rodadas`}
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="input-group" style={{ width: '100%' }}>
                              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Modo de Jogo</label>
                              <div style={styles.tabContainer}>
                                {(['typing', 'spoken'] as const).map(m => (
                                  <div 
                                    key={m}
                                    onClick={() => setEmojiquizMode(m)}
                                    style={{
                                      ...styles.tabItem,
                                      background: emojiquizMode === m ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                      borderColor: emojiquizMode === m ? 'var(--primary)' : 'var(--border-glass)'
                                    }}
                                  >
                                    {m === 'typing' ? '✏️ Digitação' : '🎙️ Falado'}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {emojiquizMode === 'typing' && (
                              <>
                                <div className="input-group" style={{ width: '100%' }}>
                                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Sub-modo de Digitação</label>
                                  <div style={styles.tabContainer}>
                                    {(['time_trial', 'speedrun'] as const).map(sm => (
                                      <div 
                                        key={sm}
                                        onClick={() => setEmojiquizTypingSubMode(sm)}
                                        style={{
                                          ...styles.tabItem,
                                          background: emojiquizTypingSubMode === sm ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                          borderColor: emojiquizTypingSubMode === sm ? 'var(--primary)' : 'var(--border-glass)',
                                          fontSize: '0.85rem'
                                        }}
                                      >
                                        {sm === 'time_trial' ? '⏳ Contra o Tempo' : '⚡ Recorde Velocidade'}
                                      </div>
                                    ))}
                                  </div>
                                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: '1.4', fontStyle: 'italic', textAlign: 'center', width: '100%' }}>
                                    {emojiquizTypingSubMode === 'time_trial' 
                                      ? '⏳ Contra o Tempo: Cada jogador tenta adivinhar o maior número de emojis possível antes do tempo acabar.' 
                                      : '⚡ Recorde Velocidade: Todos tentam adivinhar o mesmo emoji um de cada vez. Ganha quem acertar no menor tempo.'}
                                  </p>
                                </div>

                                {emojiquizTypingSubMode === 'time_trial' && (
                                  <div className="slider-container" style={{ width: '100%' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                                      <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Tempo do Turno</span>
                                      <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{emojiquizTimeLimit}s</span>
                                    </div>
                                    <input 
                                      type="range" 
                                      min="15" 
                                      max="120"
                                      step="5"
                                      value={emojiquizTimeLimit}
                                      onChange={e => setEmojiquizTimeLimit(parseInt(e.target.value))}
                                      className="slider-premium"
                                      style={{ width: '100%' }}
                                    />
                                  </div>
                                )}
                              </>
                            )}
                          </>
                        )}

                        {selectedGameId === 'quizroyale' && (
                          <>
                            <div className="input-group" style={{ width: '100%' }}>
                              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Dificuldade</label>
                              <div style={styles.tabContainer}>
                                {(['easy', 'medium', 'hard', 'random'] as const).map(d => (
                                  <div 
                                    key={d}
                                    onClick={() => setQuizroyaleDifficulty(d)}
                                    style={{
                                      ...styles.tabItem,
                                      background: quizroyaleDifficulty === d ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                      borderColor: quizroyaleDifficulty === d ? 'var(--primary)' : 'var(--border-glass)'
                                    }}
                                  >
                                    {d === 'easy' ? 'Fácil' : d === 'medium' ? 'Médio' : d === 'hard' ? 'Difícil' : 'Aleatória'}
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="input-group" style={{ width: '100%' }}>
                              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Quantidade de Perguntas</label>
                              <div style={styles.tabContainer}>
                                {([10, 20, 30] as const).map(q => (
                                  <div 
                                    key={q}
                                    onClick={() => setQuizroyaleQuestionsCount(q)}
                                    style={{
                                      ...styles.tabItem,
                                      background: quizroyaleQuestionsCount === q ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                      borderColor: quizroyaleQuestionsCount === q ? 'var(--primary)' : 'var(--border-glass)'
                                    }}
                                  >
                                    {q} Perguntas
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="input-group" style={{ width: '100%' }}>
                              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Tempo por Pergunta</label>
                              <div style={styles.tabContainer}>
                                {([10, 20, 30] as const).map(t => (
                                  <div 
                                    key={t}
                                    onClick={() => setQuizroyaleTimeLimit(t)}
                                    style={{
                                      ...styles.tabItem,
                                      background: quizroyaleTimeLimit === t ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                      borderColor: quizroyaleTimeLimit === t ? 'var(--primary)' : 'var(--border-glass)'
                                    }}
                                  >
                                    {t}s
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}

                        {selectedGameId === 'colormatch' && (
                          <>
                            <div className="slider-container" style={{ width: '100%' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                                <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Quantidade de Rodadas</span>
                                <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{colormatchRounds} Rodadas</span>
                              </div>
                              <input 
                                type="range" 
                                min="3" 
                                max="15"
                                value={colormatchRounds}
                                onChange={e => setColormatchRounds(parseInt(e.target.value))}
                                className="slider-premium"
                                style={{ width: '100%' }}
                              />
                            </div>

                            <div className="slider-container" style={{ width: '100%' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                                <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Tempo por Rodada</span>
                                <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{colormatchTimeLimit}s</span>
                              </div>
                              <input 
                                type="range" 
                                min="5" 
                                max="60"
                                value={colormatchTimeLimit}
                                onChange={e => setColormatchTimeLimit(parseInt(e.target.value))}
                                className="slider-premium"
                                style={{ width: '100%' }}
                              />
                            </div>

                            <div className="input-group" style={{ width: '100%' }}>
                              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Dificuldade</label>
                              <div style={styles.tabContainer}>
                                {(['easy', 'medium', 'hard'] as const).map(d => (
                                  <div 
                                    key={d}
                                    onClick={() => setColormatchDifficulty(d)}
                                    style={{
                                      ...styles.tabItem,
                                      background: colormatchDifficulty === d ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                      borderColor: colormatchDifficulty === d ? 'var(--primary)' : 'var(--border-glass)'
                                    }}
                                  >
                                    {d === 'easy' ? 'Fácil' : d === 'medium' ? 'Médio' : 'Difícil'}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      <button 
                        onClick={() => {
                          const roomState = syncService.createHotseatRoom(
                            hotseatPlayers, 
                            selectedGameId || 'impostor', 
                            category, 
                            {
                              minImpostors: minImp,
                              maxImpostors: maxImp,
                              category,
                              roundsConfig,
                              emojiquizMode,
                              emojiquizTypingSubMode,
                              emojiquizTimeLimit,
                              quizroyaleDifficulty,
                              quizroyaleQuestionsCount,
                              quizroyaleTimeLimit,
                              hotseatImpostorTimeLimit,
                              colormatchRounds,
                              colormatchTimeLimit,
                              colormatchDifficulty
                            }
                          );
                          setGameState(roomState);
                          syncService.startHotseatGame();
                          setScreen('game');
                        }} 
                        style={styles.hotseatContinuar}
                      >
                        Iniciar partida
                      </button>
                      
                      <button 
                        onClick={() => setHotseatConfigStep('players')} 
                        style={styles.hotseatVoltarLink}
                      >
                        VOLTAR
                      </button>
                    </>
                  )}
                </div>
              )}

              <div style={styles.footerNote}>
                <span>Somente o Host precisa ter uma conta cadastrada.</span>
                <span 
                  onClick={() => {
                    for (let i = localStorage.length - 1; i >= 0; i--) {
                      const key = localStorage.key(i);
                      if (key && key.startsWith('gather_room_storage_')) {
                        localStorage.removeItem(key);
                      }
                    }
                    alert('Todas as salas antigas foram excluídas!');
                    refreshActiveRooms();
                  }} 
                  style={{ display: 'block', marginTop: '14px', color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline', fontWeight: 'bold' }}
                >
                  Limpar todas as salas criadas
                </span>
              </div>

              {/* Host Left Popup Modal */}
              {hostLeftPopup && (
                <div style={styles.modalOverlay}>
                  <div style={styles.modalContent}>
                    <ShieldAlert size={48} color="var(--accent)" style={{ marginBottom: '12px' }} />
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 'bold', marginBottom: '8px', color: 'white' }}>O Anfitrião Saiu</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.4', marginBottom: '20px' }}>
                      A sala foi encerrada porque o host saiu da partida ou fechou o aplicativo.
                    </p>
                    <button onClick={() => setHostLeftPopup(false)} className="btn-primary" style={{ width: '100%' }}>
                      Fechar
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* 2. LOGIN SCREEN */}
        {screen === 'login' && (
          <div style={styles.screenContainer}>
            <button onClick={() => setScreen('home')} style={styles.backBtn}>
              <ArrowLeft size={18} /> Voltar
            </button>
            <div style={styles.formHeader}>
              <h2>Fazer Login</h2>
              <p>Somente o criador da sala precisa de uma conta.</p>
            </div>
            <form onSubmit={handleLogin} style={styles.form}>
              <div className="input-group">
                <label>E-mail</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="input-premium" 
                  placeholder="exemplo@email.com" 
                  required 
                />
              </div>
              <div className="input-group">
                <label>Senha</label>
                <input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  className="input-premium" 
                  placeholder="Sua senha" 
                  required 
                />
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                Entrar
              </button>
            </form>
            <p style={styles.formToggleLink}>
              Não tem conta? <span onClick={() => setScreen('signup')} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}>Cadastre-se</span>
            </p>
          </div>
        )}

        {/* 3. SIGNUP SCREEN */}
        {screen === 'signup' && (
          <div style={styles.screenContainer}>
            <button onClick={() => setScreen('login')} style={styles.backBtn}>
              <ArrowLeft size={18} /> Voltar
            </button>
            <div style={styles.formHeader}>
              <h2>Criar Conta</h2>
              <p>Comece a criar salas e jogar com seus amigos.</p>
            </div>
            <form onSubmit={handleSignup} style={styles.form}>
              <div className="input-group">
                <label>Nome</label>
                <input 
                  type="text" 
                  value={signupForm.name} 
                  onChange={e => setSignupForm(prev => ({ ...prev, name: e.target.value }))} 
                  className="input-premium" 
                  placeholder="Seu nome" 
                  required 
                />
              </div>
              <div className="input-group">
                <label>Sobrenome</label>
                <input 
                  type="text" 
                  value={signupForm.surname} 
                  onChange={e => setSignupForm(prev => ({ ...prev, surname: e.target.value }))} 
                  className="input-premium" 
                  placeholder="Seu sobrenome" 
                  required 
                />
              </div>
              <div className="input-group">
                <label>E-mail ou Telefone</label>
                <input 
                  type="text" 
                  value={signupForm.email} 
                  onChange={e => setSignupForm(prev => ({ ...prev, email: e.target.value }))} 
                  className="input-premium" 
                  placeholder="email@exemplo.com" 
                  required 
                />
              </div>
              <div className="input-group">
                <label>Senha</label>
                <input 
                  type="password" 
                  value={signupForm.password} 
                  onChange={e => setSignupForm(prev => ({ ...prev, password: e.target.value }))} 
                  className="input-premium" 
                  placeholder="Defina sua senha" 
                  required 
                />
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                Cadastrar e Criar
              </button>
            </form>
          </div>
        )}

        {/* ROOM CONFIGURATION SCREEN FOR HOST */}
        {screen === 'create_config' && (
          <div style={styles.screenContainer}>
            <button onClick={() => setScreen('home')} style={styles.backBtn}>
              <ArrowLeft size={18} /> Cancelar
            </button>
            <div style={styles.formHeader}>
              <h2>Criar Nova Sala</h2>
              <p>Configure os detalhes da sua sala multiplayer.</p>
            </div>
            <form onSubmit={handleConfirmCreateRoom} style={styles.form}>
              <div className="input-group">
                <label>Nome da Sala</label>
                <input 
                  type="text" 
                  value={roomNameConfig} 
                  onChange={e => setRoomNameConfig(e.target.value)} 
                  className="input-premium" 
                  placeholder="Ex: Sala de Amigos" 
                  required 
                />
              </div>
              <div className="input-group">
                <label>Senha da Sala (Opcional)</label>
                <input 
                  type="password" 
                  value={roomPasswordConfig} 
                  onChange={e => setRoomPasswordConfig(e.target.value)} 
                  className="input-premium" 
                  placeholder="Deixe em branco para sala pública" 
                />
              </div>
              
              {/* Max Players Slider */}
              <div className="slider-container" style={{ marginTop: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 'bold' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Limite Máximo de Jogadores</span>
                  <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>
                    {maxPlayersConfig === 31 ? 'Infinito / Sem Limites' : `${maxPlayersConfig} jogadores`}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="3" 
                  max="31"
                  value={maxPlayersConfig}
                  onChange={e => setMaxPlayersConfig(parseInt(e.target.value))}
                  className="slider-premium"
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Arraste até o máximo para remover os limites de jogadores.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', padding: '12px 16px', borderRadius: '50px', marginTop: '10px' }}>
                <PlayerAvatar avatar={selectedAvatar} size="2.2rem" />
                <div>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 'bold', color: 'var(--text-muted)', display: 'block' }}>Criando como Host</span>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'white' }}>{localStorage.getItem('gather_user_name') || guestName}</span>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '20px' }}>
                Confirmar e Criar Sala
              </button>
            </form>
          </div>
        )}

        {/* 4. GUEST JOIN SCREEN */}
        {screen === 'join' && (
          <div style={styles.screenContainer}>
            <button onClick={() => setScreen('home')} style={styles.backBtn}>
              <ArrowLeft size={18} /> Voltar
            </button>
            <div style={styles.formHeader}>
              <h2>Entrar na Sala</h2>
              <p>Escolha uma sala aberta ou insira o código diretamente.</p>
            </div>

            {/* Active Rooms List */}
            <div style={{ ...styles.lobbySection, marginBottom: '20px' }}>
              <h3 style={styles.lobbySectionTitle}>Salas Abertas no Momento</h3>
              {(() => {
                const filtered = activeRooms.filter(rm => rm.activeGameId === selectedGameId);
                if (filtered.length === 0) {
                  return (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '10px' }}>
                      Nenhuma sala aberta encontrada para este jogo. Crie uma nova sala para começar!
                    </p>
                  );
                }
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                    {filtered.map(rm => {
                      const isPrivate = !!rm.password;
                      const maxCountStr = rm.maxPlayers && rm.maxPlayers < 900 ? rm.maxPlayers : '∞';
                      
                      return (
                        <div 
                          key={rm.roomCode}
                          onClick={() => {
                            setRoomCodeInput(rm.roomCode);
                            setPasswordToEnter('');
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: roomCodeInput === rm.roomCode ? 'rgba(157, 78, 221, 0.15)' : 'rgba(8, 6, 18, 0.3)',
                            border: `1px solid ${roomCodeInput === rm.roomCode ? 'var(--primary)' : 'var(--border-glass)'}`,
                            borderRadius: '12px',
                            padding: '10px 14px',
                            cursor: 'pointer',
                            transition: 'var(--transition-smooth)'
                          }}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '0.95rem', color: 'white' }}>{rm.roomName}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CÓDIGO: {rm.roomCode}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ 
                              fontSize: '0.75rem', 
                              padding: '3px 8px', 
                              borderRadius: '8px',
                              background: isPrivate ? 'rgba(255, 0, 110, 0.15)' : 'rgba(76, 201, 240, 0.15)',
                              color: isPrivate ? 'var(--danger)' : 'var(--success)',
                              fontWeight: 'bold'
                            }}>
                              {isPrivate ? 'Privada' : 'Pública'}
                            </span>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                              {rm.players.length}/{maxCountStr}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Guest Form */}
            <form onSubmit={handleJoinRoomSubmit} style={styles.form}>
              <div className="input-group">
                <label>Código da Sala</label>
                <input 
                  type="text" 
                  value={roomCodeInput} 
                  onChange={e => setRoomCodeInput(e.target.value.toUpperCase())} 
                  className="input-premium" 
                  placeholder="EX: ABCD" 
                  required 
                />
              </div>

              {/* Password field if selected room is private */}
              {activeRooms.find(r => r.roomCode === roomCodeInput)?.password && (
                <div className="input-group">
                  <label>Senha da Sala</label>
                  <input 
                    type="password" 
                    value={passwordToEnter} 
                    onChange={e => setPasswordToEnter(e.target.value)} 
                    className="input-premium" 
                    placeholder="Esta sala exige senha" 
                    required 
                  />
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', padding: '12px 16px', borderRadius: '50px', marginTop: '8px' }}>
                <PlayerAvatar avatar={selectedAvatar} size="2.2rem" />
                <div>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 'bold', color: 'var(--text-muted)', display: 'block' }}>Entrando como</span>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'white' }}>{guestName}</span>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '16px' }}>
                Entrar
              </button>
            </form>
          </div>
        )}

        {/* 5. LOBBY SCREEN */}
        {screen === 'lobby' && gameState && (() => {
          const isHost = gameState.players.find(p => p.id === playerId)?.isHost || false;
          return (
            <div style={styles.screenContainer}>
              <div style={styles.lobbyHeader}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                  <span style={{ ...styles.lobbyCodeBadge, background: 'rgba(157, 78, 221, 0.15)', borderColor: 'rgba(157, 78, 221, 0.3)', color: 'var(--primary)' }}>
                    🎮 {GAMES_REGISTRY[gameState.activeGameId]?.name || 'Jogo'}
                  </span>
                  {gameState.isHotseat ? (
                    <span style={{ ...styles.lobbyCodeBadge, background: 'rgba(0, 245, 212, 0.15)', borderColor: 'rgba(0, 245, 212, 0.3)', color: '#00f5d4' }}>📱 PASSA O CELULAR</span>
                  ) : (
                    <>
                      <span 
                        onClick={() => {
                          navigator.clipboard.writeText(gameState.roomCode);
                          alert('Código copiado com sucesso! Compartilhe com seus amigos.');
                          awardXP(5, 'Convidou um amigo');
                        }}
                        style={{ ...styles.lobbyCodeBadge, cursor: 'pointer' }}
                        title="Clique para copiar"
                      >
                        CÓDIGO: {gameState.roomCode} 📋
                      </span>
                      <span style={{ ...styles.lobbyCodeBadge, background: gameState.password ? 'rgba(255, 0, 110, 0.15)' : 'rgba(76, 201, 240, 0.15)', borderColor: gameState.password ? 'rgba(255, 0, 110, 0.3)' : 'rgba(76, 201, 240, 0.3)', color: gameState.password ? '#ff006e' : '#4cc9f0' }}>
                        🔑 Senha: {gameState.password || 'pública'}
                      </span>
                    </>
                  )}
                </div>
                <h2>{gameState.roomName}</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  {gameState.isHotseat ? 'Tudo pronto para jogar localmente!' : 'Aguardando jogadores...'}
                </p>
                <p style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: '1.1rem' }}>
                  {gameState.players.length} Jogadores
                </p>
              </div>

              {/* Host Settings (at the TOP for Host) */}
              {isHost && (
                <>
                  <div style={{ ...styles.lobbySection, marginBottom: '20px' }}>
                    <h3 style={styles.lobbySectionTitle}><Settings size={18} style={{ marginRight: '6px' }} />Configurações da Partida</h3>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
                      {/* Category Selector */}
                      {gameState.activeGameId !== 'colormatch' && (
                        <div className="input-group">
                          <label>Tema da Rodada</label>
                          <select 
                            value={category} 
                            onChange={e => {
                              setCategory(e.target.value);
                              handleSettingsChange({ category: e.target.value });
                            }}
                            className="input-premium"
                          >
                            {gameState.activeGameId === 'euduvido' ? (
                              EUDUVIDO_CATEGORIES.map(cat => (
                                <option key={cat} value={cat} style={{ background: '#120d29' }}>{cat}</option>
                              ))
                            ) : gameState.activeGameId === 'quemsoueu' ? (
                              QUEMSOUEU_CATEGORIES.map(cat => (
                                <option key={cat} value={cat} style={{ background: '#120d29' }}>{cat}</option>
                              ))
                            ) : gameState.activeGameId === 'emojiquiz' ? (
                              EMOJIQUIZ_CATEGORIES.map(cat => (
                                <option key={cat} value={cat} style={{ background: '#120d29' }}>{cat}</option>
                              ))
                            ) : gameState.activeGameId === 'quizroyale' ? (
                              QUIZROYALE_CATEGORIES.map(cat => (
                                <option key={cat} value={cat} style={{ background: '#120d29' }}>{cat}</option>
                              ))
                            ) : gameState.activeGameId === 'camaleao' ? (
                              CAMALEAO_CATEGORIES.map(cat => (
                                <option key={cat} value={cat} style={{ background: '#120d29' }}>{cat}</option>
                              ))
                            ) : (
                              IMPOSTOR_CATEGORIES.map(cat => (
                                <option key={cat} value={cat} style={{ background: '#120d29' }}>{cat}</option>
                              ))
                            )}
                          </select>
                        </div>
                      )}

                      {gameState.activeGameId === 'euduvido' ? (
                        /* Eu Duvido Settings */
                        <div className="slider-container">
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Quantidade de Vidas</span>
                            <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{maxLives}</span>
                          </div>
                          <input 
                            type="range" 
                            min="1" 
                            max="10"
                            value={maxLives}
                            onChange={e => {
                              const val = parseInt(e.target.value);
                              setMaxLives(val);
                              handleSettingsChange({ maxLives: val });
                            }}
                            className="slider-premium"
                          />
                        </div>
                      ) : gameState.activeGameId === 'quemsoueu' ? (
                        /* Quem Sou Eu Settings */
                        <div className="input-group">
                          <label>Quantidade de Rodadas</label>
                          <div style={styles.tabContainer}>
                            {([5, 10, 15, 'unlimited'] as const).map(r => (
                              <div 
                                key={r}
                                onClick={() => {
                                  setRoundsConfig(r);
                                  handleSettingsChange({ roundsConfig: r });
                                }}
                                style={{
                                  ...styles.tabItem,
                                  background: roundsConfig === r ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                  borderColor: roundsConfig === r ? 'var(--primary)' : 'var(--border-glass)'
                                }}
                              >
                                {r === 'unlimited' ? 'Ilimitado' : `${r} Rodadas`}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : gameState.activeGameId === 'emojiquiz' ? (
                        /* Emoji Quiz Settings */
                        <>
                          <div className="input-group">
                            <label>Quantidade de Rodadas</label>
                            <div style={styles.tabContainer}>
                              {([5, 10, 15, 'unlimited'] as const).map(r => (
                                <div 
                                  key={r}
                                  onClick={() => {
                                    setRoundsConfig(r);
                                    handleSettingsChange({ roundsConfig: r });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: roundsConfig === r ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: roundsConfig === r ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {r === 'unlimited' ? 'Ilimitado' : `${r} Rodadas`}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="input-group">
                            <label>Modo de Jogo</label>
                            <div style={styles.tabContainer}>
                              {(['typing', 'spoken'] as const).map(m => (
                                <div 
                                  key={m}
                                  onClick={() => {
                                    setEmojiquizMode(m);
                                    handleSettingsChange({ emojiquizMode: m });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: emojiquizMode === m ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: emojiquizMode === m ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {m === 'typing' ? '✏️ Digitação' : '🎙️ Falado'}
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : gameState.activeGameId === 'quizroyale' ? (
                        /* Quiz Royale Settings */
                        <>
                          <div className="input-group">
                            <label>Dificuldade</label>
                            <div style={styles.tabContainer}>
                              {(['easy', 'medium', 'hard', 'random'] as const).map(d => (
                                <div 
                                  key={d}
                                  onClick={() => {
                                    setQuizroyaleDifficulty(d);
                                    handleSettingsChange({ quizroyaleDifficulty: d });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: quizroyaleDifficulty === d ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: quizroyaleDifficulty === d ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {d === 'easy' ? 'Fácil' : d === 'medium' ? 'Médio' : d === 'hard' ? 'Difícil' : 'Aleatória'}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="input-group">
                            <label>Quantidade de Perguntas</label>
                            <div style={styles.tabContainer}>
                              {([10, 20, 30] as const).map(q => (
                                <div 
                                  key={q}
                                  onClick={() => {
                                    setQuizroyaleQuestionsCount(q);
                                    handleSettingsChange({ quizroyaleQuestionsCount: q });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: quizroyaleQuestionsCount === q ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: quizroyaleQuestionsCount === q ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {q} Perguntas
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="input-group">
                            <label>Tempo por Pergunta</label>
                            <div style={styles.tabContainer}>
                              {([10, 20, 30] as const).map(t => (
                                <div 
                                  key={t}
                                  onClick={() => {
                                    setQuizroyaleTimeLimit(t);
                                    handleSettingsChange({ quizroyaleTimeLimit: t });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: quizroyaleTimeLimit === t ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: quizroyaleTimeLimit === t ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {t}s
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : gameState.activeGameId === 'colormatch' ? (
                        <>
                          <div className="slider-container">
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                              <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Quantidade de Rodadas</span>
                              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{colormatchRounds} Rodadas</span>
                            </div>
                            <input 
                              type="range" 
                              min="3" 
                              max="15"
                              value={colormatchRounds}
                              onChange={e => {
                                const val = parseInt(e.target.value);
                                setColormatchRounds(val);
                                handleSettingsChange({ colormatchRounds: val });
                              }}
                              className="slider-premium"
                            />
                          </div>

                          <div className="slider-container">
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                              <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Tempo por Rodada</span>
                              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{colormatchTimeLimit}s</span>
                            </div>
                            <input 
                              type="range" 
                              min="5" 
                              max="60"
                              value={colormatchTimeLimit}
                              onChange={e => {
                                const val = parseInt(e.target.value);
                                setColormatchTimeLimit(val);
                                handleSettingsChange({ colormatchTimeLimit: val });
                              }}
                              className="slider-premium"
                            />
                          </div>

                          <div className="input-group" style={{ width: '100%' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Dificuldade</label>
                            <div style={styles.tabContainer}>
                              {(['easy', 'medium', 'hard'] as const).map(d => (
                                <div 
                                  key={d}
                                  onClick={() => {
                                    setColormatchDifficulty(d);
                                    handleSettingsChange({ colormatchDifficulty: d });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: colormatchDifficulty === d ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: colormatchDifficulty === d ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {d === 'easy' ? 'Fácil' : d === 'medium' ? 'Médio' : 'Difícil'}
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : gameState.activeGameId === 'camaleao' ? (
                        <>
                          <div className="input-group" style={{ width: '100%' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Rodadas</label>
                            <div style={styles.tabContainer}>
                              {([5, 10, 15] as const).map(r => (
                                <div 
                                  key={r}
                                  onClick={() => {
                                    setCamaleaoRounds(r);
                                    handleSettingsChange({ camaleaoRounds: r });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: camaleaoRounds === r ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: camaleaoRounds === r ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {r} Rodadas
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="input-group" style={{ width: '100%' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Tempo para Responder</label>
                            <div style={styles.tabContainer}>
                              {([20, 30, 45, 60] as const).map(t => (
                                <div 
                                  key={t}
                                  onClick={() => {
                                    setCamaleaoTimeLimit(t);
                                    handleSettingsChange({ camaleaoTimeLimit: t });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: camaleaoTimeLimit === t ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: camaleaoTimeLimit === t ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {t}s
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="input-group" style={{ width: '100%' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Tempo de Discussão</label>
                            <div style={styles.tabContainer}>
                              {([60, 120] as const).map(t => (
                                <div 
                                  key={t}
                                  onClick={() => {
                                    setCamaleaoDiscussionTime(t);
                                    handleSettingsChange({ camaleaoDiscussionTime: t });
                                  }}
                                  style={{
                                    ...styles.tabItem,
                                    background: camaleaoDiscussionTime === t ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    borderColor: camaleaoDiscussionTime === t ? 'var(--primary)' : 'var(--border-glass)'
                                  }}
                                >
                                  {t === 60 ? '1 Minuto' : '2 Minutos'}
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : (
                        /* Impostor Settings */
                        <>
                          {/* Sliders for Min/Max Impostors */}
                          <div className="slider-container">
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Mínimo de Impostores</span>
                              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{minImp}</span>
                            </div>
                            <input 
                              type="range" 
                              min="1" 
                              max={Math.max(1, gameState.players.length - 1)}
                              value={minImp}
                              onChange={e => {
                                const val = parseInt(e.target.value);
                                setMinImp(val);
                                if (maxImp < val) {
                                  setMaxImp(val);
                                  handleSettingsChange({ minImpostors: val, maxImpostors: val });
                                } else {
                                  handleSettingsChange({ minImpostors: val });
                                }
                              }}
                              className="slider-premium"
                            />
                          </div>

                          <div className="slider-container">
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Máximo de Impostores</span>
                              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{maxImp}</span>
                            </div>
                            <input 
                              type="range" 
                              min={minImp} 
                              max={Math.max(1, gameState.players.length - 1)}
                              value={maxImp}
                              onChange={e => {
                                const val = parseInt(e.target.value);
                                setMaxImp(val);
                                handleSettingsChange({ maxImpostors: val });
                              }}
                              className="slider-premium"
                            />
                          </div>

                          {/* Tips Config */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Habilitar Dicas</span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Dá uma palavra aproximada aos impostores</span>
                            </div>
                            <input 
                              type="checkbox" 
                              checked={hasHint} 
                              onChange={e => {
                                setHasHint(e.target.checked);
                                handleSettingsChange({ hasHint: e.target.checked });
                              }}
                              style={styles.checkboxPremium}
                            />
                          </div>

                          {hasHint && (
                            <div className="input-group">
                              <label>Dificuldade da Dica</label>
                              <div style={styles.tabContainer}>
                                {(['easy', 'medium', 'hard'] as const).map(diff => (
                                  <div 
                                    key={diff}
                                    onClick={() => {
                                      setHintDifficulty(diff);
                                      handleSettingsChange({ hintDifficulty: diff });
                                    }}
                                    style={{
                                      ...styles.tabItem,
                                      background: hintDifficulty === diff ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                      borderColor: hintDifficulty === diff ? 'var(--primary)' : 'var(--border-glass)'
                                    }}
                                  >
                                    {diff === 'easy' ? 'Fácil' : diff === 'medium' ? 'Médio' : 'Difícil'}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Host Start Button at the top */}
                  <button 
                    onClick={handleStartGame} 
                    className="btn-primary" 
                    style={{ width: '100%', marginBottom: '20px' }}
                  >
                    <Play size={20} /> Iniciar Partida
                  </button>
                </>
              )}

              {/* Players List */}
              <div style={styles.lobbySection}>
                <h3 style={styles.lobbySectionTitle}>Jogadores ({gameState.players.length})</h3>
                <div style={styles.playerScrollList}>
                  {gameState.players.map(p => (
                    <div key={p.id} style={styles.lobbyPlayerItem}>
                      <div style={styles.playerInfo}>
                        <PlayerAvatar avatar={p.avatar} size="2.5rem" />
                        <span style={styles.lobbyPlayerName}>{p.name}</span>
                      </div>
                      <div>
                        {p.isHost ? (
                          <span style={styles.hostBadge}>Host</span>
                        ) : p.status === 'ready' ? (
                          <span style={styles.readyBadge}>Pronto</span>
                        ) : (
                          <span style={styles.connectedBadge}>Conectado</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Player's Editable Profile */}
              <div style={{ ...styles.lobbySection, marginTop: '16px' }}>
                <h3 style={styles.lobbySectionTitle}>Editar meu Nome e Avatar</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div 
                      onClick={() => setIsEditingAvatar(!isEditingAvatar)} 
                      style={{ 
                        cursor: 'pointer', 
                        background: 'rgba(8, 6, 18, 0.4)', 
                        border: '1px solid var(--border-glass)',
                        borderRadius: '50%',
                        width: '50px',
                        height: '50px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'var(--transition-bounce)',
                        padding: 0,
                        overflow: 'hidden'
                      }}
                    >
                      <PlayerAvatar avatar={lobbyAvatarInput} size="100%" />
                    </div>
                    <input 
                      type="text" 
                      value={lobbyNameInput}
                      onChange={e => {
                        const newName = e.target.value;
                        setLobbyNameInput(newName);
                        handleUpdateName(newName);
                        syncService.updatePlayerProfile(newName, lobbyAvatarInput);
                      }}
                      className="input-premium"
                      placeholder="Seu nome"
                      maxLength={12}
                      style={{ flex: 1, padding: '12px 16px' }}
                    />
                  </div>
                  {isEditingAvatar && (
                    <div className="avatar-grid" style={{ marginTop: '8px' }}>
                      {AVATARS.map(av => (
                        <div 
                          key={av}
                          onClick={() => {
                            setLobbyAvatarInput(av);
                            setIsEditingAvatar(false);
                            handleUpdateAvatar(av);
                            syncService.updatePlayerProfile(lobbyNameInput, av);
                          }}
                          className={`avatar-item ${lobbyAvatarInput === av ? 'active' : ''}`}
                          style={{ width: '42px', height: '42px', padding: 0, overflow: 'hidden' }}
                        >
                          <PlayerAvatar avatar={av} size="100%" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Guest Status and Ready Button (only for Guests) */}
              {!isHost && (
                <>
                  <div style={{ ...styles.lobbySection, marginTop: '20px', padding: '20px', textAlign: 'center' }}>
                    <h4 style={{ color: 'var(--text-secondary)' }}>Aguardando o host iniciar a partida...</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                      Enquanto isso, prepare-se para conversar presencialmente.
                    </p>
                  </div>
                  
                  <div style={{ marginTop: '24px', width: '100%' }}>
                    <button 
                      onClick={handleToggleReady} 
                      className={gameState.players.find(p => p.id === playerId)?.status === 'ready' ? 'btn-secondary' : 'btn-primary'}
                      style={{ width: '100%' }}
                    >
                      {gameState.players.find(p => p.id === playerId)?.status === 'ready' ? 'Cancelar Pronto' : 'Ficar Pronto'}
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })()}

        {/* 6. GAME ACTIVE STATE */}
        {screen === 'game' && gameState && (() => {
          const gameModule = GAMES_REGISTRY[gameState.activeGameId] || GAMES_REGISTRY.impostor;
          return (
            <div style={styles.screenContainer}>
              {React.createElement(gameModule.GameComponent, {
                state: gameState,
                playerId: playerId
              })}
            </div>
          );
        })()}
      </main>

      {/* Admin Panel Overlay */}
      {isAdmin && (
        <AdminPanel onClose={() => {
          setIsAdmin(false);
          window.history.pushState({}, '', '/');
        }} />
      )}

      {/* Profile Edit Modal */}
      {showProfileEditModal && (
        <div style={styles.modalOverlay} onClick={() => setShowProfileEditModal(false)}>
          <div 
            style={{
              ...styles.modalContent,
              maxWidth: '460px',
              textAlign: 'left',
              display: 'block',
              maxHeight: '85vh',
              overflowY: 'auto'
            }} 
            onClick={e => e.stopPropagation()}
            className="hide-scrollbar"
          >
            <h3 style={{ color: 'white', marginBottom: '20px', fontSize: '1.25rem', fontWeight: 'bold' }}>Editar Perfil</h3>

            {/* Nickname Input */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Apelido</label>
              <input 
                type="text" 
                value={editNickname} 
                onChange={e => setEditNickname(e.target.value)} 
                className="input-premium" 
                maxLength={12}
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            {/* Bio Input */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Bio</label>
              <textarea 
                value={editBio} 
                onChange={e => setEditBio(e.target.value)} 
                className="input-premium" 
                maxLength={80}
                placeholder="Escreva algo sobre você..."
                rows={3}
                style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'none', padding: '10px' }}
              />
            </div>

            {/* Title Selector */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Título</label>
              <select 
                value={editTitle} 
                onChange={e => setEditTitle(e.target.value)} 
                className="input-premium" 
                style={{ width: '100%', boxSizing: 'border-box', background: '#1c183a', border: '1px solid var(--border-glass)' }}
              >
                {['Novato', 'Iniciante', 'Investigador', 'Detetive', 'Mentiroso', 'Impostor Mestre', 'Lenda', 'Mestre Supremo'].map(title => (
                  <option key={title} value={title}>{title}</option>
                ))}
              </select>
            </div>

            {/* Banner Selector */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Tema do Banner</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {(Object.keys(BANNERS) as Array<keyof typeof BANNERS>).map(bannerKey => (
                  <div 
                    key={bannerKey}
                    onClick={() => setEditBanner(bannerKey)}
                    style={{
                      height: '40px',
                      background: BANNERS[bannerKey],
                      borderRadius: '8px',
                      cursor: 'pointer',
                      border: editBanner === bannerKey ? '2px solid white' : '2px solid transparent',
                      boxSizing: 'border-box',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 'bold',
                      color: 'white',
                      textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                      textTransform: 'capitalize'
                    }}
                  >
                    {bannerKey}
                  </div>
                ))}
              </div>
            </div>

            {/* Avatar Picker (30 Free Avatars) */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Avatar</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', maxHeight: '160px', overflowY: 'auto', padding: '4px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }} className="hide-scrollbar">
                {ALL_AVATARS.map(av => (
                  <div 
                    key={av}
                    onClick={() => setEditAvatar(av)}
                    style={{
                      aspectRatio: '1',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      border: editAvatar === av ? '3px solid var(--primary)' : '3px solid transparent',
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(255,255,255,0.05)',
                      fontSize: av.startsWith('/') ? 'inherit' : '1.4rem'
                    }}
                  >
                    <PlayerAvatar avatar={av} size="100%" />
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => setShowProfileEditModal(false)} 
                className="btn-secondary" 
                style={{ flex: 1, padding: '12px' }}
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveProfile} 
                className="btn-primary" 
                style={{ flex: 1, padding: '12px' }}
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating XP Notification Toast */}
      {xpNotification && !xpNotification.leveledUp && (
        <div 
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
            color: 'white',
            padding: '12px 20px',
            borderRadius: '50px',
            boxShadow: '0 8px 30px rgba(157, 78, 221, 0.4)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            animation: 'slideUp 0.3s ease-out'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.2)', width: '28px', height: '28px', borderRadius: '50%', fontWeight: 'bold', fontSize: '0.8rem' }}>
            ✨
          </div>
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontWeight: 'bold', fontSize: '0.85rem', display: 'block' }}>+{xpNotification.amount} XP</span>
            <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.8)' }}>{xpNotification.reason}</span>
          </div>
        </div>
      )}

      {/* Floating Level Up Popup Overlay */}
      {xpNotification && xpNotification.leveledUp && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(8, 6, 18, 0.9)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001,
            backdropFilter: 'blur(8px)',
            animation: 'fadeIn 0.3s ease-out'
          }}
          onClick={() => setXpNotification(null)}
        >
          <div 
            style={{
              background: 'linear-gradient(135deg, rgba(30, 20, 60, 0.8) 0%, rgba(15, 10, 30, 0.9) 100%)',
              border: '2px solid var(--primary)',
              boxShadow: '0 0 50px rgba(157, 78, 221, 0.6)',
              borderRadius: '24px',
              padding: '40px 32px',
              textAlign: 'center',
              maxWidth: '340px',
              width: '90%'
            }}
            onClick={e => e.stopPropagation()}
          >
            <span style={{ fontSize: '4.5rem', display: 'block', marginBottom: '16px', animation: 'scaleUp 0.5s ease-out' }}>
              🎉
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: '900', color: 'white', margin: 0, letterSpacing: '0.05em', textTransform: 'uppercase', background: 'linear-gradient(135deg, #00f5d4 0%, #7f00ff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Level Up!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '12px', marginBottom: '24px' }}>
              Você subiu para o **Nível {xpNotification.level}**!
            </p>
            <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', width: '100%', overflow: 'hidden', marginBottom: '24px' }}>
              <div style={{ height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)', width: '100%' }}></div>
            </div>
            <button 
              onClick={() => setXpNotification(null)} 
              className="btn-primary" 
              style={{ width: '100%', padding: '12px 24px', fontSize: '1rem', fontWeight: 'bold' }}
            >
              Continuar Jogando
            </button>
          </div>
        </div>
      )}
      {/* Info Game Modal removed in favor of 3D flip card description */}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  hotseatIndexBubble: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: '#ffbe0b',
    color: '#0d091e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '900',
    fontSize: '1rem',
    flexShrink: 0
  },
  hotseatPill: {
    display: 'flex',
    alignItems: 'center',
    background: '#1b1437',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '30px',
    padding: '8px 16px',
    marginBottom: '12px',
    gap: '12px',
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.15)',
    width: '100%'
  },
  hotseatPillInput: {
    background: 'transparent',
    border: 'none',
    color: 'white',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    outline: 'none',
    width: '100%',
    padding: '4px 0'
  },
  hotseatPillRemoveBtn: {
    background: 'transparent',
    border: 'none',
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    padding: '0 4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    outline: 'none'
  },
  hotseatDashedAdd: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '14px',
    borderRadius: '30px',
    border: '2px dashed rgba(255, 255, 255, 0.2)',
    background: 'transparent',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '1.05rem',
    cursor: 'pointer',
    outline: 'none',
    marginBottom: '12px',
    transition: 'all 0.2s ease'
  },
  hotseatShuffleLink: {
    background: 'transparent',
    border: 'none',
    color: 'var(--accent)',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '20px',
    outline: 'none'
  },
  hotseatContinuar: {
    background: 'white',
    color: '#0d091e',
    border: 'none',
    borderRadius: '30px',
    padding: '14px 28px',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    width: '100%',
    cursor: 'pointer',
    boxShadow: '0 6px 20px rgba(255, 255, 255, 0.1)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    outline: 'none'
  },
  hotseatVoltarLink: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    letterSpacing: '0.1em',
    marginTop: '16px',
    cursor: 'pointer',
    outline: 'none'
  },
  appShell: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    width: '100%',
    position: 'relative'
  },
  headerBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderBottom: '1px solid var(--border-glass)',
    background: 'rgba(8, 6, 18, 0.4)',
    backdropFilter: 'blur(8px)'
  },
  logoGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer'
  },
  logoText: {
    fontFamily: 'var(--font-heading)',
    fontWeight: '800',
    fontSize: '1.25rem',
    letterSpacing: '-0.02em',
    color: 'white'
  },
  authBadge: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-secondary)',
    borderRadius: '12px',
    padding: '6px 12px',
    fontSize: '0.8rem',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column'
  },
  screenContainer: {
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
    flex: 1,
    width: '100%'
  },
  heroSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    marginTop: '40px',
    marginBottom: '40px'
  },
  heroIconWrapper: {
    width: '100px',
    height: '100px',
    borderRadius: '30px',
    background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 10px 25px var(--primary-glow)',
    marginBottom: '20px'
  },
  heroTitle: {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: 'white',
    marginBottom: '8px'
  },
  heroSubtitle: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
    maxWidth: '300px'
  },
  buttonList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    width: '100%'
  },
  footerNote: {
    textAlign: 'center',
    marginTop: 'auto',
    paddingTop: '30px',
    fontSize: '0.8rem',
    color: 'var(--text-muted)'
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: 'none',
    border: 'none',
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    alignSelf: 'flex-start',
    marginBottom: '20px'
  },
  profileWidget: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '12px 16px',
    borderRadius: '20px',
    background: 'var(--bg-card)',
    border: '2px solid var(--border-glass)',
    marginBottom: '20px',
    width: '100%',
    boxSizing: 'border-box'
  },
  profileWidgetAvatar: {
    fontSize: '2.2rem',
    cursor: 'pointer',
    background: 'rgba(8, 6, 18, 0.4)',
    border: '2px solid var(--border-glass)',
    borderRadius: '50%',
    width: '60px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-bounce)',
    userSelect: 'none'
  },
  profileWidgetInputWrapper: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  profileWidgetLabel: {
    fontSize: '0.75rem',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--text-muted)'
  },
  profileWidgetInput: {
    padding: '10px 14px',
    fontSize: '1rem',
    borderRadius: '12px',
    width: '100%',
    boxSizing: 'border-box'
  },
  homeTabContainer: {
    display: 'flex',
    background: 'rgba(8, 6, 18, 0.4)',
    border: '1px solid var(--border-glass)',
    borderRadius: '16px',
    padding: '4px',
    marginBottom: '20px',
    width: '100%',
    boxSizing: 'border-box'
  },
  homeTabItem: {
    flex: 1,
    textAlign: 'center',
    padding: '12px 0',
    fontSize: '0.85rem',
    fontWeight: '800',
    color: 'var(--text-muted)',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    userSelect: 'none'
  },
  homeTabItemActive: {
    color: 'white',
    background: 'var(--primary)',
    boxShadow: '0 4px 12px var(--primary-glow)'
  },
  globalRoomCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    background: 'var(--bg-card)',
    border: '2px solid var(--border-glass)',
    borderRadius: '18px',
    boxShadow: '0 4px 0 rgba(0,0,0,0.15)',
    cursor: 'pointer',
    transition: 'var(--transition-bounce)',
    width: '100%',
    boxSizing: 'border-box'
  },
  gamesGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    width: '100%',
    marginTop: '20px'
  },
  gameCard: {
    position: 'relative',
    aspectRatio: '3/4',
    borderRadius: '24px',
    border: '2px solid var(--border-glass)',
    overflow: 'hidden',
    cursor: 'pointer',
    boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
    transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
  },
  infoIconBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'rgba(4, 2, 10, 0.65)',
    backdropFilter: 'blur(4px)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    cursor: 'pointer',
    padding: 0,
    transition: 'all 0.2s ease',
    zIndex: 5
  },
  modalCloseBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px'
  },
  gameIconWrapper: {
    width: '64px',
    height: '64px',
    borderRadius: '20px',
    background: 'rgba(255, 255, 255, 0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    border: '1px solid var(--border-glass)'
  },
  gameIcon: {
    fontSize: '2.5rem'
  },
  gameCardTitle: {
    fontSize: '1.2rem',
    fontWeight: '800',
    color: 'white',
    marginBottom: '8px'
  },
  gameCardDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
    marginBottom: '24px',
    flex: 1
  },
  formHeader: {
    marginBottom: '24px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    width: '100%'
  },
  formToggleLink: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    textAlign: 'center',
    marginTop: '20px'
  },
  lobbyHeader: {
    textAlign: 'center',
    marginBottom: '24px'
  },
  lobbyCodeBadge: {
    background: 'rgba(255, 190, 11, 0.15)',
    color: 'var(--accent-gold)',
    border: '1px solid rgba(255, 190, 11, 0.3)',
    borderRadius: '8px',
    padding: '4px 10px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    letterSpacing: '0.05em',
    display: 'inline-block',
    marginBottom: '12px'
  },
  lobbySection: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border-glass)',
    borderRadius: '20px',
    padding: '16px',
    width: '100%'
  },
  lobbySectionTitle: {
    fontSize: '0.9rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center'
  },
  playerInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  playerScrollList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '220px',
    overflowY: 'auto'
  },
  lobbyPlayerItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'rgba(8, 6, 18, 0.3)',
    borderRadius: '16px',
    padding: '16px 20px'
  },
  lobbyAvatar: {
    fontSize: '1.8rem'
  },
  lobbyPlayerName: {
    fontSize: '1.15rem',
    fontWeight: '700',
    color: 'white'
  },
  hostBadge: {
    background: 'rgba(255, 190, 11, 0.15)',
    color: 'var(--accent-gold)',
    borderRadius: '10px',
    padding: '3px 8px',
    fontSize: '0.75rem',
    fontWeight: 'bold'
  },
  readyBadge: {
    background: 'rgba(76, 201, 240, 0.15)',
    color: 'var(--success)',
    borderRadius: '10px',
    padding: '3px 8px',
    fontSize: '0.75rem',
    fontWeight: 'bold'
  },
  connectedBadge: {
    background: 'rgba(255, 255, 255, 0.05)',
    color: 'var(--text-secondary)',
    borderRadius: '10px',
    padding: '3px 8px',
    fontSize: '0.75rem'
  },
  checkboxPremium: {
    width: '24px',
    height: '24px',
    accentColor: 'var(--primary)',
    cursor: 'pointer'
  },
  tabContainer: {
    display: 'flex',
    gap: '8px',
    width: '100%'
  },
  tabItem: {
    flex: 1,
    textAlign: 'center',
    padding: '10px',
    borderRadius: '10px',
    border: '1px solid',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(8, 6, 18, 0.75)',
    backdropFilter: 'blur(5px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '24px',
    boxSizing: 'border-box'
  },
  modalContent: {
    width: '100%',
    maxWidth: '400px',
    padding: '24px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    background: '#141129',
    border: '1px solid var(--border-glass)',
    borderRadius: '24px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
  }
};

export default App;
