export interface WordEntry {
  category: string;
  word: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export const CATEGORIES_LIST = [
  'Aleatório', 'Celebridades', 'Filmes', 'Séries', 'Personagens', 
  'Videogames', 'Futebol', 'Animais', 'Objetos', 'Países', 'Marcas'
];

export const WORDS_DATABASE: WordEntry[] = [
  // Celebridades
  { category: 'Celebridades', word: 'Neymar', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Taylor Swift', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Beyoncé', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Silvio Santos', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Anitta', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Cristiano Ronaldo', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Faustão', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Keanu Reeves', difficulty: 'medium' },
  { category: 'Celebridades', word: 'Lady Gaga', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Will Smith', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Bill Gates', difficulty: 'medium' },
  { category: 'Celebridades', word: 'Elon Musk', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Angelina Jolie', difficulty: 'medium' },
  { category: 'Celebridades', word: 'Leonardo DiCaprio', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Michael Jackson', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Albert Einstein', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Steve Jobs', difficulty: 'medium' },
  { category: 'Celebridades', word: 'Rihanna', difficulty: 'easy' },
  { category: 'Celebridades', word: 'Zeca Pagodinho', difficulty: 'medium' },
  { category: 'Celebridades', word: 'Gisele Bündchen', difficulty: 'medium' },

  // Filmes
  { category: 'Filmes', word: 'Titanic', difficulty: 'easy' },
  { category: 'Filmes', word: 'Avatar', difficulty: 'easy' },
  { category: 'Filmes', word: 'Matrix', difficulty: 'easy' },
  { category: 'Filmes', word: 'Shrek', difficulty: 'easy' },
  { category: 'Filmes', word: 'Harry Potter', difficulty: 'easy' },
  { category: 'Filmes', word: 'Star Wars', difficulty: 'easy' },
  { category: 'Filmes', word: 'Vingadores', difficulty: 'easy' },
  { category: 'Filmes', word: 'O Rei Leão', difficulty: 'easy' },
  { category: 'Filmes', word: 'Coringa', difficulty: 'easy' },
  { category: 'Filmes', word: 'Toy Story', difficulty: 'easy' },
  { category: 'Filmes', word: 'Jurassic Park', difficulty: 'easy' },
  { category: 'Filmes', word: 'Minions', difficulty: 'easy' },
  { category: 'Filmes', word: 'Interestelar', difficulty: 'medium' },
  { category: 'Filmes', word: 'La La Land', difficulty: 'medium' },
  { category: 'Filmes', word: 'Clube da Luta', difficulty: 'medium' },
  { category: 'Filmes', word: 'Pulp Fiction', difficulty: 'hard' },
  { category: 'Filmes', word: 'Parasita', difficulty: 'medium' },
  { category: 'Filmes', word: 'O Poderoso Chefão', difficulty: 'medium' },
  { category: 'Filmes', word: 'Gladiador', difficulty: 'medium' },
  { category: 'Filmes', word: 'Cidade de Deus', difficulty: 'easy' },

  // Séries
  { category: 'Séries', word: 'Chaves', difficulty: 'easy' },
  { category: 'Séries', word: 'Friends', difficulty: 'easy' },
  { category: 'Séries', word: 'Stranger Things', difficulty: 'easy' },
  { category: 'Séries', word: 'Breaking Bad', difficulty: 'easy' },
  { category: 'Séries', word: 'Game of Thrones', difficulty: 'easy' },
  { category: 'Séries', word: 'Round 6', difficulty: 'easy' },
  { category: 'Séries', word: 'The Office', difficulty: 'medium' },
  { category: 'Séries', word: 'Os Simpsons', difficulty: 'easy' },
  { category: 'Séries', word: 'Wandinha', difficulty: 'easy' },
  { category: 'Séries', word: 'La Casa de Papel', difficulty: 'easy' },
  { category: 'Séries', word: 'Grey\'s Anatomy', difficulty: 'easy' },
  { category: 'Séries', word: 'Todo Mundo Odeia o Chris', difficulty: 'easy' },
  { category: 'Séries', word: 'Sobrenatural', difficulty: 'medium' },
  { category: 'Séries', word: 'Doctor Who', difficulty: 'hard' },
  { category: 'Séries', word: 'Euphoria', difficulty: 'medium' },
  { category: 'Séries', word: 'Dark', difficulty: 'hard' },
  { category: 'Séries', word: 'Peaky Blinders', difficulty: 'medium' },
  { category: 'Séries', word: 'Modern Family', difficulty: 'medium' },
  { category: 'Séries', word: 'Black Mirror', difficulty: 'medium' },
  { category: 'Séries', word: 'The Crown', difficulty: 'medium' },

  // Personagens
  { category: 'Personagens', word: 'Homem-Aranha', difficulty: 'easy' },
  { category: 'Personagens', word: 'Pikachu', difficulty: 'easy' },
  { category: 'Personagens', word: 'Batman', difficulty: 'easy' },
  { category: 'Personagens', word: 'Mickey Mouse', difficulty: 'easy' },
  { category: 'Personagens', word: 'Bob Esponja', difficulty: 'easy' },
  { category: 'Personagens', word: 'Super Mario', difficulty: 'easy' },
  { category: 'Personagens', word: 'Harry Potter', difficulty: 'easy' },
  { category: 'Personagens', word: 'Naruto', difficulty: 'easy' },
  { category: 'Personagens', word: 'Hulk', difficulty: 'easy' },
  { category: 'Personagens', word: 'Cinderela', difficulty: 'easy' },
  { category: 'Personagens', word: 'Barbie', difficulty: 'easy' },
  { category: 'Personagens', word: 'Sonic', difficulty: 'easy' },
  { category: 'Personagens', word: 'Goku', difficulty: 'easy' },
  { category: 'Personagens', word: 'Cebolinha', difficulty: 'easy' },
  { category: 'Personagens', word: 'Sherlock Holmes', difficulty: 'medium' },
  { category: 'Personagens', word: 'Darth Vader', difficulty: 'easy' },
  { category: 'Personagens', word: 'Jack Sparrow', difficulty: 'medium' },
  { category: 'Personagens', word: 'Iron Man', difficulty: 'easy' },
  { category: 'Personagens', word: 'Pica-Pau', difficulty: 'easy' },
  { category: 'Personagens', word: 'Scooby-Doo', difficulty: 'easy' },

  // Videogames
  { category: 'Videogames', word: 'Mario Kart', difficulty: 'easy' },
  { category: 'Videogames', word: 'Minecraft', difficulty: 'easy' },
  { category: 'Videogames', word: 'GTA V', difficulty: 'easy' },
  { category: 'Videogames', word: 'Tetris', difficulty: 'easy' },
  { category: 'Videogames', word: 'Fifa', difficulty: 'easy' },
  { category: 'Videogames', word: 'Free Fire', difficulty: 'easy' },
  { category: 'Videogames', word: 'League of Legends', difficulty: 'medium' },
  { category: 'Videogames', word: 'Roblox', difficulty: 'easy' },
  { category: 'Videogames', word: 'Pac-Man', difficulty: 'easy' },
  { category: 'Videogames', word: 'Fortnite', difficulty: 'easy' },
  { category: 'Videogames', word: 'Among Us', difficulty: 'easy' },
  { category: 'Videogames', word: 'The Sims', difficulty: 'easy' },
  { category: 'Videogames', word: 'Counter-Strike', difficulty: 'medium' },
  { category: 'Videogames', word: 'God of War', difficulty: 'medium' },
  { category: 'Videogames', word: 'Zelda', difficulty: 'medium' },
  { category: 'Videogames', word: 'Valorant', difficulty: 'medium' },
  { category: 'Videogames', word: 'Clash Royale', difficulty: 'medium' },
  { category: 'Videogames', word: 'Angry Birds', difficulty: 'easy' },
  { category: 'Videogames', word: 'Pokemon GO', difficulty: 'easy' },
  { category: 'Videogames', word: 'Crash Bandicoot', difficulty: 'medium' },

  // Futebol
  { category: 'Futebol', word: 'Neymar', difficulty: 'easy' },
  { category: 'Futebol', word: 'Messi', difficulty: 'easy' },
  { category: 'Futebol', word: 'Cristiano Ronaldo', difficulty: 'easy' },
  { category: 'Futebol', word: 'Pelé', difficulty: 'easy' },
  { category: 'Futebol', word: 'Ronaldinho Gaúcho', difficulty: 'easy' },
  { category: 'Futebol', word: 'Mbappé', difficulty: 'easy' },
  { category: 'Futebol', word: 'Flamengo', difficulty: 'easy' },
  { category: 'Futebol', word: 'Palmeiras', difficulty: 'easy' },
  { category: 'Futebol', word: 'Real Madrid', difficulty: 'easy' },
  { category: 'Futebol', word: 'Barcelona', difficulty: 'easy' },
  { category: 'Futebol', word: 'Copa do Mundo', difficulty: 'easy' },
  { category: 'Futebol', word: 'Árbitro', difficulty: 'easy' },
  { category: 'Futebol', word: 'Pênalti', difficulty: 'easy' },
  { category: 'Futebol', word: 'Impedimento', difficulty: 'medium' },
  { category: 'Futebol', word: 'Libertadores', difficulty: 'easy' },
  { category: 'Futebol', word: 'Maracanã', difficulty: 'easy' },
  { category: 'Futebol', word: 'Golaço', difficulty: 'easy' },
  { category: 'Futebol', word: 'Vasco da Gama', difficulty: 'easy' },
  { category: 'Futebol', word: 'Halad', difficulty: 'medium' },
  { category: 'Futebol', word: 'Chuteira', difficulty: 'easy' },

  // Animais
  { category: 'Animais', word: 'Leão', difficulty: 'easy' },
  { category: 'Animais', word: 'Girafa', difficulty: 'easy' },
  { category: 'Animais', word: 'Cachorro', difficulty: 'easy' },
  { category: 'Animais', word: 'Ornitorrinco', difficulty: 'medium' },
  { category: 'Animais', word: 'Elefante', difficulty: 'easy' },
  { category: 'Animais', word: 'Gato', difficulty: 'easy' },
  { category: 'Animais', word: 'Tubarão', difficulty: 'easy' },
  { category: 'Animais', word: 'Jacaré', difficulty: 'easy' },
  { category: 'Animais', word: 'Pinguim', difficulty: 'easy' },
  { category: 'Animais', word: 'Macaco', difficulty: 'easy' },
  { category: 'Animais', word: 'Tartaruga', difficulty: 'easy' },
  { category: 'Animais', word: 'Urso Polar', difficulty: 'medium' },
  { category: 'Animais', word: 'Cobra', difficulty: 'easy' },
  { category: 'Animais', word: 'Golfinho', difficulty: 'easy' },
  { category: 'Animais', word: 'Baleia', difficulty: 'easy' },
  { category: 'Animais', word: 'Cavalo', difficulty: 'easy' },
  { category: 'Animais', word: 'Coruja', difficulty: 'medium' },
  { category: 'Animais', word: 'Preguiça', difficulty: 'medium' },
  { category: 'Animais', word: 'Camaleão', difficulty: 'medium' },
  { category: 'Animais', word: 'Morcego', difficulty: 'medium' },

  // Objetos
  { category: 'Objetos', word: 'Guarda-chuva', difficulty: 'easy' },
  { category: 'Objetos', word: 'Garrafa', difficulty: 'easy' },
  { category: 'Objetos', word: 'Celular', difficulty: 'easy' },
  { category: 'Objetos', word: 'Óculos', difficulty: 'easy' },
  { category: 'Objetos', word: 'Televisão', difficulty: 'easy' },
  { category: 'Objetos', word: 'Geladeira', difficulty: 'easy' },
  { category: 'Objetos', word: 'Espelho', difficulty: 'easy' },
  { category: 'Objetos', word: 'Relógio', difficulty: 'easy' },
  { category: 'Objetos', word: 'Chave', difficulty: 'easy' },
  { category: 'Objetos', word: 'Caderno', difficulty: 'easy' },
  { category: 'Objetos', word: 'Computador', difficulty: 'easy' },
  { category: 'Objetos', word: 'Mochila', difficulty: 'easy' },
  { category: 'Objetos', word: 'Fone de Ouvido', difficulty: 'easy' },
  { category: 'Objetos', word: 'Martelo', difficulty: 'easy' },
  { category: 'Objetos', word: 'Microfone', difficulty: 'medium' },
  { category: 'Objetos', word: 'Travesseiro', difficulty: 'easy' },
  { category: 'Objetos', word: 'Sabonete', difficulty: 'easy' },
  { category: 'Objetos', word: 'Liquidificador', difficulty: 'medium' },
  { category: 'Objetos', word: 'Sapato', difficulty: 'easy' },
  { category: 'Objetos', word: 'Cadeira', difficulty: 'easy' },

  // Países
  { category: 'Países', word: 'Brasil', difficulty: 'easy' },
  { category: 'Países', word: 'Japão', difficulty: 'easy' },
  { category: 'Países', word: 'Itália', difficulty: 'easy' },
  { category: 'Países', word: 'Egito', difficulty: 'easy' },
  { category: 'Países', word: 'Estados Unidos', difficulty: 'easy' },
  { category: 'Países', word: 'França', difficulty: 'easy' },
  { category: 'Países', word: 'Alemanha', difficulty: 'easy' },
  { category: 'Países', word: 'Austrália', difficulty: 'easy' },
  { category: 'Países', word: 'Argentina', difficulty: 'easy' },
  { category: 'Países', word: 'Canadá', difficulty: 'easy' },
  { category: 'Países', word: 'China', difficulty: 'easy' },
  { category: 'Países', word: 'Portugal', difficulty: 'easy' },
  { category: 'Países', word: 'Inglaterra', difficulty: 'easy' },
  { category: 'Países', word: 'México', difficulty: 'easy' },
  { category: 'Países', word: 'Rússia', difficulty: 'easy' },
  { category: 'Países', word: 'África do Sul', difficulty: 'easy' },
  { category: 'Países', word: 'Grécia', difficulty: 'medium' },
  { category: 'Países', word: 'Suíça', difficulty: 'medium' },
  { category: 'Países', word: 'Índia', difficulty: 'easy' },
  { category: 'Países', word: 'Nova Zelândia', difficulty: 'medium' },

  // Marcas
  { category: 'Marcas', word: 'Nike', difficulty: 'easy' },
  { category: 'Marcas', word: 'Coca-Cola', difficulty: 'easy' },
  { category: 'Marcas', word: 'Apple', difficulty: 'easy' },
  { category: 'Marcas', word: 'McDonald\'s', difficulty: 'easy' },
  { category: 'Marcas', word: 'Samsung', difficulty: 'easy' },
  { category: 'Marcas', word: 'Adidas', difficulty: 'easy' },
  { category: 'Marcas', word: 'Google', difficulty: 'easy' },
  { category: 'Marcas', word: 'Netflix', difficulty: 'easy' },
  { category: 'Marcas', word: 'Sony', difficulty: 'easy' },
  { category: 'Marcas', word: 'Microsoft', difficulty: 'easy' },
  { category: 'Marcas', word: 'Toyota', difficulty: 'easy' },
  { category: 'Marcas', word: 'Disney', difficulty: 'easy' },
  { category: 'Marcas', word: 'Starbucks', difficulty: 'easy' },
  { category: 'Marcas', word: 'Ferrari', difficulty: 'easy' },
  { category: 'Marcas', word: 'BMW', difficulty: 'easy' },
  { category: 'Marcas', word: 'Puma', difficulty: 'easy' },
  { category: 'Marcas', word: 'Instagram', difficulty: 'easy' },
  { category: 'Marcas', word: 'Guaraná Antarctica', difficulty: 'medium' },
  { category: 'Marcas', word: 'Mercado Livre', difficulty: 'medium' },
  { category: 'Marcas', word: 'Burger King', difficulty: 'easy' }
];

import { databaseService } from '../../core/services/databaseService';
import type { QuemSouEuItem } from '../../core/services/databaseService';

export function getRandomWordsForPlayers(category: string, playerCount: number, excludedWords: string[]): string[] {
  const dbItems = databaseService.getItems<QuemSouEuItem>('quemsoueu');
  let pool = dbItems.map(item => ({
    category: item.category,
    word: item.word
  }));

  if (pool.length === 0) {
    // Fallback if localstorage is empty/cleared
    pool = WORDS_DATABASE;
  }
  
  if (category && category !== 'Aleatório') {
    pool = pool.filter(w => w.category === category);
  }
  
  // Exclude words that are already used in previous rounds
  let available = pool.filter(w => !excludedWords.includes(w.word));
  
  // If we ran out of unused words, fallback to the entire category pool
  if (available.length < playerCount) {
    available = pool;
  }
  
  // Shuffle pool
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  
  // Return unique words for each player
  return shuffled.slice(0, playerCount).map(w => w.word);
}
