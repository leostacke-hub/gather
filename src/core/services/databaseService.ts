import { CATEGORIES as IMPOSTOR_DEFAULTS } from '../../games/impostor/wordlist';
import { WORDS_DATABASE as QUEMSOUEU_DEFAULTS } from '../../games/quemsoueu/words';
import { CHALLENGES_DATABASE as EMOJIQUIZ_DEFAULTS } from '../../games/emojiquiz/challenges';
import { QUESTIONS_DATABASE as QUIZROYALE_DEFAULTS } from '../../games/quizroyale/questions';
import { CAMALEAO_DATABASE as CAMALEAO_DEFAULTS } from '../../games/camaleao/database';
import { CHALLENGES_DATABASE as EUDUVIDO_DEFAULTS } from '../../games/euduvido/challenges';

// Type definitions
export interface ImpostorItem {
  id: string;
  word: string;
  category: string;
  easyHint: string;
  mediumHint: string;
  hardHint: string;
}

export interface QuemSouEuItem {
  id: string;
  word: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  image?: string;
  description?: string;
}

export interface EmojiQuizItem {
  id: string;
  category: string;
  emojis: string;
  answer: string;
  acceptedAnswers: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizRoyaleItem {
  id: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export interface StopItem {
  id: string;
  category: string;
  order: number;
  active: boolean;
}

export interface CamaleaoItem {
  id: string;
  category: string;
  original: string;
  chameleon: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface EuDuvidoItem {
  id: string;
  category: string;
  question: string;
  ranking: string[]; // 10 answers
}

export interface ColorMatchConfig {
  minDifference: number;
  freeMode: boolean;
  forbiddenMode: boolean;
  defaultTime: number;
  defaultRounds: number;
}

export interface AdminAccount {
  name: string;
  nickname: string;
  email: string;
  avatar: string;
}

class DatabaseService {
  private isInitialized = false;

  initialize() {
    if (this.isInitialized) return;

    // Impostor init
    if (!localStorage.getItem('db_impostor')) {
      const list: ImpostorItem[] = [];
      let count = 1;
      Object.entries(IMPOSTOR_DEFAULTS).forEach(([cat, items]) => {
        items.forEach(item => {
          list.push({
            id: `imp_${count++}`,
            word: item.word,
            category: cat,
            easyHint: item.hints.easy,
            mediumHint: item.hints.medium,
            hardHint: item.hints.hard
          });
        });
      });
      localStorage.setItem('db_impostor', JSON.stringify(list));
    }

    // Quem Sou Eu init
    if (!localStorage.getItem('db_quemsoueu')) {
      const list: QuemSouEuItem[] = QUEMSOUEU_DEFAULTS.map((item, idx) => ({
        id: `qse_${idx + 1}`,
        word: item.word,
        category: item.category,
        difficulty: item.difficulty
      }));
      localStorage.setItem('db_quemsoueu', JSON.stringify(list));
    }

    // Emoji Quiz init
    if (!localStorage.getItem('db_emojiquiz')) {
      const list: EmojiQuizItem[] = EMOJIQUIZ_DEFAULTS.map((item, idx) => ({
        id: item.id || `emj_${idx + 1}`,
        category: item.category,
        emojis: item.emojis,
        answer: item.answer,
        acceptedAnswers: item.acceptedAnswers || [item.answer.toLowerCase()],
        difficulty: item.difficulty || 'medium'
      }));
      localStorage.setItem('db_emojiquiz', JSON.stringify(list));
    }

    // Quiz Royale init
    if (!localStorage.getItem('db_quizroyale')) {
      const list: QuizRoyaleItem[] = QUIZROYALE_DEFAULTS.map((item, idx) => ({
        id: item.id || `qz_${idx + 1}`,
        category: item.category,
        difficulty: item.difficulty || 'medium',
        question: item.question,
        optionA: item.options.A,
        optionB: item.options.B,
        optionC: item.options.C,
        optionD: item.options.D,
        correctOption: item.correctOption
      }));
      localStorage.setItem('db_quizroyale', JSON.stringify(list));
    }

    // Stop Categories init
    if (!localStorage.getItem('db_stop')) {
      const defaultCategories = ['Animal', 'Cidade', 'Objeto', 'Marca', 'Comida', 'Profissão', 'Minha Sogra é...', 'Filme', 'Cor', 'Nome'];
      const list: StopItem[] = defaultCategories.map((cat, idx) => ({
        id: `stp_${idx + 1}`,
        category: cat,
        order: idx + 1,
        active: true
      }));
      localStorage.setItem('db_stop', JSON.stringify(list));
    }

    // Camaleão init
    if (!localStorage.getItem('db_camaleao')) {
      const list: CamaleaoItem[] = CAMALEAO_DEFAULTS.map((item, idx) => ({
        id: `cam_${idx + 1}`,
        category: item.category,
        original: item.original,
        chameleon: item.chameleon,
        difficulty: 'medium'
      }));
      localStorage.setItem('db_camaleao', JSON.stringify(list));
    }

    // Eu Duvido init
    if (!localStorage.getItem('db_euduvido')) {
      const list: EuDuvidoItem[] = EUDUVIDO_DEFAULTS.map((item, idx) => ({
        id: `ed_${idx + 1}`,
        category: item.category,
        question: item.question,
        ranking: item.ranking
      }));
      localStorage.setItem('db_euduvido', JSON.stringify(list));
    }

    // Color Match Config init
    if (!localStorage.getItem('config_colormatch')) {
      const config: ColorMatchConfig = {
        minDifference: 5,
        freeMode: true,
        forbiddenMode: false,
        defaultTime: 30,
        defaultRounds: 5
      };
      localStorage.setItem('config_colormatch', JSON.stringify(config));
    }

    // Admin Account init
    if (!localStorage.getItem('admin_account')) {
      const acc: AdminAccount = {
        name: 'Administrador Gather',
        nickname: 'Admin',
        email: 'admin@gather.com.br',
        avatar: '🐱'
      };
      localStorage.setItem('admin_account', JSON.stringify(acc));
    }

    this.isInitialized = true;
  }

  // --- CRUD API ---

  getItems<T>(gameId: string): T[] {
    this.initialize();
    const data = localStorage.getItem(`db_${gameId}`);
    return data ? JSON.parse(data) : [];
  }

  saveItems<T>(gameId: string, items: T[]) {
    this.initialize();
    localStorage.setItem(`db_${gameId}`, JSON.stringify(items));
  }

  addItem<T extends { id: string }>(gameId: string, item: Omit<T, 'id'>): T {
    const items = this.getItems<T>(gameId);
    const prefix = gameId.substring(0, 3);
    const newId = `${prefix}_${Date.now()}`;
    const newItem = { ...item, id: newId } as unknown as T;
    items.push(newItem);
    this.saveItems(gameId, items);
    return newItem;
  }

  updateItem<T extends { id: string }>(gameId: string, id: string, updatedItem: Partial<T>): boolean {
    const items = this.getItems<T>(gameId);
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) return false;
    items[idx] = { ...items[idx], ...updatedItem };
    this.saveItems(gameId, items);
    return true;
  }

  deleteItem<T extends { id: string }>(gameId: string, id: string): boolean {
    const items = this.getItems<T>(gameId);
    const filtered = items.filter(item => item.id !== id);
    if (filtered.length === items.length) return false;
    this.saveItems(gameId, filtered);
    return true;
  }

  // --- Account & Color Match Config ---

  getAccount(): AdminAccount {
    this.initialize();
    return JSON.parse(localStorage.getItem('admin_account') || '{}');
  }

  updateAccount(acc: Partial<AdminAccount>) {
    const current = this.getAccount();
    localStorage.setItem('admin_account', JSON.stringify({ ...current, ...acc }));
  }

  getColorMatchConfig(): ColorMatchConfig {
    this.initialize();
    return JSON.parse(localStorage.getItem('config_colormatch') || '{}');
  }

  updateColorMatchConfig(conf: Partial<ColorMatchConfig>) {
    const current = this.getColorMatchConfig();
    localStorage.setItem('config_colormatch', JSON.stringify({ ...current, ...conf }));
  }

  // --- Statistics ---

  getDashboardStats() {
    this.initialize();
    const impostor = this.getItems<ImpostorItem>('impostor');
    const quemsoueu = this.getItems<QuemSouEuItem>('quemsoueu');
    const emojiquiz = this.getItems<EmojiQuizItem>('emojiquiz');
    const quizroyale = this.getItems<QuizRoyaleItem>('quizroyale');
    const stop = this.getItems<StopItem>('stop');
    const camaleao = this.getItems<CamaleaoItem>('camaleao');
    const euduvido = this.getItems<EuDuvidoItem>('euduvido');

    // Calculate unique categories
    const categories = new Set<string>();
    impostor.forEach(i => categories.add(i.category));
    quemsoueu.forEach(i => categories.add(i.category));
    emojiquiz.forEach(i => categories.add(i.category));
    quizroyale.forEach(i => categories.add(i.category));
    stop.forEach(i => categories.add(i.category));
    camaleao.forEach(i => categories.add(i.category));
    euduvido.forEach(i => categories.add(i.category));

    return {
      totalGames: 8,
      totalCategories: categories.size,
      totalWords: impostor.length + quemsoueu.length,
      totalEmojis: emojiquiz.length,
      totalQuestions: quizroyale.length,
      totalPhrases: camaleao.length,
      totalRankings: euduvido.length,
      totalUsers: 1, // local admin
      totalMatches: Number(localStorage.getItem('stats_matches_played') || '142')
    };
  }

  // --- Import / Export ---

  exportData(gameId: string, format: 'json' | 'csv'): string {
    const items = this.getItems<any>(gameId);
    if (format === 'json') {
      return JSON.stringify(items, null, 2);
    }

    if (items.length === 0) return '';
    const headers = Object.keys(items[0]);
    const csvRows = [headers.join(',')];

    items.forEach((item: any) => {
      const values = headers.map(header => {
        let val = item[header];
        if (Array.isArray(val)) {
          // Serialize arrays with semicolon separation
          val = val.join(';');
        }
        const escaped = ('' + (val !== undefined && val !== null ? val : '')).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    });

    return csvRows.join('\n');
  }

  importData(gameId: string, format: 'json' | 'csv', content: string): { successCount: number; error?: string } {
    try {
      let parsedItems: any[] = [];

      if (format === 'json') {
        parsedItems = JSON.parse(content);
        if (!Array.isArray(parsedItems)) throw new Error('O JSON deve ser uma lista de itens.');
      } else {
        // Parse CSV simply
        const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
        if (lines.length <= 1) throw new Error('CSV vazio ou sem cabeçalhos.');

        const headers = lines[0].split(',').map(h => h.replace(/^["']|["']$/g, '').trim());
        
        for (let i = 1; i < lines.length; i++) {
          const row: any = {};
          // Match commas outside of double quotes
          const matches = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || lines[i].split(',');
          
          headers.forEach((header, index) => {
            let val = matches[index] ? matches[index].replace(/^["']|["']$/g, '').replace(/""/g, '"').trim() : '';
            
            // Re-convert arrays if semicolon separated
            if (header === 'ranking' || header === 'acceptedAnswers') {
              row[header] = val ? val.split(';') : [];
            } else if (header === 'order') {
              row[header] = parseInt(val) || 0;
            } else if (header === 'active') {
              row[header] = val.toLowerCase() === 'true';
            } else {
              row[header] = val;
            }
          });
          parsedItems.push(row);
        }
      }

      // Add imported items to database
      const currentItems = this.getItems<any>(gameId);
      const prefix = gameId.substring(0, 3);
      let successCount = 0;

      parsedItems.forEach(item => {
        // Skip empty lines/items
        if (Object.keys(item).length === 0) return;
        
        const newId = `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
        const newItem = { ...item, id: newId };
        currentItems.push(newItem);
        successCount++;
      });

      this.saveItems(gameId, currentItems);
      return { successCount };
    } catch (e: any) {
      return { successCount: 0, error: e.message };
    }
  }
}

export const databaseService = new DatabaseService();
export default databaseService;
