import React, { useState, useMemo } from 'react';
import {
  Plus, Search, Trash2, Edit, ArrowLeft, Upload, Check, AlertCircle, ChevronRight
} from 'lucide-react';
import { databaseService } from '../../core/services/databaseService';
import type { ColorMatchConfig, AdminAccount } from '../../core/services/databaseService';
import { PlayerAvatar } from '../../components/PlayerAvatar';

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

export const AdminPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  // Navigation stack style screen state
  const [screen, setScreen] = useState<'home' | 'account' | 'settings' | 'games' | 'game_manage' | 'game_form' | 'import'>('home');
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);

  // States for general admin UI
  const [account, setAccount] = useState<AdminAccount>(() => databaseService.getAccount());
  const [colorMatchConfig, setColorMatchConfig] = useState<ColorMatchConfig>(() => databaseService.getColorMatchConfig());

  // Search & filter states for tables
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [difficultyFilter, setDifficultyFilter] = useState('Todas');

  // CRUD states
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Toast / Feedback State
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Import states
  const [importFormat, setImportFormat] = useState<'json' | 'csv'>('json');
  const [importData, setImportData] = useState('');

  // Form states for items
  const [formFields, setFormFields] = useState<any>({});

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    databaseService.updateAccount(account);
    showFeedback('success', 'Perfil atualizado com sucesso!');
    setScreen('home');
  };

  const handleSaveColorMatch = (e: React.FormEvent) => {
    e.preventDefault();
    databaseService.updateColorMatchConfig(colorMatchConfig);
    showFeedback('success', 'Configurações de Color Match salvas!');
    setScreen('games');
  };

  // Get items list for current selected game
  const currentItems = useMemo(() => {
    if (!selectedGameId) return [];
    return databaseService.getItems<any>(selectedGameId);
  }, [selectedGameId, screen, isDeleteModalOpen]);

  // Extract all categories in use for filtering
  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    currentItems.forEach((item: any) => {
      if (item.category) cats.add(item.category);
    });
    return ['Todas', ...Array.from(cats)];
  }, [currentItems]);

  // Filtered and searched items
  const filteredItems = useMemo(() => {
    let result = currentItems;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((item: any) => {
        return (
          (item.word && item.word.toLowerCase().includes(term)) ||
          (item.question && item.question.toLowerCase().includes(term)) ||
          (item.category && item.category.toLowerCase().includes(term)) ||
          (item.emojis && item.emojis.toLowerCase().includes(term)) ||
          (item.answer && item.answer.toLowerCase().includes(term)) ||
          (item.original && item.original.toLowerCase().includes(term)) ||
          (item.chameleon && item.chameleon.toLowerCase().includes(term))
        );
      });
    }

    if (categoryFilter !== 'Todas') {
      result = result.filter((item: any) => item.category === categoryFilter);
    }

    if (difficultyFilter !== 'Todas') {
      result = result.filter((item: any) => item.difficulty === difficultyFilter);
    }

    // Default sorting for stop category
    if (selectedGameId === 'stop') {
      result = [...result].sort((a, b) => (a.order || 0) - (b.order || 0));
    }

    return result;
  }, [currentItems, searchTerm, categoryFilter, difficultyFilter, selectedGameId]);

  // Open add/edit item form page
  const openAddEditForm = (item: any = null) => {
    setEditingItem(item);
    if (item) {
      setFormFields({ ...item });
    } else {
      // Default empty structures depending on game
      const defaults: any = {};
      if (selectedGameId === 'impostor') {
        defaults.word = '';
        defaults.category = 'Objetos';
        defaults.easyHint = '';
        defaults.mediumHint = '';
        defaults.hardHint = '';
      } else if (selectedGameId === 'quemsoueu') {
        defaults.word = '';
        defaults.category = 'Personagens';
        defaults.difficulty = 'easy';
        defaults.description = '';
      } else if (selectedGameId === 'emojiquiz') {
        defaults.category = 'Filmes';
        defaults.emojis = '';
        defaults.answer = '';
        defaults.acceptedAnswersStr = '';
        defaults.difficulty = 'medium';
      } else if (selectedGameId === 'quizroyale') {
        defaults.category = 'Conhecimentos Gerais';
        defaults.difficulty = 'medium';
        defaults.question = '';
        defaults.optionA = '';
        defaults.optionB = '';
        defaults.optionC = '';
        defaults.optionD = '';
        defaults.correctOption = 'A';
      } else if (selectedGameId === 'stop') {
        defaults.category = '';
        defaults.order = currentItems.length + 1;
        defaults.active = true;
      } else if (selectedGameId === 'camaleao') {
        defaults.category = 'Lugares';
        defaults.original = '';
        defaults.chameleon = '';
        defaults.difficulty = 'medium';
      } else if (selectedGameId === 'euduvido') {
        defaults.category = 'Videogames';
        defaults.question = '';
        defaults.rankingStr = '';
      }
      setFormFields(defaults);
    }
    setScreen('game_form');
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGameId) return;

    const payload = { ...formFields };
    
    // Custom transformations
    if (selectedGameId === 'emojiquiz') {
      const acceptedList = payload.acceptedAnswersStr
        ? payload.acceptedAnswersStr.split(',').map((x: string) => x.trim().toLowerCase())
        : [payload.answer.toLowerCase()];
      payload.acceptedAnswers = [payload.answer.toLowerCase(), ...acceptedList];
      delete payload.acceptedAnswersStr;
    } else if (selectedGameId === 'euduvido') {
      payload.ranking = payload.rankingStr
        ? payload.rankingStr.split('\n').map((x: string) => x.trim()).filter((x: string) => x !== '')
        : [];
      // Fill or truncate to exactly 10
      while (payload.ranking.length < 10) payload.ranking.push('');
      payload.ranking = payload.ranking.slice(0, 10);
      delete payload.rankingStr;
    } else if (selectedGameId === 'stop') {
      payload.order = parseInt(payload.order) || 1;
    }

    if (editingItem) {
      databaseService.updateItem(selectedGameId, editingItem.id, payload);
      showFeedback('success', 'Registro atualizado!');
    } else {
      databaseService.addItem(selectedGameId, payload);
      showFeedback('success', 'Registro adicionado!');
    }

    setScreen('game_manage');
  };

  const handleDeleteItem = () => {
    if (!selectedGameId || !deletingItemId) return;
    databaseService.deleteItem(selectedGameId, deletingItemId);
    showFeedback('success', 'Registro excluído com sucesso.');
    setIsDeleteModalOpen(false);
    setDeletingItemId(null);
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGameId || !importData.trim()) return;

    const res = databaseService.importData(selectedGameId, importFormat, importData);
    if (res.error) {
      showFeedback('error', `Falha: ${res.error}`);
    } else {
      showFeedback('success', `${res.successCount} itens importados!`);
      setImportData('');
      setScreen('game_manage');
    }
  };

  const handleExport = (format: 'json' | 'csv') => {
    if (!selectedGameId) return;
    const content = databaseService.exportData(selectedGameId, format);
    const mime = format === 'json' ? 'application/json' : 'text/csv';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `export_${selectedGameId}_${Date.now()}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    showFeedback('success', 'Exportação concluída!');
  };

  const gamesList = [
    { id: 'impostor', name: '🎩 Jogo do Impostor', desc: 'Categorias, palavras e dicas.' },
    { id: 'quemsoueu', name: '👤 Quem Sou Eu', desc: 'Categorias e personagens.' },
    { id: 'emojiquiz', name: '🧩 Emoji Quiz', desc: 'Perguntas e respostas.' },
    { id: 'quizroyale', name: '🏆 Quiz Royale', desc: 'Perguntas.' },
    { id: 'stop', name: '📝 Stop Multiplayer', desc: 'Categorias.' },
    { id: 'camaleao', name: '🎭 Camaleão', desc: 'Frases.' },
    { id: 'euduvido', name: '🥇 Eu Duvido', desc: 'Perguntas Top 10.' },
    { id: 'colormatch', name: '🎨 Color Match', desc: 'Configurações.' }
  ];

  return (
    <div style={adminStyles.layout}>
      {/* Toast Feedback */}
      {feedback && (
        <div style={{
          ...adminStyles.toast,
          background: feedback.type === 'success' ? '#06d6a0' : '#ef476f'
        }}>
          {feedback.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.message}</span>
        </div>
      )}

      <div style={adminStyles.container}>
        {/* ==================== HOME SCREEN ==================== */}
        {screen === 'home' && (
          <div style={adminStyles.viewContainer}>
            {/* Header */}
            <div style={adminStyles.header}>
              <button onClick={onClose} style={adminStyles.backBtnRound}>
                <ArrowLeft size={20} />
              </button>
              <h2 style={adminStyles.viewTitle}>Painel Admin</h2>
              <div style={{ width: '40px' }} /> {/* Spacer to balance */}
            </div>

            {/* Profile Bar */}
            <div style={adminStyles.profileBar} className="glass-panel">
              <PlayerAvatar avatar={account.avatar} size="46px" />
              <div>
                <h4 style={{ color: 'white', fontSize: '1rem', fontWeight: '900', margin: 0 }}>{account.name}</h4>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{account.email}</span>
              </div>
            </div>

            {/* Menu Stack */}
            <div style={adminStyles.menuStack}>
              <div onClick={() => setScreen('account')} style={adminStyles.menuCard} className="glass-panel">
                <div style={adminStyles.menuCardInfo}>
                  <span style={adminStyles.menuCardIcon}>👤</span>
                  <div>
                    <h3 style={adminStyles.menuCardTitle}>Conta</h3>
                    <p style={adminStyles.menuCardDesc}>Gerenciar perfil, email e avatar.</p>
                  </div>
                </div>
                <ChevronRight size={20} color="var(--text-muted)" />
              </div>

              <div onClick={() => setScreen('games')} style={adminStyles.menuCard} className="glass-panel">
                <div style={adminStyles.menuCardInfo}>
                  <span style={adminStyles.menuCardIcon}>🎮</span>
                  <div>
                    <h3 style={adminStyles.menuCardTitle}>Jogos</h3>
                    <p style={adminStyles.menuCardDesc}>Gerenciar conteúdos dos jogos.</p>
                  </div>
                </div>
                <ChevronRight size={20} color="var(--text-muted)" />
              </div>

              <div onClick={() => setScreen('settings')} style={adminStyles.menuCard} className="glass-panel">
                <div style={adminStyles.menuCardInfo}>
                  <span style={adminStyles.menuCardIcon}>⚙️</span>
                  <div>
                    <h3 style={adminStyles.menuCardTitle}>Configurações</h3>
                    <p style={adminStyles.menuCardDesc}>Configurações gerais do sistema.</p>
                  </div>
                </div>
                <ChevronRight size={20} color="var(--text-muted)" />
              </div>

              <div style={{ ...adminStyles.menuCard, opacity: 0.5, cursor: 'not-allowed' }} className="glass-panel">
                <div style={adminStyles.menuCardInfo}>
                  <span style={adminStyles.menuCardIcon}>📊</span>
                  <div>
                    <h3 style={adminStyles.menuCardTitle}>Estatísticas</h3>
                    <p style={adminStyles.menuCardDesc}>(Brevemente)</p>
                  </div>
                </div>
              </div>

              <div style={{ ...adminStyles.menuCard, opacity: 0.5, cursor: 'not-allowed' }} className="glass-panel">
                <div style={adminStyles.menuCardInfo}>
                  <span style={adminStyles.menuCardIcon}>👥</span>
                  <div>
                    <h3 style={adminStyles.menuCardTitle}>Usuários</h3>
                    <p style={adminStyles.menuCardDesc}>(Brevemente)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== ACCOUNT SCREEN ==================== */}
        {screen === 'account' && (
          <div style={adminStyles.viewContainer}>
            <div style={adminStyles.header}>
              <button onClick={() => setScreen('home')} style={adminStyles.backBtnRound}>
                <ArrowLeft size={20} />
              </button>
              <h2 style={adminStyles.viewTitle}>Minha Conta</h2>
              <div style={{ width: '40px' }} />
            </div>

            <form onSubmit={handleSaveAccount} className="glass-panel" style={adminStyles.formContainer}>
              <div style={adminStyles.avatarSection}>
                <PlayerAvatar avatar={account.avatar} size="80px" />
                <label style={adminStyles.formLabel}>Escolher Avatar</label>
                <div style={adminStyles.avatarGrid}>
                  {AVATARS.map(av => (
                    <span
                      key={av}
                      onClick={() => setAccount({ ...account, avatar: av })}
                      style={{
                        ...adminStyles.avatarOption,
                        background: account.avatar === av ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                        border: account.avatar === av ? '1.5px solid white' : '1.5px solid transparent',
                        padding: 0,
                        overflow: 'hidden'
                      }}
                    >
                      <PlayerAvatar avatar={av} size="100%" />
                    </span>
                  ))}
                </div>
              </div>

              <div className="input-group">
                <label style={adminStyles.formLabel}>Nome Completo</label>
                <input
                  type="text"
                  value={account.name}
                  onChange={e => setAccount({ ...account, name: e.target.value })}
                  className="input-premium"
                  required
                />
              </div>

              <div className="input-group">
                <label style={adminStyles.formLabel}>Apelido</label>
                <input
                  type="text"
                  value={account.nickname}
                  onChange={e => setAccount({ ...account, nickname: e.target.value })}
                  className="input-premium"
                  required
                />
              </div>

              <div className="input-group">
                <label style={adminStyles.formLabel}>E-mail</label>
                <input
                  type="email"
                  value={account.email}
                  onChange={e => setAccount({ ...account, email: e.target.value })}
                  className="input-premium"
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={adminStyles.submitBtn}>
                Salvar Perfil
              </button>
            </form>
          </div>
        )}

        {/* ==================== SETTINGS SCREEN ==================== */}
        {screen === 'settings' && (
          <div style={adminStyles.viewContainer}>
            <div style={adminStyles.header}>
              <button onClick={() => setScreen('home')} style={adminStyles.backBtnRound}>
                <ArrowLeft size={20} />
              </button>
              <h2 style={adminStyles.viewTitle}>Preferências</h2>
              <div style={{ width: '40px' }} />
            </div>

            <div className="glass-panel" style={adminStyles.formContainer}>
              <h3 style={{ color: 'white', fontSize: '1.1rem', fontWeight: '900', marginTop: 0, marginBottom: '16px' }}>Opções Gerais</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <label style={adminStyles.checkboxLabel}>
                  <input type="checkbox" defaultChecked style={adminStyles.checkboxInput} />
                  <span>Sincronização em tempo real ativa</span>
                </label>
                <label style={adminStyles.checkboxLabel}>
                  <input type="checkbox" defaultChecked style={adminStyles.checkboxInput} />
                  <span>Efeitos sonoros e vibrações</span>
                </label>
                <label style={adminStyles.checkboxLabel}>
                  <input type="checkbox" style={adminStyles.checkboxInput} />
                  <span>Modo desenvolvedor (console logs)</span>
                </label>
              </div>
              <button 
                onClick={() => { showFeedback('success', 'Configurações salvas!'); setScreen('home'); }} 
                className="btn-primary" 
                style={{ ...adminStyles.submitBtn, marginTop: '24px' }}
              >
                Confirmar
              </button>
            </div>
          </div>
        )}

        {/* ==================== GAMES LIST SCREEN ==================== */}
        {screen === 'games' && (
          <div style={adminStyles.viewContainer}>
            <div style={adminStyles.header}>
              <button onClick={() => setScreen('home')} style={adminStyles.backBtnRound}>
                <ArrowLeft size={20} />
              </button>
              <h2 style={adminStyles.viewTitle}>Jogos</h2>
              <div style={{ width: '40px' }} />
            </div>

            <div style={adminStyles.menuStack}>
              {gamesList.map(game => (
                <div 
                  key={game.id} 
                  onClick={() => {
                    setSelectedGameId(game.id);
                    setCategoryFilter('Todas');
                    setDifficultyFilter('Todas');
                    setSearchTerm('');
                    if (game.id === 'colormatch') {
                      setColorMatchConfig(databaseService.getColorMatchConfig());
                    }
                    setScreen('game_manage');
                  }} 
                  style={adminStyles.menuCard} 
                  className="glass-panel"
                >
                  <div style={adminStyles.menuCardInfo}>
                    <div>
                      <h3 style={adminStyles.menuCardTitle}>{game.name}</h3>
                      <p style={adminStyles.menuCardDesc}>{game.desc}</p>
                    </div>
                  </div>
                  <ChevronRight size={20} color="var(--text-muted)" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== GAME MANAGE SCREEN ==================== */}
        {screen === 'game_manage' && selectedGameId && (
          <div style={adminStyles.viewContainer}>
            {/* Header */}
            <div style={adminStyles.header}>
              <button onClick={() => setScreen('games')} style={adminStyles.backBtnRound}>
                <ArrowLeft size={20} />
              </button>
              <h2 style={adminStyles.viewTitle}>
                {selectedGameId === 'colormatch' ? 'Color Match' : gamesList.find(g => g.id === selectedGameId)?.name.split(' ').slice(1).join(' ')}
              </h2>
              <div style={{ width: '40px' }} />
            </div>

            {/* COLOR MATCH EXCEPTION FORM */}
            {selectedGameId === 'colormatch' ? (
              <form onSubmit={handleSaveColorMatch} className="glass-panel" style={adminStyles.formContainer}>
                <div className="input-group">
                  <label style={adminStyles.formLabel}>Diferença Mínima entre Cores (Delta E)</label>
                  <input
                    type="number"
                    value={colorMatchConfig.minDifference}
                    onChange={e => setColorMatchConfig({ ...colorMatchConfig, minDifference: parseFloat(e.target.value) || 0 })}
                    className="input-premium"
                    required
                  />
                </div>

                <div className="input-group">
                  <label style={adminStyles.formLabel}>Tempo por Rodada (Segundos)</label>
                  <input
                    type="number"
                    value={colorMatchConfig.defaultTime}
                    onChange={e => setColorMatchConfig({ ...colorMatchConfig, defaultTime: parseInt(e.target.value) || 30 })}
                    className="input-premium"
                    required
                  />
                </div>

                <div className="input-group">
                  <label style={adminStyles.formLabel}>Quantidade de Rodadas</label>
                  <input
                    type="number"
                    value={colorMatchConfig.defaultRounds}
                    onChange={e => setColorMatchConfig({ ...colorMatchConfig, defaultRounds: parseInt(e.target.value) || 5 })}
                    className="input-premium"
                    required
                  />
                </div>

                <label style={adminStyles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={colorMatchConfig.freeMode}
                    onChange={e => setColorMatchConfig({ ...colorMatchConfig, freeMode: e.target.checked })}
                    style={adminStyles.checkboxInput}
                  />
                  <span>Modo Livre Habilitado</span>
                </label>

                <label style={adminStyles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={colorMatchConfig.forbiddenMode}
                    onChange={e => setColorMatchConfig({ ...colorMatchConfig, forbiddenMode: e.target.checked })}
                    style={adminStyles.checkboxInput}
                  />
                  <span>Modo Proibido Habilitado</span>
                </label>

                <button type="submit" className="btn-primary" style={adminStyles.submitBtn}>
                  Salvar Configurações
                </button>
              </form>
            ) : (
              // GENERAL GAME CRUD VIEW
              <>
                {/* Search & Filters */}
                <div style={adminStyles.filterSection} className="glass-panel">
                  <div style={{ position: 'relative', width: '100%' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      placeholder="Pesquisar..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="input-premium"
                      style={{ paddingLeft: '38px', height: '44px' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                    {/* Category */}
                    <select
                      value={categoryFilter}
                      onChange={e => setCategoryFilter(e.target.value)}
                      className="input-premium"
                      style={{ flex: 1, height: '40px', padding: '0 8px', fontSize: '0.85rem' }}
                    >
                      {allCategories.map(cat => (
                        <option key={cat} value={cat} style={{ background: '#120d29' }}>{cat}</option>
                      ))}
                    </select>

                    {/* Difficulty (If Applicable) */}
                    {['quemsoueu', 'emojiquiz', 'quizroyale', 'camaleao'].includes(selectedGameId) && (
                      <select
                        value={difficultyFilter}
                        onChange={e => setDifficultyFilter(e.target.value)}
                        className="input-premium"
                        style={{ flex: 1, height: '40px', padding: '0 8px', fontSize: '0.85rem' }}
                      >
                        <option value="Todas" style={{ background: '#120d29' }}>Dificuldade</option>
                        <option value="easy" style={{ background: '#120d29' }}>Fácil</option>
                        <option value="medium" style={{ background: '#120d29' }}>Médio</option>
                        <option value="hard" style={{ background: '#120d29' }}>Difícil</option>
                      </select>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '6px' }}>
                    <button onClick={() => openAddEditForm()} className="btn-primary" style={{ flex: 1, height: '40px', fontSize: '0.9rem' }}>
                      <Plus size={16} /> Adicionar
                    </button>
                    <button onClick={() => setScreen('import')} className="btn-secondary" style={{ padding: '0 12px', height: '40px', fontSize: '0.85rem' }}>
                      <Upload size={14} /> Importar
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                    <button onClick={() => handleExport('json')} className="btn-secondary" style={{ flex: 1, height: '36px', fontSize: '0.75rem' }}>
                      Exportar JSON
                    </button>
                    <button onClick={() => handleExport('csv')} className="btn-secondary" style={{ flex: 1, height: '36px', fontSize: '0.75rem' }}>
                      Exportar CSV
                    </button>
                  </div>
                </div>

                {/* Items Vertical Stack (CARDS) */}
                <div style={adminStyles.itemsStack}>
                  {filteredItems.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', margin: '40px 0' }}>
                      Nenhum registro encontrado.
                    </p>
                  ) : (
                    filteredItems.map((item: any) => (
                      <div key={item.id} className="glass-panel" style={adminStyles.itemCard}>
                        {/* 1. IMPOSTOR CARD */}
                        {selectedGameId === 'impostor' && (
                          <div style={adminStyles.itemCardContent}>
                            <h3 style={adminStyles.itemCardTitle}>{item.word}</h3>
                            <span style={adminStyles.categoryBadge}>{item.category}</span>
                            <div style={adminStyles.hintRow}>
                              <strong>Dica Fácil:</strong> {item.easyHint}
                            </div>
                            <div style={adminStyles.hintRow}>
                              <strong>Dica Média:</strong> {item.mediumHint}
                            </div>
                            <div style={adminStyles.hintRow}>
                              <strong>Dica Difícil:</strong> {item.hardHint}
                            </div>
                          </div>
                        )}

                        {/* 2. QUEM SOU EU CARD */}
                        {selectedGameId === 'quemsoueu' && (
                          <div style={adminStyles.itemCardContent}>
                            <h3 style={adminStyles.itemCardTitle}>{item.word}</h3>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                              <span style={adminStyles.categoryBadge}>{item.category}</span>
                              <span style={{
                                ...adminStyles.categoryBadge,
                                background: item.difficulty === 'easy' ? '#06d6a033' : item.difficulty === 'hard' ? '#ef476f33' : '#ffbe0b33',
                                color: item.difficulty === 'easy' ? '#06d6a0' : item.difficulty === 'hard' ? '#ef476f' : '#ffbe0b',
                              }}>{item.difficulty}</span>
                            </div>
                          </div>
                        )}

                        {/* 3. EMOJI QUIZ CARD */}
                        {selectedGameId === 'emojiquiz' && (
                          <div style={adminStyles.itemCardContent}>
                            <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{item.emojis}</div>
                            <h3 style={adminStyles.itemCardTitle}>{item.answer}</h3>
                            <div style={{ ...adminStyles.hintRow, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                              <strong>Aceita:</strong> {item.acceptedAnswers?.join(', ')}
                            </div>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                              <span style={adminStyles.categoryBadge}>{item.category}</span>
                              <span style={adminStyles.categoryBadge}>{item.difficulty}</span>
                            </div>
                          </div>
                        )}

                        {/* 4. QUIZ ROYALE CARD */}
                        {selectedGameId === 'quizroyale' && (
                          <div style={adminStyles.itemCardContent}>
                            <p style={{ color: 'white', fontWeight: 'bold', margin: '0 0 10px 0', fontSize: '0.95rem' }}>{item.question}</p>
                            <div style={adminStyles.quizOptionsGrid}>
                              <div style={{ ...adminStyles.quizOption, ...(item.correctOption === 'A' ? adminStyles.quizOptionCorrect : {}) }}>A: {item.optionA}</div>
                              <div style={{ ...adminStyles.quizOption, ...(item.correctOption === 'B' ? adminStyles.quizOptionCorrect : {}) }}>B: {item.optionB}</div>
                              <div style={{ ...adminStyles.quizOption, ...(item.correctOption === 'C' ? adminStyles.quizOptionCorrect : {}) }}>C: {item.optionC}</div>
                              <div style={{ ...adminStyles.quizOption, ...(item.correctOption === 'D' ? adminStyles.quizOptionCorrect : {}) }}>D: {item.optionD}</div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                              <span style={adminStyles.categoryBadge}>{item.category}</span>
                              <span style={adminStyles.categoryBadge}>{item.difficulty}</span>
                            </div>
                          </div>
                        )}

                        {/* 5. STOP CARD */}
                        {selectedGameId === 'stop' && (
                          <div style={adminStyles.itemCardContent}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <h3 style={adminStyles.itemCardTitle}>{item.category}</h3>
                              <span style={{
                                padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 'bold',
                                background: item.active ? 'rgba(6, 214, 160, 0.15)' : 'rgba(239, 71, 111, 0.15)',
                                color: item.active ? '#06d6a0' : '#ef476f'
                              }}>{item.active ? 'Ativa' : 'Inativa'}</span>
                            </div>
                            <div style={{ ...adminStyles.hintRow, marginTop: '8px' }}>
                              <strong>Ordem de exibição:</strong> #{item.order}
                            </div>
                          </div>
                        )}

                        {/* 6. CAMALEÃO CARD */}
                        {selectedGameId === 'camaleao' && (
                          <div style={adminStyles.itemCardContent}>
                            <div style={adminStyles.hintRow}>
                              <strong>Principal:</strong> "{item.original}"
                            </div>
                            <div style={adminStyles.hintRow}>
                              <strong>Camaleão:</strong> "{item.chameleon}"
                            </div>
                            <span style={{ ...adminStyles.categoryBadge, marginTop: '8px', display: 'inline-block' }}>{item.category}</span>
                          </div>
                        )}

                        {/* 7. EU DUVIDO CARD */}
                        {selectedGameId === 'euduvido' && (
                          <div style={adminStyles.itemCardContent}>
                            <p style={{ color: 'white', fontWeight: 'bold', margin: '0 0 8px 0' }}>{item.question}</p>
                            <span style={adminStyles.categoryBadge}>{item.category}</span>
                            <div style={adminStyles.rankingListContainer}>
                              {item.ranking?.map((rank: string, rIdx: number) => (
                                <div key={rIdx} style={adminStyles.rankingRow}>
                                  <span style={adminStyles.rankingIndex}>{rIdx + 1}</span>
                                  <span style={adminStyles.rankingText}>{rank}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Card Action footer */}
                        <div style={adminStyles.itemCardActions}>
                          <button onClick={() => openAddEditForm(item)} style={adminStyles.actionBtnText}>
                            <Edit size={16} /> <span>Editar</span>
                          </button>
                          <button onClick={() => { setDeletingItemId(item.id); setIsDeleteModalOpen(true); }} style={{ ...adminStyles.actionBtnText, color: '#ef476f' }}>
                            <Trash2 size={16} /> <span>Excluir</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ==================== GAME FORM SCREEN ==================== */}
        {screen === 'game_form' && selectedGameId && (
          <div style={adminStyles.viewContainer}>
            <div style={adminStyles.header}>
              <button onClick={() => setScreen('game_manage')} style={adminStyles.backBtnRound}>
                <ArrowLeft size={20} />
              </button>
              <h2 style={adminStyles.viewTitle}>
                {editingItem ? 'Editar' : 'Adicionar'}
              </h2>
              <div style={{ width: '40px' }} />
            </div>

            <form onSubmit={handleSaveItem} className="glass-panel" style={adminStyles.formContainer}>
              {/* IMPOSTOR FORM */}
              {selectedGameId === 'impostor' && (
                <>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Palavra Secreta</label>
                    <input
                      type="text"
                      value={formFields.word}
                      onChange={e => setFormFields({ ...formFields, word: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Categoria</label>
                    <input
                      type="text"
                      value={formFields.category}
                      onChange={e => setFormFields({ ...formFields, category: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Dica Fácil</label>
                    <input
                      type="text"
                      value={formFields.easyHint}
                      onChange={e => setFormFields({ ...formFields, easyHint: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Dica Média</label>
                    <input
                      type="text"
                      value={formFields.mediumHint}
                      onChange={e => setFormFields({ ...formFields, mediumHint: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Dica Difícil</label>
                    <input
                      type="text"
                      value={formFields.hardHint}
                      onChange={e => setFormFields({ ...formFields, hardHint: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                </>
              )}

              {/* QUEM SOU EU FORM */}
              {selectedGameId === 'quemsoueu' && (
                <>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Nome do Personagem</label>
                    <input
                      type="text"
                      value={formFields.word}
                      onChange={e => setFormFields({ ...formFields, word: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Categoria</label>
                    <input
                      type="text"
                      value={formFields.category}
                      onChange={e => setFormFields({ ...formFields, category: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Dificuldade</label>
                    <select
                      value={formFields.difficulty}
                      onChange={e => setFormFields({ ...formFields, difficulty: e.target.value })}
                      className="input-premium"
                      style={{ height: '44px' }}
                    >
                      <option value="easy">Fácil</option>
                      <option value="medium">Médio</option>
                      <option value="hard">Difícil</option>
                    </select>
                  </div>
                </>
              )}

              {/* EMOJI QUIZ FORM */}
              {selectedGameId === 'emojiquiz' && (
                <>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Categoria</label>
                    <input
                      type="text"
                      value={formFields.category}
                      onChange={e => setFormFields({ ...formFields, category: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Emojis</label>
                    <input
                      type="text"
                      value={formFields.emojis}
                      onChange={e => setFormFields({ ...formFields, emojis: e.target.value })}
                      className="input-premium"
                      placeholder="ex: 🚢❤️🧊"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Resposta Principal</label>
                    <input
                      type="text"
                      value={formFields.answer}
                      onChange={e => setFormFields({ ...formFields, answer: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Respostas Aceitas (Separadas por vírgula)</label>
                    <input
                      type="text"
                      value={formFields.acceptedAnswersStr || formFields.acceptedAnswers?.join(', ') || ''}
                      onChange={e => setFormFields({ ...formFields, acceptedAnswersStr: e.target.value })}
                      className="input-premium"
                      placeholder="ex: titanic, filme titanic"
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Dificuldade</label>
                    <select
                      value={formFields.difficulty}
                      onChange={e => setFormFields({ ...formFields, difficulty: e.target.value })}
                      className="input-premium"
                      style={{ height: '44px' }}
                    >
                      <option value="easy">Fácil</option>
                      <option value="medium">Médio</option>
                      <option value="hard">Difícil</option>
                    </select>
                  </div>
                </>
              )}

              {/* QUIZ ROYALE FORM */}
              {selectedGameId === 'quizroyale' && (
                <>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Pergunta</label>
                    <textarea
                      value={formFields.question}
                      onChange={e => setFormFields({ ...formFields, question: e.target.value })}
                      className="input-premium"
                      style={{ height: '80px', padding: '10px' }}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Alternativa A</label>
                    <input
                      type="text"
                      value={formFields.optionA}
                      onChange={e => setFormFields({ ...formFields, optionA: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Alternativa B</label>
                    <input
                      type="text"
                      value={formFields.optionB}
                      onChange={e => setFormFields({ ...formFields, optionB: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Alternativa C</label>
                    <input
                      type="text"
                      value={formFields.optionC}
                      onChange={e => setFormFields({ ...formFields, optionC: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Alternativa D</label>
                    <input
                      type="text"
                      value={formFields.optionD}
                      onChange={e => setFormFields({ ...formFields, optionD: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Alternativa Correta</label>
                    <select
                      value={formFields.correctOption}
                      onChange={e => setFormFields({ ...formFields, correctOption: e.target.value })}
                      className="input-premium"
                      style={{ height: '44px' }}
                    >
                      <option value="A">Alternativa A</option>
                      <option value="B">Alternativa B</option>
                      <option value="C">Alternativa C</option>
                      <option value="D">Alternativa D</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Categoria</label>
                    <input
                      type="text"
                      value={formFields.category}
                      onChange={e => setFormFields({ ...formFields, category: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Dificuldade</label>
                    <select
                      value={formFields.difficulty}
                      onChange={e => setFormFields({ ...formFields, difficulty: e.target.value })}
                      className="input-premium"
                      style={{ height: '44px' }}
                    >
                      <option value="easy">Fácil</option>
                      <option value="medium">Médio</option>
                      <option value="hard">Difícil</option>
                    </select>
                  </div>
                </>
              )}

              {/* STOP CATEGORIES FORM */}
              {selectedGameId === 'stop' && (
                <>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Nome da Categoria</label>
                    <input
                      type="text"
                      value={formFields.category}
                      onChange={e => setFormFields({ ...formFields, category: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Ordem de Exibição</label>
                    <input
                      type="number"
                      value={formFields.order}
                      onChange={e => setFormFields({ ...formFields, order: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <label style={adminStyles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formFields.active}
                      onChange={e => setFormFields({ ...formFields, active: e.target.checked })}
                      style={adminStyles.checkboxInput}
                    />
                    <span>Categoria Ativa</span>
                  </label>
                </>
              )}

              {/* CAMALEÃO FORM */}
              {selectedGameId === 'camaleao' && (
                <>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Contexto Principal (Inocentes)</label>
                    <input
                      type="text"
                      value={formFields.original}
                      onChange={e => setFormFields({ ...formFields, original: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Contexto do Camaleão</label>
                    <input
                      type="text"
                      value={formFields.chameleon}
                      onChange={e => setFormFields({ ...formFields, chameleon: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Categoria</label>
                    <input
                      type="text"
                      value={formFields.category}
                      onChange={e => setFormFields({ ...formFields, category: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Dificuldade</label>
                    <select
                      value={formFields.difficulty}
                      onChange={e => setFormFields({ ...formFields, difficulty: e.target.value })}
                      className="input-premium"
                      style={{ height: '44px' }}
                    >
                      <option value="easy">Fácil</option>
                      <option value="medium">Médio</option>
                      <option value="hard">Difícil</option>
                    </select>
                  </div>
                </>
              )}

              {/* EU DUVIDO FORM */}
              {selectedGameId === 'euduvido' && (
                <>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Pergunta (Ex: 10 Consoles mais vendidos)</label>
                    <input
                      type="text"
                      value={formFields.question}
                      onChange={e => setFormFields({ ...formFields, question: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Categoria</label>
                    <input
                      type="text"
                      value={formFields.category}
                      onChange={e => setFormFields({ ...formFields, category: e.target.value })}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label style={adminStyles.formLabel}>Top 10 Respostas (Uma por linha, na ordem)</label>
                    <textarea
                      value={formFields.rankingStr || formFields.ranking?.join('\n') || ''}
                      onChange={e => setFormFields({ ...formFields, rankingStr: e.target.value })}
                      className="input-premium"
                      placeholder="Resposta 1&#10;Resposta 2&#10;...&#10;Resposta 10"
                      style={{ height: '220px', padding: '10px', lineHeight: '1.4', fontFamily: 'monospace' }}
                      required
                    />
                  </div>
                </>
              )}

              <button type="submit" className="btn-primary" style={adminStyles.submitBtn}>
                Confirmar e Salvar
              </button>
            </form>
          </div>
        )}

        {/* ==================== BUCK IMPORT SCREEN ==================== */}
        {screen === 'import' && selectedGameId && (
          <div style={adminStyles.viewContainer}>
            <div style={adminStyles.header}>
              <button onClick={() => setScreen('game_manage')} style={adminStyles.backBtnRound}>
                <ArrowLeft size={20} />
              </button>
              <h2 style={adminStyles.viewTitle}>Importar</h2>
              <div style={{ width: '40px' }} />
            </div>

            <form onSubmit={handleImport} className="glass-panel" style={adminStyles.formContainer}>
              <h3 style={{ color: 'white', fontSize: '1rem', margin: '0 0 12px 0' }}>Selecione o Formato</h3>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <label style={adminStyles.checkboxLabel}>
                  <input type="radio" checked={importFormat === 'json'} onChange={() => setImportFormat('json')} name="format" />
                  <span style={{ color: 'white', fontWeight: 'bold' }}>JSON</span>
                </label>
                <label style={adminStyles.checkboxLabel}>
                  <input type="radio" checked={importFormat === 'csv'} onChange={() => setImportFormat('csv')} name="format" />
                  <span style={{ color: 'white', fontWeight: 'bold' }}>CSV</span>
                </label>
              </div>

              <div className="input-group">
                <label style={adminStyles.formLabel}>Dados estruturados</label>
                <textarea
                  value={importData}
                  onChange={e => setImportData(e.target.value)}
                  placeholder={
                    importFormat === 'json'
                      ? '[\n  { "word": "Exemplo", "category": "Categoria", "easyHint": "Dica" }\n]'
                      : 'word,category,easyHint,mediumHint,hardHint\n"Exemplo","Categoria","Fácil","Médio","Difícil"'
                  }
                  className="input-premium"
                  style={{ height: '240px', padding: '10px', fontSize: '0.8rem', fontFamily: 'monospace' }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={adminStyles.submitBtn}>
                Importar Registros
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Exclude popup overlays for CRUD, but small simple confirm delete overlays remain acceptable */}
      {isDeleteModalOpen && (
        <div style={adminStyles.modalOverlay} onClick={() => setIsDeleteModalOpen(false)}>
          <div style={{ ...adminStyles.modalContent, maxWidth: '340px', textAlign: 'center', padding: '24px 20px' }} onClick={e => e.stopPropagation()}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>⚠️</span>
            <h3 style={{ color: 'white', fontWeight: '950', fontSize: '1.2rem', margin: '0 0 8px 0' }}>Confirmar exclusão?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4', marginBottom: '20px' }}>
              Esta ação removerá o registro permanentemente do banco de dados local.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setIsDeleteModalOpen(false)} className="btn-secondary" style={{ flex: 1, height: '40px' }}>Não</button>
              <button onClick={handleDeleteItem} className="btn-primary" style={{ flex: 1, background: '#ef476f', height: '40px' }}>Sim, Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const adminStyles: Record<string, React.CSSProperties> = {
  layout: {
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
    minHeight: '100%',
    background: 'radial-gradient(circle at top, #1c133a 0%, #0d091e 100%)',
    overflowY: 'auto',
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 9999,
    WebkitOverflowScrolling: 'touch'
  },
  container: {
    width: '100%',
    maxWidth: '500px', // Matches mobile views
    minHeight: '100%',
    padding: '20px 16px',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box'
  },
  viewContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    width: '100%'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: '8px'
  },
  backBtnRound: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    cursor: 'pointer',
    outline: 'none'
  },
  viewTitle: {
    color: 'white',
    fontSize: '1.4rem',
    fontWeight: '950',
    margin: 0,
    textAlign: 'center'
  },
  profileBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '16px',
    borderRadius: '20px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.06)'
  },
  menuStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%'
  },
  menuCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderRadius: '22px',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, background 0.2s ease',
    textAlign: 'left'
  },
  menuCardInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px'
  },
  menuCardIcon: {
    fontSize: '1.8rem'
  },
  menuCardTitle: {
    color: 'white',
    fontSize: '1.1rem',
    fontWeight: '900',
    margin: 0
  },
  menuCardDesc: {
    color: 'var(--text-secondary)',
    fontSize: '0.8rem',
    margin: '2px 0 0 0'
  },
  formContainer: {
    padding: '20px',
    borderRadius: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    textAlign: 'left'
  },
  avatarSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    paddingBottom: '16px',
    marginBottom: '8px'
  },
  avatarPreview: {
    fontSize: '3.5rem',
    background: 'rgba(255,255,255,0.05)',
    width: '90px',
    height: '90px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(255,255,255,0.1)'
  },
  avatarGrid: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: '6px'
  },
  avatarOption: {
    width: '42px',
    height: '42px',
    cursor: 'pointer',
    borderRadius: '50%',
    transition: 'all 0.1s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  formLabel: {
    color: 'var(--text-secondary)',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    marginBottom: '4px',
    display: 'block'
  },
  submitBtn: {
    width: '100%',
    height: '46px',
    fontSize: '1rem',
    fontWeight: 'bold',
    borderRadius: '25px',
    marginTop: '12px'
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'white',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 'bold'
  },
  checkboxInput: {
    width: '20px',
    height: '20px',
    accentColor: 'var(--primary)',
    cursor: 'pointer'
  },
  filterSection: {
    padding: '14px',
    borderRadius: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    textAlign: 'left'
  },
  itemsStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%'
  },
  itemCard: {
    padding: '16px',
    borderRadius: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    textAlign: 'left'
  },
  itemCardContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    width: '100%'
  },
  itemCardTitle: {
    color: 'white',
    fontSize: '1.15rem',
    fontWeight: '950',
    margin: 0
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    padding: '3px 10px',
    borderRadius: '12px'
  },
  hintRow: {
    color: 'white',
    fontSize: '0.85rem',
    lineHeight: '1.4'
  },
  quizOptionsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '8px',
    marginTop: '8px'
  },
  quizOption: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '12px',
    padding: '10px 14px',
    color: 'var(--text-secondary)',
    fontSize: '0.85rem'
  },
  quizOptionCorrect: {
    background: 'rgba(6, 214, 160, 0.12)',
    border: '1px solid rgba(6, 214, 160, 0.3)',
    color: '#06d6a0',
    fontWeight: 'bold'
  },
  rankingListContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginTop: '10px',
    background: 'rgba(0,0,0,0.15)',
    padding: '8px 12px',
    borderRadius: '16px'
  },
  rankingRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '2px 0'
  },
  rankingIndex: {
    background: 'var(--primary)',
    color: 'white',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    flexShrink: 0
  },
  rankingText: {
    color: 'white',
    fontSize: '0.85rem'
  },
  itemCardActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '16px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '12px'
  },
  actionBtnText: {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    outline: 'none',
    padding: '4px 8px'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0,0,0,0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99999
  },
  modalContent: {
    background: '#151324',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '24px',
    width: '90%',
    boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
  },
  toast: {
    position: 'fixed',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '10px 20px',
    borderRadius: '12px',
    color: 'white',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
    zIndex: 999999,
    fontSize: '0.9rem',
    width: 'max-content',
    maxWidth: '90%'
  }
};
