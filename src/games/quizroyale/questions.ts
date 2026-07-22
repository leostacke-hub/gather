export interface QuizQuestion {
  id: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export const QUESTIONS_DATABASE: QuizQuestion[] = [
  // Conhecimentos Gerais
  {
    id: 'q_cg1',
    category: 'Conhecimentos Gerais',
    difficulty: 'easy',
    question: 'Qual é o maior planeta do Sistema Solar?',
    options: {
      A: 'Terra',
      B: 'Marte',
      C: 'Júpiter',
      D: 'Saturno'
    },
    correctOption: 'C'
  },
  {
    id: 'q_cg2',
    category: 'Conhecimentos Gerais',
    difficulty: 'easy',
    question: 'Qual é o livro mais vendido no mundo (depois da Bíblia)?',
    options: {
      A: 'O Senhor dos Anéis',
      B: 'Dom Quixote',
      C: 'Harry Potter',
      D: 'O Pequeno Príncipe'
    },
    correctOption: 'B'
  },
  {
    id: 'q_cg3',
    category: 'Conhecimentos Gerais',
    difficulty: 'medium',
    question: 'Quantos elementos químicos existem na Tabela Periódica atual?',
    options: {
      A: '115',
      B: '118',
      C: '120',
      D: '112'
    },
    correctOption: 'B'
  },

  // História
  {
    id: 'q_h1',
    category: 'História',
    difficulty: 'easy',
    question: 'Em que ano iniciou a Primeira Guerra Mundial?',
    options: {
      A: '1914',
      B: '1918',
      C: '1939',
      D: '1945'
    },
    correctOption: 'A'
  },
  {
    id: 'q_h2',
    category: 'História',
    difficulty: 'medium',
    question: 'Quem foi o primeiro imperador romano?',
    options: {
      A: 'Júlio César',
      B: 'Augusto',
      C: 'Nero',
      D: 'Calígula'
    },
    correctOption: 'B'
  },

  // Geografia
  {
    id: 'q_g1',
    category: 'Geografia',
    difficulty: 'easy',
    question: 'Qual é a capital da Austrália?',
    options: {
      A: 'Sydney',
      B: 'Melbourne',
      C: 'Canberra',
      D: 'Brisbane'
    },
    correctOption: 'C'
  },
  {
    id: 'q_g2',
    category: 'Geografia',
    difficulty: 'medium',
    question: 'Qual é o rio mais longo do mundo?',
    options: {
      A: 'Rio Nilo',
      B: 'Rio Amazonas',
      C: 'Rio Mississípi',
      D: 'Rio Yangtzé'
    },
    correctOption: 'B'
  },

  // Ciências
  {
    id: 'q_c1',
    category: 'Ciências',
    difficulty: 'easy',
    question: 'Qual é a fórmula química da água?',
    options: {
      A: 'CO2',
      B: 'H2O',
      C: 'O2',
      D: 'NaCl'
    },
    correctOption: 'B'
  },
  {
    id: 'q_c2',
    category: 'Ciências',
    difficulty: 'medium',
    question: 'Qual parte do corpo humano produz a insulina?',
    options: {
      A: 'Fígado',
      B: 'Pâncreas',
      C: 'Rins',
      D: 'Estômago'
    },
    correctOption: 'B'
  },

  // Esportes
  {
    id: 'q_e1',
    category: 'Esportes',
    difficulty: 'easy',
    question: 'De quantos em quantos anos ocorrem os Jogos Olímpicos?',
    options: {
      A: '2 anos',
      B: '3 anos',
      C: '4 anos',
      D: '5 anos'
    },
    correctOption: 'C'
  },
  {
    id: 'q_e2',
    category: 'Esportes',
    difficulty: 'medium',
    question: 'Qual país ganhou mais medalhas de ouro na história das Olimpíadas?',
    options: {
      A: 'União Soviética',
      B: 'Estados Unidos',
      C: 'China',
      D: 'Alemanha'
    },
    correctOption: 'B'
  },

  // Futebol
  {
    id: 'q_f1',
    category: 'Futebol',
    difficulty: 'easy',
    question: 'Qual seleção ganhou a Copa do Mundo de 2022?',
    options: {
      A: 'França',
      B: 'Argentina',
      C: 'Brasil',
      D: 'Croácia'
    },
    correctOption: 'B'
  },
  {
    id: 'q_f2',
    category: 'Futebol',
    difficulty: 'medium',
    question: 'Quem é o maior artilheiro da história da Champions League?',
    options: {
      A: 'Lionel Messi',
      B: 'Neymar Jr',
      C: 'Cristiano Ronaldo',
      D: 'Robert Lewandowski'
    },
    correctOption: 'C'
  },

  // Filmes
  {
    id: 'q_fl1',
    category: 'Filmes',
    difficulty: 'easy',
    question: 'Quem dirigiu o aclamado filme Titanic?',
    options: {
      A: 'Steven Spielberg',
      B: 'Quentin Tarantino',
      C: 'James Cameron',
      D: 'Christopher Nolan'
    },
    correctOption: 'C'
  },
  {
    id: 'q_fl2',
    category: 'Filmes',
    difficulty: 'medium',
    question: 'Qual filme ganhou o Oscar de Melhor Filme em 2020?',
    options: {
      A: 'Parasita',
      B: '1917',
      C: 'Coringa',
      D: 'Green Book'
    },
    correctOption: 'A'
  },

  // Séries
  {
    id: 'q_s1',
    category: 'Séries',
    difficulty: 'easy',
    question: 'Qual é o nome da cafeteria onde os personagens de Friends se reuniam?',
    options: {
      A: 'Central Perk',
      B: 'MacLaren\'s Pub',
      C: 'Monk\'s Cafe',
      D: 'Central Park'
    },
    correctOption: 'A'
  },
  {
    id: 'q_s2',
    category: 'Séries',
    difficulty: 'medium',
    question: 'Em Breaking Bad, qual é o pseudônimo de Walter White no tráfico?',
    options: {
      A: 'Cap\'n Cook',
      B: 'Heisenberg',
      C: 'Gus Fring',
      D: 'Saul Goodman'
    },
    correctOption: 'B'
  },

  // Música
  {
    id: 'q_m1',
    category: 'Música',
    difficulty: 'easy',
    question: 'Quem é conhecido como o "Rei do Pop"?',
    options: {
      A: 'Elvis Presley',
      B: 'Freddie Mercury',
      C: 'Michael Jackson',
      D: 'Prince'
    },
    correctOption: 'C'
  },
  {
    id: 'q_m2',
    category: 'Música',
    difficulty: 'medium',
    question: 'De qual banda britânica John Lennon era membro?',
    options: {
      A: 'The Rolling Stones',
      B: 'The Beatles',
      C: 'Queen',
      D: 'Pink Floyd'
    },
    correctOption: 'B'
  },

  // Videogames
  {
    id: 'q_v1',
    category: 'Videogames',
    difficulty: 'easy',
    question: 'Qual é o jogo mais vendido de todos os tempos?',
    options: {
      A: 'GTA V',
      B: 'Minecraft',
      C: 'Tetris',
      D: 'Wii Sports'
    },
    correctOption: 'B'
  },
  {
    id: 'q_v2',
    category: 'Videogames',
    difficulty: 'medium',
    question: 'Qual é o nome da princesa que Link tenta resgatar?',
    options: {
      A: 'Peach',
      B: 'Zelda',
      C: 'Daisy',
      D: 'Rosalina'
    },
    correctOption: 'B'
  },

  // Tecnologia
  {
    id: 'q_t1',
    category: 'Tecnologia',
    difficulty: 'easy',
    question: 'Quem é o principal fundador da Microsoft?',
    options: {
      A: 'Steve Jobs',
      B: 'Bill Gates',
      C: 'Mark Zuckerberg',
      D: 'Jeff Bezos'
    },
    correctOption: 'B'
  },
  {
    id: 'q_t2',
    category: 'Tecnologia',
    difficulty: 'medium',
    question: 'O que significa a sigla "WWW" na internet?',
    options: {
      A: 'Wide World Web',
      B: 'World Wide Web',
      C: 'Web World Wide',
      D: 'World Web Wide'
    },
    correctOption: 'B'
  }
];

export const CATEGORIES_LIST = [
  'Aleatório',
  'Conhecimentos Gerais',
  'História',
  'Geografia',
  'Ciências',
  'Esportes',
  'Futebol',
  'Filmes',
  'Séries',
  'Música',
  'Videogames',
  'Tecnologia'
];

import { databaseService } from '../../core/services/databaseService';
import type { QuizRoyaleItem } from '../../core/services/databaseService';

export function getRandomQuizRoyaleQuestion(
  category: string,
  difficulty: 'easy' | 'medium' | 'hard' | 'random',
  excludeIds: string[] = []
): QuizQuestion {
  const dbItems = databaseService.getItems<QuizRoyaleItem>('quizroyale');
  let pool: QuizQuestion[] = dbItems.map(item => ({
    id: item.id,
    category: item.category,
    difficulty: item.difficulty,
    question: item.question,
    options: {
      A: item.optionA,
      B: item.optionB,
      C: item.optionC,
      D: item.optionD
    },
    correctOption: item.correctOption
  }));

  if (pool.length === 0) {
    // Fallback if localstorage is empty/cleared
    pool = QUESTIONS_DATABASE;
  }

  if (category && category !== 'Aleatório') {
    pool = pool.filter(q => q.category === category);
  }

  if (difficulty && difficulty !== 'random') {
    pool = pool.filter(q => q.difficulty === difficulty);
  }

  // Exclude already used questions
  let filteredPool = pool.filter(q => !excludeIds.includes(q.id));
  if (filteredPool.length === 0) {
    // Reset pool if all matched questions were used
    filteredPool = pool;
  }

  if (filteredPool.length === 0) {
    // Absolute fallback
    filteredPool = QUESTIONS_DATABASE;
  }

  const randomIndex = Math.floor(Math.random() * filteredPool.length);
  return filteredPool[randomIndex];
}
