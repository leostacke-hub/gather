export interface CamaleaoChallenge {
  category: string;
  original: string;
  chameleon: string;
}

export const CAMALEAO_DATABASE: CamaleaoChallenge[] = [
  // Lugares
  { category: 'Lugares', original: 'Melhor lugar para casar.', chameleon: 'Melhor lugar para tirar férias.' },
  { category: 'Lugares', original: 'Lugar onde as pessoas sussurram.', chameleon: 'Lugar onde as pessoas estudam.' },
  { category: 'Lugares', original: 'Lugar que tem cheiro de pipoca.', chameleon: 'Lugar que tem tela gigante.' },
  { category: 'Lugares', original: 'Lugar para ir quando está doente.', chameleon: 'Lugar para ir comprar remédio.' },
  { category: 'Lugares', original: 'Lugar onde se compra livros.', chameleon: 'Lugar onde se estuda na faculdade.' },
  
  // Objetos
  { category: 'Objetos', original: 'Objeto indispensável em um banheiro.', chameleon: 'Objeto indispensável em uma cozinha.' },
  { category: 'Objetos', original: 'Objeto indispensável em um escritório.', chameleon: 'Objeto indispensável em uma mochila de estudante.' },
  { category: 'Objetos', original: 'Objeto usado para limpar a casa.', chameleon: 'Objeto usado para recolher lixo.' },
  { category: 'Objetos', original: 'Objeto que usamos para ver as horas.', chameleon: 'Objeto que usamos para acordar cedo.' },
  { category: 'Objetos', original: 'Objeto usado para escrever.', chameleon: 'Objeto usado para desenhar.' },

  // Comida
  { category: 'Comida', original: 'Comida perfeita para um café da manhã.', chameleon: 'Comida perfeita para um lanche da tarde.' },
  { category: 'Comida', original: 'Comida ideal para um churrasco.', chameleon: 'Comida ideal para um piquenique.' },
  { category: 'Comida', original: 'Sobremesa favorita em um aniversário.', chameleon: 'Sobremesa gelada para um dia de calor.' },
  { category: 'Comida', original: 'Comida que se come com as mãos.', chameleon: 'Comida rápida comprada em um drive-thru.' },
  { category: 'Comida', original: 'Comida perfeita para um dia frio.', chameleon: 'Comida perfeita para comer assistindo a um filme.' },

  // Filmes
  { category: 'Filmes', original: 'Filme que se passa no espaço sideral.', chameleon: 'Filme que envolve robôs do futuro.' },
  { category: 'Filmes', original: 'Filme clássico de terror com monstros.', chameleon: 'Filme de suspense em uma casa mal-assombrada.' },
  { category: 'Filmes', original: 'Filme sobre super-heróis salvando o mundo.', chameleon: 'Filme de ação com muitas explosões.' },
  { category: 'Filmes', original: 'Desenho animado sobre animais falantes.', chameleon: 'Filme da Disney com princesas e magia.' },
  { category: 'Filmes', original: 'Filme de drama que faz chorar.', chameleon: 'Filme baseado em uma história real emocionante.' },

  // Profissões
  { category: 'Profissões', original: 'Profissão que usa estetoscópio.', chameleon: 'Profissão que trabalha em um hospital.' },
  { category: 'Profissões', original: 'Profissão que passa muito tempo programando.', chameleon: 'Profissão que analisa dados em computadores.' },
  { category: 'Profissões', original: 'Profissão que ensina crianças na escola.', chameleon: 'Profissão que escreve livros didáticos.' },
  { category: 'Profissões', original: 'Profissão que cozinha em restaurantes famosos.', chameleon: 'Profissão que prepara bolos e doces.' },
  { category: 'Profissões', original: 'Profissão que combate incêndios e ajuda pessoas.', chameleon: 'Profissão que dirige ambulâncias socorrendo feridos.' },

  // Animais
  { category: 'Animais', original: 'Animal de estimação mais comum em apartamentos.', chameleon: 'Animal pequeno que gosta de brincar com novelo de lã.' },
  { category: 'Animais', original: 'Animal selvagem conhecido como rei da selva.', chameleon: 'Grande felino que vive em grupos na savana.' },
  { category: 'Animais', original: 'Animal com pescoço extremamente longo.', chameleon: 'Animal alto que come folhas no topo das árvores.' },
  { category: 'Animais', original: 'Animal aquático com dentes muito afiados.', chameleon: 'Predador dos oceanos que as pessoas têm medo.' },
  { category: 'Animais', original: 'Animal que produz mel em colmeias.', chameleon: 'Inseto voador listrado de amarelo e preto.' },

  // Relacionamentos
  { category: 'Relacionamentos', original: 'Presente clássico de Dia dos Namorados.', chameleon: 'Presente romântico para pedir desculpas.' },
  { category: 'Relacionamentos', original: 'Lugar perfeito para um primeiro encontro.', chameleon: 'Lugar romântico para comemorar aniversário de namoro.' },
  { category: 'Relacionamentos', original: 'Assunto que costuma gerar discussões em casais.', chameleon: 'Assunto difícil de conversar no início de uma relação.' },
  { category: 'Relacionamentos', original: 'Atitude que demonstra carinho no dia a dia.', chameleon: 'Surpresa fofa feita para agradar o parceiro.' },
  { category: 'Relacionamentos', original: 'Maneira comum de conhecer novas pessoas hoje.', chameleon: 'Aplicativo de celular para fazer amigos ou namorar.' },

  // Viagem
  { category: 'Viagem', original: 'Item indispensável em uma mala de praia.', chameleon: 'Item indispensável em uma mala de piscina.' },
  { category: 'Viagem', original: 'Meio de transporte mais rápido para viajar.', chameleon: 'Meio de transporte usado para viagens internacionais.' },
  { category: 'Viagem', original: 'Cidade europeia famosa pela Torre Eiffel.', chameleon: 'Cidade romântica mais visitada por casais.' },
  { category: 'Viagem', original: 'Lugar para se hospedar pagando pouco.', chameleon: 'Lugar compartilhado para mochileiros dormirem.' },
  { category: 'Viagem', original: 'Atividade turística muito comum em cidades históricas.', chameleon: 'Passeio guiado para conhecer monumentos famosos.' }
];

export const CAMALEAO_CATEGORIES = [
  'Lugares',
  'Objetos',
  'Comida',
  'Filmes',
  'Profissões',
  'Animais',
  'Relacionamentos',
  'Viagem',
  'Aleatório'
];

import { databaseService } from '../../core/services/databaseService';
import type { CamaleaoItem } from '../../core/services/databaseService';

export function getRandomCamaleaoChallenge(category: string, used: string[] = []): CamaleaoChallenge {
  const dbItems = databaseService.getItems<CamaleaoItem>('camaleao');
  let filtered: CamaleaoChallenge[] = dbItems.map(item => ({
    category: item.category,
    original: item.original,
    chameleon: item.chameleon
  }));

  if (filtered.length === 0) {
    // Fallback if localstorage is empty/cleared
    filtered = CAMALEAO_DATABASE;
  }
  
  if (category && category !== 'Aleatório') {
    filtered = filtered.filter(c => c.category === category);
  }
  
  // If category filter results in empty (safety check), fallback
  if (filtered.length === 0) {
    filtered = CAMALEAO_DATABASE;
  }
  
  // Try to find one not used yet
  const unused = filtered.filter(c => !used.includes(c.original));
  const pool = unused.length > 0 ? unused : filtered;
  
  return pool[Math.floor(Math.random() * pool.length)];
}
