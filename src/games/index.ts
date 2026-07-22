import React from 'react';
import type { GameState } from '../core/services/syncService';
import { ImpostorGame } from './impostor';
import { EuDuvidoGame } from './euduvido';
import { QuemSouEuGame } from './quemsoueu';
import { EmojiQuizGame } from './emojiquiz';
import { QuizRoyaleGame } from './quizroyale';
import { ColorMatchGame } from './colormatch';
import { CamaleaoGame } from './camaleao';

export interface GameModule {
  id: string;
  name: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  coverImage: string;
  icon: string;
  GameComponent: React.ComponentType<{ state: GameState; playerId: string }>;
}

export const GAMES_REGISTRY: Record<string, GameModule> = {
  'impostor': {
    id: 'impostor',
    name: 'Jogo do Impostor',
    description: 'Descubra quem é o impostor que não sabe a palavra secreta!',
    minPlayers: 3,
    maxPlayers: 20,
    coverImage: '/images/1.png',
    icon: '🎩',
    GameComponent: ImpostorGame
  },
  'euduvido': {
    id: 'euduvido',
    name: 'Eu Duvido (Top 10)',
    description: 'Desafie seus amigos presencialmente a adivinhar as 10 respostas corretas!',
    minPlayers: 3,
    maxPlayers: 30,
    coverImage: '/images/2.png',
    icon: '🎲',
    GameComponent: EuDuvidoGame
  },
  'quemsoueu': {
    id: 'quemsoueu',
    name: 'Quem Sou Eu',
    description: 'Coloque o celular na testa e adivinhe sua palavra secreta com perguntas dos seus amigos!',
    minPlayers: 3,
    maxPlayers: 30,
    coverImage: '/images/3.png',
    icon: '👤',
    GameComponent: QuemSouEuGame
  },
  'emojiquiz': {
    id: 'emojiquiz',
    name: 'Emoji Quiz',
    description: 'Adivinhe qual palavra, filme ou marca está representada pelos emojis gigantes!',
    minPlayers: 3,
    maxPlayers: 30,
    coverImage: '/images/4.png',
    icon: '🧩',
    GameComponent: EmojiQuizGame
  },
  'quizroyale': {
    id: 'quizroyale',
    name: 'Quiz Royale',
    description: 'Responda rápido e compita contra seus amigos para ver quem domina o ranking!',
    minPlayers: 3,
    maxPlayers: 30,
    coverImage: '/images/5.png',
    icon: '👑',
    GameComponent: QuizRoyaleGame
  },
  'colormatch': {
    id: 'colormatch',
    name: 'Color Match',
    description: 'Reproduza a cor descrita usando controles de matiz, saturação e luminosidade!',
    minPlayers: 2,
    maxPlayers: 20,
    coverImage: '/images/6.png',
    icon: '🎨',
    GameComponent: ColorMatchGame
  },
  'camaleao': {
    id: 'camaleao',
    name: 'Camaleão',
    description: 'Encontre o jogador que tem o contexto diferente antes que ele se misture!',
    minPlayers: 3,
    maxPlayers: 20,
    coverImage: '/images/7.png',
    icon: '🦎',
    GameComponent: CamaleaoGame
  }
};
