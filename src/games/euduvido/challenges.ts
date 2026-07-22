export interface Challenge {
  category: string;
  question: string;
  ranking: string[];
}

export const CHALLENGES_DATABASE: Challenge[] = [
  // Videogames
  {
    category: 'Videogames',
    question: 'Os 10 jogos mais vendidos de todos os tempos',
    ranking: [
      'Minecraft',
      'Grand Theft Auto V',
      'Tetris (EA)',
      'Wii Sports',
      'PUBG: Battlegrounds',
      'Mario Kart 8 / Deluxe',
      'Super Mario Bros.',
      'Red Dead Redemption 2',
      'Overwatch',
      'Tetris (Nintendo)'
    ]
  },
  {
    category: 'Videogames',
    question: 'Os 10 consoles de videogame mais vendidos da história',
    ranking: [
      'PlayStation 2',
      'Nintendo DS',
      'Nintendo Switch',
      'Game Boy / Game Boy Color',
      'PlayStation 4',
      'PlayStation 1',
      'Nintendo Wii',
      'PlayStation 3',
      'Xbox 360',
      'Game Boy Advance'
    ]
  },
  // Música
  {
    category: 'Música',
    question: 'As 10 músicas mais reproduzidas no Spotify',
    ranking: [
      'Blinding Lights (The Weeknd)',
      'Shape of You (Ed Sheeran)',
      'Someone You Loved (Lewis Capaldi)',
      'Sunflower (Post Malone & Swae Lee)',
      'Starboy (The Weeknd)',
      'As It Was (Harry Styles)',
      'One Dance (Drake)',
      'Stay (The Kid LAROI & Justin Bieber)',
      'Believer (Imagine Dragons)',
      'Perfect (Ed Sheeran)'
    ]
  },
  // Cinema
  {
    category: 'Cinema',
    question: 'As 10 maiores bilheterias da história do cinema',
    ranking: [
      'Avatar',
      'Vingadores: Ultimato',
      'Avatar: O Caminho da Água',
      'Titanic',
      'Star Wars: O Despertar da Força',
      'Vingadores: Guerra Infinita',
      'Homem-Aranha: Sem Volta para Casa',
      'Jurassic World: O Mundo dos Dinossauros',
      'O Rei Leão (2019)',
      'Os Vingadores'
    ]
  },
  // Animais
  {
    category: 'Animais',
    question: 'Os 10 animais terrestres mais rápidos do mundo',
    ranking: [
      'Guepardo (Chita) - ~120 km/h',
      'Antilocapra - ~88 km/h',
      'Gnu - ~80 km/h',
      'Leão - ~80 km/h',
      'Gazela-de-thomson - ~80 km/h',
      'Lebre-comum - ~77 km/h',
      'Antílope-indiano - ~72 km/h',
      'Gato-selvagem - ~64 km/h',
      'Cavalo - ~64 km/h',
      'Coiote - ~64 km/h'
    ]
  },
  // Engenharia
  {
    category: 'Engenharia',
    question: 'Os 10 prédios mais altos do mundo',
    ranking: [
      'Burj Khalifa (Dubai) - 828m',
      'Merdeka 118 (Kuala Lumpur) - 678m',
      'Shanghai Tower (Xangai) - 632m',
      'Abraj Al-Bait (Meca) - 601m',
      'Ping An Finance Centre (Shenzhen) - 599m',
      'Lotte World Tower (Seul) - 554m',
      'One World Trade Center (Nova York) - 541m',
      'Guangzhou CTF Finance Centre - 530m',
      'Tianjin CTF Finance Centre - 530m',
      'China Zun (Pequim) - 528m'
    ]
  },
  // Academia
  {
    category: 'Academia',
    question: 'Os 10 exercícios ou suplementos mais conhecidos para Hipertrofia/Força',
    ranking: [
      'Creatina',
      'Whey Protein',
      'Agachamento Livre',
      'Supino Reto',
      'Levantamento Terra',
      'Rosca Direta',
      'Puxada Alta (Costas)',
      'Cadeira Extensora',
      'Beta-Alanina',
      'Hipercalórico'
    ]
  },
  // História
  {
    category: 'História',
    question: 'Os 10 impérios mais extensos da história humana',
    ranking: [
      'Império Britânico',
      'Império Mongol',
      'Império Russo',
      'Império Espanhol',
      'Dinastia Qing (China)',
      'Império Francês',
      'Califado Omíada',
      'Dinastia Yuan (China)',
      'Império Xiongnu',
      'Califado Abássida'
    ]
  },
  // Geografia
  {
    category: 'Geografia',
    question: 'Os 10 maiores países do mundo em extensão territorial',
    ranking: [
      'Rússia',
      'Canadá',
      'China',
      'Estados Unidos',
      'Brasil',
      'Austrália',
      'Índia',
      'Argentina',
      'Cazaquistão',
      'Argélia'
    ]
  },
  // Esportes
  {
    category: 'Esportes',
    question: 'As 10 modalidades esportivas mais populares do mundo',
    ranking: [
      'Futebol',
      'Críquete',
      'Hóquei sobre a grama',
      'Tênis',
      'Voleibol',
      'Tênis de mesa',
      'Basquetebol',
      'Beisebol',
      'Rugby',
      'Golfe'
    ]
  },
  // Futebol
  {
    category: 'Futebol',
    question: 'Os 10 maiores vencedores do prêmio Bola de Ouro (Ballon d\'Or)',
    ranking: [
      'Lionel Messi - 8 prêmios',
      'Cristiano Ronaldo - 5 prêmios',
      'Michel Platini - 3 prêmios',
      'Johan Cruyff - 3 prêmios',
      'Marco van Basten - 3 prêmios',
      'Franz Beckenbauer - 2 prêmios',
      'Ronaldo Nazário - 2 prêmios',
      'Alfredo Di Stéfano - 2 prêmios',
      'Kevin Keegan - 2 prêmios',
      'Karl-Heinz Rummenigge - 2 prêmios'
    ]
  },
  // Tecnologia
  {
    category: 'Tecnologia',
    question: 'As 10 maiores empresas de tecnologia do mundo por valor de mercado',
    ranking: [
      'Microsoft',
      'Apple',
      'NVIDIA',
      'Alphabet (Google)',
      'Amazon',
      'Meta (Facebook)',
      'TSMC',
      'Broadcom',
      'Tesla',
      'ASML'
    ]
  },
  // Marcas
  {
    category: 'Marcas',
    question: 'As 10 marcas globais mais valiosas',
    ranking: [
      'Apple',
      'Microsoft',
      'Amazon',
      'Google',
      'Samsung',
      'Toyota',
      'Coca-Cola',
      'Mercedes-Benz',
      'Disney',
      'Nike'
    ]
  },
  // Comidas
  {
    category: 'Comidas',
    question: 'Os 10 ingredientes ou pratos mais consumidos no mundo',
    ranking: [
      'Arroz',
      'Pão',
      'Macarrão / Massas',
      'Pizza',
      'Hambúrguer',
      'Batata frita',
      'Frango frito',
      'Salada',
      'Chocolate',
      'Sushi'
    ]
  },
  // Diversos
  {
    category: 'Diversos',
    question: 'Os 10 idiomas mais falados do mundo por falantes totais',
    ranking: [
      'Inglês',
      'Chinês Mandarim',
      'Hindi',
      'Espanhol',
      'Francês',
      'Árabe Padrão Moderno',
      'Bengali',
      'Português',
      'Russo',
      'Urdu'
    ]
  }
];

export const CATEGORIES_LIST = [
  'Videogames',
  'Música',
  'Cinema',
  'Animais',
  'Engenharia',
  'Academia',
  'História',
  'Geografia',
  'Esportes',
  'Futebol',
  'Tecnologia',
  'Marcas',
  'Comidas',
  'Diversos',
  'Aleatório'
];

import { databaseService } from '../../core/services/databaseService';
import type { EuDuvidoItem } from '../../core/services/databaseService';

export function getRandomChallenge(category: string): Challenge {
  const dbItems = databaseService.getItems<EuDuvidoItem>('euduvido');
  let list: Challenge[] = dbItems.map(item => ({
    category: item.category,
    question: item.question,
    ranking: item.ranking
  }));

  if (list.length === 0) {
    // Fallback if localstorage is empty/cleared
    list = CHALLENGES_DATABASE;
  }
  
  if (category && category !== 'Aleatório') {
    list = list.filter(c => c.category === category);
  }
  
  if (list.length === 0) {
    list = CHALLENGES_DATABASE;
  }
  
  const randomIndex = Math.floor(Math.random() * list.length);
  return list[randomIndex];
}
