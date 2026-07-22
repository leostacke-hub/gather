export interface EmojiChallenge {
  id: string;
  category: string;
  emojis: string;
  answer: string;
  acceptedAnswers: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export const CHALLENGES_DATABASE: EmojiChallenge[] = [
  // Filmes
  { id: 'f1', category: 'Filmes', emojis: '🚢❤️🧊', answer: 'Titanic', acceptedAnswers: ['titanic', 'filme titanic'], difficulty: 'easy' },
  { id: 'f2', category: 'Filmes', emojis: '🦁👑', answer: 'O Rei Leão', acceptedAnswers: ['o rei leao', 'rei leao', 'the lion king'], difficulty: 'easy' },
  { id: 'f3', category: 'Filmes', emojis: '🕷️🧑', answer: 'Homem-Aranha', acceptedAnswers: ['homem aranha', 'spider-man', 'spider man'], difficulty: 'easy' },
  { id: 'f4', category: 'Filmes', emojis: '🕶️🔴🔵', answer: 'Matrix', acceptedAnswers: ['matrix', 'the matrix'], difficulty: 'medium' },
  { id: 'f5', category: 'Filmes', emojis: '🦖🌋🦕', answer: 'Jurassic Park', acceptedAnswers: ['jurassic park', 'parque dos dinossauros', 'jurassic world'], difficulty: 'medium' },
  { id: 'f6', category: 'Filmes', emojis: '⚡🧙‍♂️👓', answer: 'Harry Potter', acceptedAnswers: ['harry potter', 'hp'], difficulty: 'easy' },
  { id: 'f7', category: 'Filmes', emojis: '🎈🏠🎈', answer: 'Up: Altas Aventuras', acceptedAnswers: ['up', 'up altas aventuras', 'up - altas aventuras'], difficulty: 'easy' },

  // Séries
  { id: 's1', category: 'Séries', emojis: '🐉👑⚔️', answer: 'Game of Thrones', acceptedAnswers: ['game of thrones', 'got', 'guerra dos tronos'], difficulty: 'medium' },
  { id: 's2', category: 'Séries', emojis: '🧪👨‍🔬💎', answer: 'Breaking Bad', acceptedAnswers: ['breaking bad', 'brba'], difficulty: 'medium' },
  { id: 's3', category: 'Séries', emojis: '🚲👹👦🏽', answer: 'Stranger Things', acceptedAnswers: ['stranger things', 'st'], difficulty: 'easy' },
  { id: 's4', category: 'Séries', emojis: '🍿🍕🎬', answer: 'Friends', acceptedAnswers: ['friends', 'seriado friends'], difficulty: 'easy' },
  { id: 's5', category: 'Séries', emojis: '🏦🎭🔫', answer: 'La Casa de Papel', acceptedAnswers: ['la casa de papel', 'casa de papel'], difficulty: 'easy' },

  // Celebridades
  { id: 'c1', category: 'Celebridades', emojis: '👑🏀🏽', answer: 'LeBron James', acceptedAnswers: ['lebron james', 'lebron', 'king james'], difficulty: 'medium' },
  { id: 'c2', category: 'Celebridades', emojis: '🎤👑🕺🏿', answer: 'Michael Jackson', acceptedAnswers: ['michael jackson', 'mj'], difficulty: 'easy' },
  { id: 'c3', category: 'Celebridades', emojis: '⚽🐐🇵🇹', answer: 'Cristiano Ronaldo', acceptedAnswers: ['cristiano ronaldo', 'cr7', 'ronaldo'], difficulty: 'easy' },
  { id: 'c4', category: 'Celebridades', emojis: '🎤💅👸🏾', answer: 'Beyoncé', acceptedAnswers: ['beyonce', 'queen bey'], difficulty: 'medium' },
  { id: 'c5', category: 'Celebridades', emojis: '🏎️🇧🇷🏆', answer: 'Ayrton Senna', acceptedAnswers: ['ayrton senna', 'senna'], difficulty: 'easy' },

  // Música
  { id: 'm1', category: 'Música', emojis: '👄🐝🍯', answer: 'Sweet Child O\' Mine', acceptedAnswers: ['sweet child o mine', 'sweet child of mine', 'guns n roses'], difficulty: 'hard' },
  { id: 'm2', category: 'Música', emojis: '🌌🎸🚀', answer: 'Starman', acceptedAnswers: ['starman', 'david bowie'], difficulty: 'hard' },
  { id: 'm3', category: 'Música', emojis: '🌧️💜🎸', answer: 'Purple Rain', acceptedAnswers: ['purple rain', 'prince'], difficulty: 'medium' },
  { id: 'm4', category: 'Música', emojis: '💃🇧🇷🏖️', answer: 'Garota de Ipanema', acceptedAnswers: ['garota de ipanema'], difficulty: 'easy' },
  { id: 'm5', category: 'Música', emojis: '❄️🥶🎤', answer: 'Let It Go', acceptedAnswers: ['let it go', 'lerigo', 'livre estou'], difficulty: 'easy' },

  // Videogames
  { id: 'v1', category: 'Videogames', emojis: '🍄🐢👨🏻‍🔧', answer: 'Super Mario Bros', acceptedAnswers: ['super mario', 'mario', 'super mario bros'], difficulty: 'easy' },
  { id: 'v2', category: 'Videogames', emojis: '🗡️🛡️🧝', answer: 'The Legend of Zelda', acceptedAnswers: ['zelda', 'the legend of zelda', 'legend of zelda'], difficulty: 'medium' },
  { id: 'v3', category: 'Videogames', emojis: '🧱⛏️🧟', answer: 'Minecraft', difficulty: 'easy', acceptedAnswers: ['minecraft'] },
  { id: 'v4', category: 'Videogames', emojis: '🔫🚗🗽', answer: 'GTA', acceptedAnswers: ['gta', 'grand theft auto', 'gta v'], difficulty: 'easy' },
  { id: 'v5', category: 'Videogames', emojis: '⭕🌀🦔', answer: 'Sonic the Hedgehog', acceptedAnswers: ['sonic', 'sonic the hedgehog'], difficulty: 'easy' },

  // Futebol
  { id: 'ft1', category: 'Futebol', emojis: '⚽🐐🇦🇷', answer: 'Lionel Messi', acceptedAnswers: ['messi', 'lionel messi', 'léo messi'], difficulty: 'easy' },
  { id: 'ft2', category: 'Futebol', emojis: '🔴⚫🦅', answer: 'Flamengo', acceptedAnswers: ['flamengo', 'mengo', 'crf'], difficulty: 'easy' },
  { id: 'ft3', category: 'Futebol', emojis: '⚪⚫🐳', answer: 'Santos', acceptedAnswers: ['santos', 'santos fc'], difficulty: 'medium' },
  { id: 'ft4', category: 'Futebol', emojis: '🏴󠁧󠁢󠁥󠁮󠁧󠁿⚽🦁', answer: 'Premier League', acceptedAnswers: ['premier league', 'liga inglesa'], difficulty: 'medium' },
  { id: 'ft5', category: 'Futebol', emojis: '🏆🇪🇺⚽', answer: 'Champions League', acceptedAnswers: ['champions league', 'champions', 'ucl'], difficulty: 'easy' },

  // Países
  { id: 'p1', category: 'Países', emojis: '🗼🥐🥖', answer: 'França', acceptedAnswers: ['franca', 'france'], difficulty: 'easy' },
  { id: 'p2', category: 'Países', emojis: '🍕🏛️🍝', answer: 'Itália', acceptedAnswers: ['italia', 'italy'], difficulty: 'easy' },
  { id: 'p3', category: 'Países', emojis: '🗻🍣🍱', answer: 'Japão', acceptedAnswers: ['japao', 'japan'], difficulty: 'easy' },
  { id: 'p4', category: 'Países', emojis: '🦘🐨🏜️', answer: 'Austrália', acceptedAnswers: ['australia', 'australian'], difficulty: 'easy' },
  { id: 'p5', category: 'Países', emojis: '🍁❄️🏒', answer: 'Canadá', acceptedAnswers: ['canada'], difficulty: 'easy' },

  // Marcas
  { id: 'mrc1', category: 'Marcas', emojis: '🍎📱💻', answer: 'Apple', acceptedAnswers: ['apple', 'macintosh'], difficulty: 'easy' },
  { id: 'mrc2', category: 'Marcas', emojis: '🥤🔴⚪', answer: 'Coca-Cola', acceptedAnswers: ['coca cola', 'coca', 'cocacola'], difficulty: 'easy' },
  { id: 'mrc3', category: 'Marcas', emojis: '👟✔️⚡', answer: 'Nike', acceptedAnswers: ['nike'], difficulty: 'easy' },
  { id: 'mrc4', category: 'Marcas', emojis: '🍟🍔🤡', answer: 'McDonald\'s', acceptedAnswers: ['mcdonalds', 'mc donalds', 'mcdonald'], difficulty: 'easy' },
  { id: 'mrc5', category: 'Marcas', emojis: '☕🧜‍♀️💚', answer: 'Starbucks', acceptedAnswers: ['starbucks'], difficulty: 'medium' },

  // Ditados
  { id: 'd1', category: 'Ditados', emojis: '🐎🎁❌🦷', answer: 'A cavalo dado não se olham os dentes', acceptedAnswers: ['a cavalo dado nao se olha os dentes', 'a cavalo dado nao se olham os dentes', 'cavalo dado nao se olha o dente'], difficulty: 'medium' },
  { id: 'd2', category: 'Ditados', emojis: '🐦✊🌳🌳', answer: 'Mais vale um pássaro na mão do que dois voando', acceptedAnswers: ['mais vale um passaro na mao do que dois voando', 'passaro na mao do que dois voando', 'mais vale um passaro na mao'], difficulty: 'medium' },
  { id: 'd3', category: 'Ditados', emojis: '💧🪨🥊⏰', answer: 'Água mole em pedra dura tanto bate até que fura', acceptedAnswers: ['agua mole em pedra dura tanto bate ate que fura', 'agua mole em pedra dura'], difficulty: 'easy' },
  { id: 'd4', category: 'Ditados', emojis: '🐱🐾🧶🤐', answer: 'Quem não tem cão caça com gato', acceptedAnswers: ['quem nao tem cao caca com gato', 'quem nao tem cao caca como gato'], difficulty: 'easy' },
  { id: 'd5', category: 'Ditados', emojis: '🐕🗣️❌🐊', answer: 'Cão que ladra não morde', acceptedAnswers: ['cao que ladra nao morde', 'cachorro que ladra nao morde'], difficulty: 'easy' },

  // Objetos
  { id: 'o1', category: 'Objetos', emojis: '🌧️🌂☂️', answer: 'Guarda-chuva', acceptedAnswers: ['guarda chuva', 'guarda-chuva', 'sombrinha'], difficulty: 'easy' },
  { id: 'o2', category: 'Objetos', emojis: '🔒🔑🔓', answer: 'Cadeado', acceptedAnswers: ['cadeado', 'chave'], difficulty: 'easy' },
  { id: 'o3', category: 'Objetos', emojis: '⏰⏰🔔', answer: 'Despertador', acceptedAnswers: ['despertador', 'relogio'], difficulty: 'easy' },
  { id: 'o4', category: 'Objetos', emojis: '📷⚡🖼️', answer: 'Câmera fotográfica', acceptedAnswers: ['camera', 'camera fotografica', 'maquina fotografica'], difficulty: 'medium' },
  { id: 'o5', category: 'Objetos', emojis: '👓📚👓', answer: 'Óculos de grau', acceptedAnswers: ['oculos', 'oculos de grau'], difficulty: 'easy' }
];

export const CATEGORIES_LIST = [
  'Aleatório',
  'Filmes',
  'Séries',
  'Celebridades',
  'Música',
  'Videogames',
  'Futebol',
  'Países',
  'Marcas',
  'Ditados',
  'Objetos'
];

import { databaseService } from '../../core/services/databaseService';
import type { EmojiQuizItem } from '../../core/services/databaseService';

export function getRandomEmojiQuizChallenge(category: string, excludeIds: string[] = []): EmojiChallenge {
  const dbItems = databaseService.getItems<EmojiQuizItem>('emojiquiz');
  let filtered: EmojiChallenge[] = dbItems.map(item => ({
    id: item.id,
    category: item.category,
    emojis: item.emojis,
    answer: item.answer,
    acceptedAnswers: item.acceptedAnswers,
    difficulty: item.difficulty
  }));

  if (filtered.length === 0) {
    // Fallback if localstorage is empty/cleared
    filtered = CHALLENGES_DATABASE;
  }
  
  if (category && category !== 'Aleatório') {
    filtered = filtered.filter(c => c.category === category);
  }
  
  // Try to exclude already used challenges
  let pool = filtered.filter(c => !excludeIds.includes(c.id));
  if (pool.length === 0) {
    // If all challenges in the category were used, reset the pool
    pool = filtered;
  }
  
  if (pool.length === 0) {
    // Fallback to absolute database if nothing is found (should not happen)
    pool = CHALLENGES_DATABASE;
  }
  
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}
