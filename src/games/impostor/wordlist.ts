export interface WordEntry {
  word: string;
  hints: {
    easy: string;
    medium: string;
    hard: string;
  };
}

export const CATEGORIES: Record<string, WordEntry[]> = {
  'Objetos': [
    { word: 'Caminhão', hints: { easy: 'Carga', medium: 'Estrada', hard: 'Diesel' } },
    { word: 'Celular', hints: { easy: 'Chamada', medium: 'Tela', hard: 'Silencioso' } },
    { word: 'Relógio', hints: { easy: 'Horas', medium: 'Ponteiro', hard: 'Tic-tac' } },
    { word: 'Guarda-chuva', hints: { easy: 'Chuva', medium: 'Molhado', hard: 'Vento' } },
    { word: 'Cadeira', hints: { easy: 'Sentar', medium: 'Pernas', hard: 'Mesa' } }
  ],
  'Lugares': [
    { word: 'Praia', hints: { easy: 'Areia', medium: 'Onda', hard: 'Sal' } },
    { word: 'Aeroporto', hints: { easy: 'Avião', medium: 'Passaporte', hard: 'Portão' } },
    { word: 'Escola', hints: { easy: 'Aula', medium: 'Quadro', hard: 'Recreio' } },
    { word: 'Hospital', hints: { easy: 'Médico', medium: 'Remédio', hard: 'Maca' } },
    { word: 'Cinema', hints: { easy: 'Filme', medium: 'Pipoca', hard: 'Ingresso' } }
  ],
  'Celebridades': [
    { word: 'Neymar', hints: { easy: 'Futebol', medium: 'Menino', hard: 'Santos' } },
    { word: 'Anitta', hints: { easy: 'Canto', medium: 'Funk', hard: 'Larissa' } },
    { word: 'Faustão', hints: { easy: 'Domingão', medium: 'Churrasqueira', hard: 'Loco' } },
    { word: 'Sílvio Santos', hints: { easy: 'Aviãozinho', medium: 'Baú', hard: 'Jequiti' } }
  ],
  'Esportes': [
    { word: 'Futebol', hints: { easy: 'Bola', medium: 'Gol', hard: 'Trave' } },
    { word: 'Basquete', hints: { easy: 'Cesta', medium: 'Quadra', hard: 'Enterrada' } },
    { word: 'Natação', hints: { easy: 'Piscina', medium: 'Óculos', hard: 'Touca' } },
    { word: 'Tênis', hints: { easy: 'Raquete', medium: 'Rede', hard: 'Saibro' } }
  ],
  'Times Brasileiros': [
    { word: 'Flamengo', hints: { easy: 'Urubu', medium: 'Maracanã', hard: 'Nação' } },
    { word: 'Palmeiras', hints: { easy: 'Porco', medium: 'Verde', hard: 'Mundial' } },
    { word: 'Corinthians', hints: { easy: 'Gavião', medium: 'Fiel', hard: 'Itaquera' } },
    { word: 'São Paulo', hints: { easy: 'Morumbi', medium: 'Tricolor', hard: 'Soberano' } }
  ],
  'Times Internacionais': [
    { word: 'Real Madrid', hints: { easy: 'Espanha', medium: 'Branco', hard: 'Merengue' } },
    { word: 'Barcelona', hints: { easy: 'Catalunha', medium: 'Messi', hard: 'Camp Nou' } },
    { word: 'Manchester City', hints: { easy: 'Inglaterra', medium: 'Azul', hard: 'Guardiola' } },
    { word: 'Bayern de Munique', hints: { easy: 'Alemanha', medium: 'Bávaro', hard: 'Robben' } }
  ],
  'Jogadores Brasileiros': [
    { word: 'Vinícius Júnior', hints: { easy: 'Real Madrid', medium: 'Baila', hard: 'Flamengo' } },
    { word: 'Ronaldinho Gaúcho', hints: { easy: 'Bruxo', medium: 'Drible', hard: 'Rolê' } },
    { word: 'Pelé', hints: { easy: 'Rei', medium: 'Três Corações', hard: 'Milésimo' } },
    { word: 'Ronaldo Fenômeno', hints: { easy: 'Copa 2002', medium: 'Cascão', hard: 'Cruzeiro' } }
  ],
  'Jogadores Internacionais': [
    { word: 'Lionel Messi', hints: { easy: 'Argentina', medium: 'Barcelona', hard: 'ET' } },
    { word: 'Cristiano Ronaldo', hints: { easy: 'Portugal', medium: 'Robozão', hard: 'Siuuu' } },
    { word: 'Kylian Mbappé', hints: { easy: 'França', medium: 'Tartaruga', hard: 'Real Madrid' } },
    { word: 'Erling Haaland', hints: { easy: 'Noruega', medium: 'Cometa', hard: 'Manchester City' } }
  ],
  'Animais': [
    { word: 'Leão', hints: { easy: 'Juba', medium: 'Selva', hard: 'Rugido' } },
    { word: 'Gato', hints: { easy: 'Miau', medium: 'Fio', hard: 'Bigode' } },
    { word: 'Cachorro', hints: { easy: 'Latido', medium: 'Osso', hard: 'Coleira' } },
    { word: 'Girafa', hints: { easy: 'Pescoço', medium: 'Folha', hard: 'Manchas' } },
    { word: 'Tubarão', hints: { easy: 'Dente', medium: 'Oceano', hard: 'Guelra' } }
  ],
  'Comidas': [
    { word: 'Pizza', hints: { easy: 'Fatia', medium: 'Forno', hard: 'Orégano' } },
    { word: 'Hambúrguer', hints: { easy: 'Pão', medium: 'Carne', hard: 'Picles' } },
    { word: 'Feijoada', hints: { easy: 'Feijão', medium: 'Quarta-feira', hard: 'Farofa' } },
    { word: 'Sushi', hints: { easy: 'Arroz', medium: 'Alga', hard: 'Shoyu' } }
  ],
  'História': [
    { word: 'Descobrimento do Brasil', hints: { easy: 'Caravela', medium: 'Cabral', hard: 'Bahia' } },
    { word: 'Revolução Francesa', hints: { easy: 'Guilhotina', medium: 'Bastilha', hard: 'Igualdade' } },
    { word: 'Segunda Guerra Mundial', hints: { easy: 'Bomba', medium: 'Aliados', hard: 'Eixo' } }
  ],
  'Anos': [
    { word: '2000', hints: { easy: 'Bug', medium: 'Milênio', hard: 'Sydney' } },
    { word: '1994', hints: { easy: 'Tetra', medium: 'Senna', hard: 'Real' } },
    { word: '2014', hints: { easy: '7 a 1', medium: 'Copa do Brasil', hard: 'Dilma' } }
  ],
  'Filmes': [
    { word: 'Titanic', hints: { easy: 'Gelo', medium: 'Navio', hard: 'Violino' } },
    { word: 'Avatar', hints: { easy: 'Azul', medium: 'Pandora', hard: 'Cauda' } },
    { word: 'Vingadores', hints: { easy: 'Heróis', medium: 'Manopla', hard: 'Joias' } },
    { word: 'O Rei Leão', hints: { easy: 'Savana', medium: 'Simba', hard: 'Hiena' } }
  ],
  'Séries': [
    { word: 'Chaves', hints: { easy: 'Barril', medium: 'Vila', hard: 'Sanduíche' } },
    { word: 'Stranger Things', hints: { easy: 'Mundo Invertido', medium: 'Waffles', hard: 'Demogorgon' } },
    { word: 'Breaking Bad', hints: { easy: 'Química', medium: 'Deserto', hard: 'Trailer' } },
    { word: 'Game of Thrones', hints: { easy: 'Trono', medium: 'Dragão', hard: 'Muralha' } }
  ],
  'Tecnologia': [
    { word: 'Computador', hints: { easy: 'Teclado', medium: 'Processador', hard: 'Gabinete' } },
    { word: 'Internet', hints: { easy: 'Rede', medium: 'Wi-Fi', hard: 'Cabo' } },
    { word: 'Inteligência Artificial', hints: { easy: 'Robô', medium: 'Gemini', hard: 'Neuronal' } }
  ],
  'Profissões': [
    { word: 'Médico', hints: { easy: 'Estetoscópio', medium: 'Jaleco', hard: 'Receita' } },
    { word: 'Programador', hints: { easy: 'Código', medium: 'Bugs', hard: 'Café' } },
    { word: 'Professor', hints: { easy: 'Giz', medium: 'Prova', hard: 'Chamada' } },
    { word: 'Bombeiro', hints: { easy: 'Fogo', medium: 'Mangueira', hard: 'Sirene' } }
  ],
  'Países': [
    { word: 'Brasil', hints: { easy: 'Verde', medium: 'Samba', hard: 'Carnaval' } },
    { word: 'Estados Unidos', hints: { easy: 'Estátua', medium: 'Dólar', hard: 'Listras' } },
    { word: 'Japão', hints: { easy: 'Monte Fuji', medium: 'Sushis', hard: 'Sol' } },
    { word: 'Itália', hints: { easy: 'Massas', medium: 'Bota', hard: 'Coliseu' } }
  ]
};

import { databaseService } from '../../core/services/databaseService';
import type { ImpostorItem } from '../../core/services/databaseService';

export function getRandomWord(category: string): { word: string; hints: { easy: string; medium: string; hard: string } } {
  const allItems = databaseService.getItems<ImpostorItem>('impostor');
  
  // Group by category
  const categoriesMap: Record<string, ImpostorItem[]> = {};
  allItems.forEach(item => {
    if (!categoriesMap[item.category]) {
      categoriesMap[item.category] = [];
    }
    categoriesMap[item.category].push(item);
  });

  let selectedCategory = category;
  const availableCategories = Object.keys(categoriesMap);
  if (availableCategories.length === 0) {
    // Ultimate fallback to static list if localstorage is cleared
    const keys = Object.keys(CATEGORIES);
    selectedCategory = keys[Math.floor(Math.random() * keys.length)];
    const list = CATEGORIES[selectedCategory];
    return list[Math.floor(Math.random() * list.length)];
  }

  if (category === 'Aleatório' || !categoriesMap[category]) {
    selectedCategory = availableCategories[Math.floor(Math.random() * availableCategories.length)];
  }

  const list = categoriesMap[selectedCategory] || [];
  const chosen = list[Math.floor(Math.random() * list.length)];
  return {
    word: chosen.word,
    hints: {
      easy: chosen.easyHint,
      medium: chosen.mediumHint,
      hard: chosen.hardHint
    }
  };
}
