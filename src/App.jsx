import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Book, Users, Zap, Map as MapIcon, Flag, Clock, Settings, 
  Search, Plus, X, Edit3, Trash2, ChevronRight, Save, 
  Link as LinkIcon, Download, Upload, Heart, 
  Crown, MapPin, GripVertical, Image as ImageIcon, PanelLeftClose, PanelLeftOpen,
  ZoomIn, ZoomOut, Copy
} from 'lucide-react';

// --- STYLES GLOBAUX & ANIMATIONS ---
const customStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Inter:wght@300;400;500;600;700&display=swap');

  :root {
    --primary: #a855f7;
    --primary-dark: #7e22ce;
    --accent: #06b6d4;
    --bg-base: #050505; 
    --bg-surface: #121212; 
    --border-color: #262626;
    --text-main: #f3f4f6;
  }

  body {
    background-color: var(--bg-base);
    color: var(--text-main);
    font-family: 'Inter', sans-serif;
    overflow: hidden;
  }

  h1, h2, h3, .font-fantasy { font-family: 'Cinzel', serif; letter-spacing: 0.03em; }

  .bg-grid-pattern {
    background-image: 
      linear-gradient(to right, rgba(255,255,255,0.02) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.02) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  .glass-panel {
    background: rgba(18, 18, 18, 0.75);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid var(--border-color);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  }

  .form-input {
    width: 100%;
    background-color: #0a0a0a;
    border: 1px solid var(--border-color);
    border-radius: 0.75rem;
    padding: 0.875rem 1rem;
    color: #fff;
    font-size: 0.875rem;
    transition: all 0.2s ease;
    outline: none;
  }
  .form-input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.2);
  }

  .scroll-custom::-webkit-scrollbar { width: 6px; height: 6px; }
  .scroll-custom::-webkit-scrollbar-track { background: transparent; }
  .scroll-custom::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 10px; }
  .scroll-custom::-webkit-scrollbar-thumb:hover { background: #52525b; }

  @keyframes fade-in-up {
    from { opacity: 0; transform: translateY(15px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in-up { animation: fade-in-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  
  .id-card-bg {
    background: radial-gradient(circle at top right, rgba(255,255,255,0.05), transparent 60%), #121212;
  }

  /* Badge Ranks Colors */
  .rank-S { color: #f59e0b; border-color: #f59e0b; background: rgba(245,158,11,0.1); text-shadow: 0 0 10px rgba(245,158,11,0.5); }
  .rank-A { color: #ef4444; border-color: #ef4444; background: rgba(239,68,68,0.1); }
  .rank-B { color: #a855f7; border-color: #a855f7; background: rgba(168,85,247,0.1); }
  .rank-C { color: #3b82f6; border-color: #3b82f6; background: rgba(59,130,246,0.1); }
  .rank-D { color: #10b981; border-color: #10b981; background: rgba(16,185,129,0.1); }
  .rank-E { color: #6b7280; border-color: #6b7280; background: rgba(107,114,128,0.1); }
  .rank-F { color: #374151; border-color: #374151; background: rgba(55,65,81,0.1); }
`;

// --- DONNÉES DE DÉPART VIERGES ---
const INITIAL_TEMPLATES = [
  {
    id: 'tpl_1', name: 'Gabarit Standard', icon: 'Users',
    fields: [
      { id: 'f_1', label: 'Nom / Identité', type: 'text', section: 'Général', required: true },
      { id: 'f_rank', label: 'Niveau de Menace / Rang', type: 'rank', section: 'Général', required: false },
      { id: 'f_color', label: 'Couleur d\'Aura', type: 'color', section: 'Général', required: false },
      { id: 'f_stats', label: 'Influence Globale', type: 'rating', section: 'Général', required: false },
      { id: 'f_4', label: 'Histoire & Origines', type: 'longtext', section: 'Lore', required: false },
    ]
  }
];

const INITIAL_DATA = { characters: [], powers: [], factions: [], locations: [], events: [] };

const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
const RATINGS = [1, 2, 3, 4, 5];

// --- COMPOSANT PRINCIPAL ---
export default function NexusLoreUltimate() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // INITIALISATION AVEC LOCALSTORAGE (Auto-Save Load)
  const [templates, setTemplates] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_templates');
      return saved ? JSON.parse(saved) : INITIAL_TEMPLATES;
    } catch (e) { return INITIAL_TEMPLATES; }
  });
  
  const [universe, setUniverse] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_universe');
      return saved ? JSON.parse(saved) : INITIAL_DATA;
    } catch (e) { return INITIAL_DATA; }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, message: '', onConfirm: null });
  
  const fileInputRef = useRef(null);
  const mainScrollRef = useRef(null);

  // SAUVEGARDE AUTOMATIQUE EN TEMPS RÉEL
  useEffect(() => {
    localStorage.setItem('nexus_templates', JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem('nexus_universe', JSON.stringify(universe));
  }, [universe]);

  useEffect(() => {
    if (mainScrollRef.current) mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, selectedEntity, isEditing]);

  const saveEntity = (collection, entityData) => {
    setUniverse(prev => {
      const list = prev[collection] || [];
      const index = list.findIndex(e => e.id === entityData.id);
      const isNew = index === -1;
      const dataToSave = isNew ? { ...entityData, id: `${collection.charAt(0)}_${Date.now()}` } : entityData;
      return { ...prev, [collection]: isNew ? [...list, dataToSave] : list.map(e => e.id === entityData.id ? dataToSave : e) };
    });
    setIsEditing(false);
    setSelectedEntity(null);
  };

  const deleteEntity = (collection, id) => {
    setConfirmDialog({
      isOpen: true,
      message: "Archiver cet élément définitivement ? Cette action est irréversible.",
      onConfirm: () => {
        setUniverse(prev => ({ ...prev, [collection]: prev[collection].filter(e => e.id !== id) }));
        setSelectedEntity(null);
        setConfirmDialog({ isOpen: false, message: '', onConfirm: null });
      }
    });
  };

  const handleExport = () => {
    const dataStr = JSON.stringify({ templates, universe }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'nexus_lore_backup.json';
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.universe && parsed.templates) {
          setTemplates(parsed.templates); setUniverse(parsed.universe);
        }
      } catch (err) {
        console.error("Erreur d'importation", err);
      }
    };
    reader.readAsText(file);
  };

  const navItems = [
    { id: 'dashboard', label: 'Vue d\'ensemble', icon: Book },
    { id: 'characters', label: 'Personnages', icon: Users },
    { id: 'factions', label: 'Factions', icon: Flag },
    { id: 'locations', label: 'Lieux & Atlas', icon: MapIcon },
    { id: 'events', label: 'Chronologie', icon: Clock },
    { id: 'powers', label: 'Magie', icon: Zap },
    { id: 'settings', label: 'La Forge (Modèles)', icon: Settings },
  ];

  const currentNav = navItems.find(n => n.id === activeTab);

  return (
    <div className="flex h-screen w-full relative bg-[#050505] text-gray-100 bg-grid-pattern selection:bg-purple-500/30 selection:text-purple-100">
      <style>{customStyles}</style>
      
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} glass-panel border-r border-neutral-800 flex flex-col z-30 transition-all duration-300 ease-in-out`}>
        <div className="h-20 flex items-center justify-between px-5 border-b border-neutral-800/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-900/20">
              <Book className="text-white" size={20} />
            </div>
            {isSidebarOpen && <h1 className="font-fantasy text-lg font-bold text-white whitespace-nowrap animate-fade-in-up">Nexus Lore</h1>}
          </div>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto scroll-custom">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setSelectedEntity(null); setIsEditing(false); }}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                activeTab === item.id ? 'bg-neutral-800/80 text-white shadow-sm border border-neutral-700/50' : 'text-neutral-400 hover:bg-neutral-800/40 hover:text-neutral-200 border border-transparent'
              }`}
              title={item.label}
            >
              <item.icon size={20} className={`${activeTab === item.id ? 'text-purple-400' : 'group-hover:text-neutral-300'} flex-shrink-0 transition-colors`} />
              {isSidebarOpen && <span className="font-medium text-sm whitespace-nowrap">{item.label}</span>}
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-neutral-800/60 flex flex-col gap-2">
          {isSidebarOpen ? (
            <>
              <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
              <button onClick={() => fileInputRef.current.click()} className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white p-2 rounded-lg hover:bg-neutral-800 transition-colors"><Upload size={14}/> Importer données</button>
              <button onClick={handleExport} className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white p-2 rounded-lg hover:bg-neutral-800 transition-colors"><Download size={14}/> Exporter (JSON)</button>
            </>
          ) : (
            <button onClick={() => fileInputRef.current.click()} className="flex justify-center p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800" title="Import/Export"><Upload size={18}/></button>
          )}
          
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="mt-2 flex items-center justify-center p-2 text-neutral-500 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors border border-neutral-800">
            {isSidebarOpen ? <PanelLeftClose size={18}/> : <PanelLeftOpen size={18}/>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full z-10 overflow-hidden relative">
        <header className="h-20 glass-panel border-b border-neutral-800/60 flex items-center justify-between px-8 z-20 sticky top-0">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <span>Nexus</span><ChevronRight size={14} className="text-neutral-600" />
            <span className="text-neutral-200 font-medium">{currentNav?.label}</span>
            {selectedEntity && (
              <><ChevronRight size={14} className="text-neutral-600" /><span className="text-purple-400 font-medium truncate max-w-[200px]">{selectedEntity.name || selectedEntity.title}</span></>
            )}
          </div>
          {!selectedEntity && !isEditing && (
            <div className="relative w-full max-w-sm group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-purple-400 transition-colors" size={16} />
              <input type="text" placeholder="Rechercher..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-neutral-900 border border-neutral-800 rounded-full py-2 pl-10 pr-4 text-sm text-neutral-200 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/10 transition-all placeholder:text-neutral-600" />
            </div>
          )}
        </header>

        <div ref={mainScrollRef} className="flex-1 overflow-y-auto scroll-custom relative">
          <div className="p-6 lg:p-10 max-w-7xl mx-auto">
            {activeTab === 'dashboard' && <Dashboard data={universe} stats={{templates: templates.length}} />}
            
            {activeTab === 'characters' && !selectedEntity && !isEditing && (
              <EntityGrid title="Personnages" icon={Users} color="purple" data={universe.characters} query={searchQuery} onAdd={() => setIsEditing(true)} onSelect={setSelectedEntity} renderCard={(char) => <CharacterCard char={char} templates={templates} factions={universe.factions} />} />
            )}
            {activeTab === 'factions' && !selectedEntity && !isEditing && (
              <EntityGrid title="Factions" icon={Flag} color="orange" data={universe.factions} query={searchQuery} onAdd={() => setIsEditing(true)} onSelect={setSelectedEntity} renderCard={(fac) => <FactionCard faction={fac} allCharacters={universe.characters} />} />
            )}
            {activeTab === 'locations' && !selectedEntity && !isEditing && (
              <EntityGrid title="Lieux & Atlas" icon={MapIcon} color="emerald" data={universe.locations || []} query={searchQuery} onAdd={() => setIsEditing(true)} onSelect={setSelectedEntity} renderCard={(loc) => <LocationCard location={loc} />} />
            )}
            {activeTab === 'events' && !selectedEntity && !isEditing && (
              <TimelineView events={universe.events || []} query={searchQuery} onAdd={() => setIsEditing(true)} onSelect={setSelectedEntity} />
            )}
            {activeTab === 'powers' && !selectedEntity && !isEditing && (
              <EntityGrid title="Système de Magie" icon={Zap} color="cyan" data={universe.powers} query={searchQuery} onAdd={() => setIsEditing(true)} onSelect={setSelectedEntity} renderCard={(power) => <PowerCard power={power} />} />
            )}

            {activeTab === 'characters' && isEditing && (
              <CharacterEditor isSidebarOpen={isSidebarOpen} templates={templates} universe={universe} initialData={selectedEntity} onSave={(d) => saveEntity('characters', d)} onCancel={() => {setIsEditing(false); setSelectedEntity(null);}} />
            )}
            {['factions', 'locations', 'events', 'powers'].includes(activeTab) && isEditing && (
              <GenericEditor isSidebarOpen={isSidebarOpen} type={activeTab} initialData={selectedEntity} universe={universe} onSave={(d) => saveEntity(activeTab, d)} onCancel={() => {setIsEditing(false); setSelectedEntity(null);}} />
            )}

            {activeTab === 'characters' && selectedEntity && !isEditing && (
              <CharacterDetailView char={selectedEntity} universe={universe} templates={templates} onEdit={() => setIsEditing(true)} onBack={() => setSelectedEntity(null)} onDelete={() => deleteEntity('characters', selectedEntity.id)} />
            )}
            {['factions', 'locations', 'events', 'powers'].includes(activeTab) && selectedEntity && !isEditing && (
               <GenericDetailView entity={selectedEntity} type={activeTab} universe={universe} onEdit={() => setIsEditing(true)} onBack={() => setSelectedEntity(null)} onDelete={() => deleteEntity(activeTab, selectedEntity.id)} />
            )}

            {activeTab === 'settings' && <TemplateManager templates={templates} setTemplates={setTemplates} />}
          </div>
        </div>

        {confirmDialog.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-neutral-900 border border-neutral-700 rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-fade-in-up">
              <h3 className="text-xl font-fantasy text-white mb-2">Confirmation requise</h3>
              <p className="text-neutral-400 text-sm mb-8">{confirmDialog.message}</p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setConfirmDialog({ isOpen: false, message: '', onConfirm: null })} className="px-4 py-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors text-sm font-medium">Annuler</button>
                <button onClick={confirmDialog.onConfirm} className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all text-sm font-bold border border-red-500/20">Supprimer</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ==========================================
// OUTILS SPECIFIQUES : UPLOAD IMAGE LOCAL / RECUPERATION
// ==========================================

const ImageCropperModal = ({ file, onCrop, onCancel }) => {
  const [src, setSrc] = useState(null);
  const imageRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => setSrc(e.target.result);
    reader.readAsDataURL(file);
  }, [file]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPos({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const generateCrop = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const BOX_SIZE = 300; 
    canvas.width = BOX_SIZE; canvas.height = BOX_SIZE;

    const img = imageRef.current;
    if(!img) return onCancel();
    
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, BOX_SIZE, BOX_SIZE);
    
    ctx.save();
    ctx.translate(BOX_SIZE/2, BOX_SIZE/2);
    ctx.scale(scale, scale);
    
    ctx.drawImage(
      img, 
      -(img.naturalWidth / 2) + (pos.x / scale), 
      -(img.naturalHeight / 2) + (pos.y / scale)
    );
    ctx.restore();

    onCrop(canvas.toDataURL('image/jpeg', 0.8));
  };

  if(!src) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-neutral-900 border border-neutral-700 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col animate-fade-in-up">
        <h3 className="text-xl font-fantasy text-white mb-4">Recadrer l'image</h3>
        <div className="relative w-full aspect-square bg-neutral-950 overflow-hidden rounded-xl border-2 border-neutral-800 mb-6 flex items-center justify-center"
             onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
           <img 
             ref={imageRef} src={src} alt="Preview" draggable={false}
             style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`, cursor: isDragging ? 'grabbing' : 'grab', userSelect: 'none' }}
             className="max-w-none origin-center"
             onLoad={(e) => {
                const minScale = 300 / Math.min(e.target.naturalWidth, e.target.naturalHeight);
                setScale(minScale);
             }}
           />
           <div className="absolute inset-0 pointer-events-none border-4 border-purple-500/50 rounded-xl" style={{boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)'}}></div>
        </div>

        <div className="flex items-center gap-4 mb-8 px-4">
          <ZoomOut size={18} className="text-neutral-400" />
          <input type="range" min="0.1" max="3" step="0.05" value={scale} onChange={e => setScale(parseFloat(e.target.value))} className="flex-1 accent-purple-500" />
          <ZoomIn size={18} className="text-neutral-400" />
        </div>

        <div className="flex justify-end gap-3 mt-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors text-sm font-medium">Annuler</button>
          <button onClick={generateCrop} className="px-6 py-2 bg-white hover:bg-neutral-200 text-black rounded-xl transition-all text-sm font-bold">Valider le recadrage</button>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// COMPOSANTS UI & DASHBOARD
// ==========================================

const Dashboard = ({ data }) => {
  const connectionCount = data.characters.reduce((acc, c) => acc + (c.relations?.length || 0), 0);
  
  return (
    <div className="space-y-12 animate-fade-in-up">
      <header>
        <h1 className="font-fantasy text-4xl lg:text-5xl text-white mb-3">Le Nexus Central</h1>
        <p className="text-neutral-400 text-lg">Votre base de données est prête. Construisez votre monde.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Entités Créées" count={data.characters.length} icon={Users} hex="#a855f7" />
        <StatCard title="Factions" count={data.factions.length} icon={Flag} hex="#f97316" />
        <StatCard title="Événements" count={(data.events || []).length} icon={Clock} hex="#10b981" />
        <StatCard title="Relations" count={connectionCount} icon={LinkIcon} hex="#06b6d4" />
      </div>
    </div>
  );
}

const StatCard = ({ title, count, icon: Icon, hex }) => (
  <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
    <div className="absolute -right-6 -top-6 w-32 h-32 opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity duration-500" style={{backgroundColor: hex}}></div>
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-neutral-400 text-xs font-semibold mb-1 uppercase tracking-wider">{title}</p>
        <h3 className="text-4xl font-bold text-white font-fantasy">{count}</h3>
      </div>
      <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800" style={{color: hex}}><Icon size={24} /></div>
    </div>
  </div>
);

const Avatar = ({ src, fallback, size = 'md', color }) => {
  const sizes = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-24 h-24', xl: 'w-40 h-40' };
  const borderStyle = color ? { borderBottom: `2px solid ${color}` } : {};
  return (
    <div className={`${sizes[size]} rounded-xl bg-neutral-900 flex items-center justify-center overflow-hidden border border-neutral-800 flex-shrink-0`} style={borderStyle}>
      {src ? <img src={src} alt="" className="w-full h-full object-cover" /> : <div className="text-neutral-600">{fallback}</div>}
    </div>
  );
}

// ==========================================
// LISTES & CARTES (GRIDS)
// ==========================================

const EntityGrid = ({ title, icon: Icon, color, data, query, onAdd, onSelect, renderCard }) => {
  const filteredData = useMemo(() => {
    if(!query) return data;
    const q = query.toLowerCase();
    return data.filter(item => item.name?.toLowerCase().includes(q) || item.tags?.some(t => t.toLowerCase().includes(q)));
  }, [data, query]);

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-fantasy text-3xl text-white flex items-center gap-3">
          <Icon size={28} className={`text-${color}-500`} />{title}
        </h1>
        <button onClick={onAdd} className={`flex items-center gap-2 px-5 py-2.5 bg-white text-black hover:bg-neutral-200 rounded-xl transition-all font-semibold text-sm`}>
          <Plus size={18} /> Créer
        </button>
      </div>

      {filteredData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-neutral-600 border border-dashed border-neutral-800 rounded-2xl bg-neutral-900/30">
          <Icon size={48} className="mb-4 opacity-50" />
          <p className="text-lg">Aucune donnée trouvée.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredData.map(item => (
            <div key={item.id} onClick={() => onSelect(item)} className="cursor-pointer h-full">{renderCard(item)}</div>
          ))}
        </div>
      )}
    </div>
  );
};

const CharacterCard = ({ char, templates, factions }) => {
  const templateName = templates.find(t => t.id === char.templateId)?.name || 'Inconnu';
  const factionName = factions.find(f => f.id === char.factionId)?.name;
  const defaultVersion = char.versions ? char.versions[0] : { image: char.image, data: char.data };
  const auraColor = defaultVersion?.data?.f_color || '#3f3f46';

  return (
    <div className="flex flex-col h-full bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-800 hover:border-neutral-600 transition-all duration-300 group">
      <div className="h-48 relative overflow-hidden bg-neutral-950">
        {defaultVersion?.image ? (
          <img src={defaultVersion.image} alt={char.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100" />
        ) : (
          <div className="w-full h-full flex items-center justify-center"><Users size={40} className="text-neutral-800" /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-1" style={{ backgroundColor: auraColor }}></div>
      </div>
      <div className="p-5 flex-1 flex flex-col bg-neutral-900">
        <h3 className="font-fantasy text-lg font-bold text-white mb-1">{char.name}</h3>
        <p className="text-xs text-neutral-400 mb-4">{templateName}</p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {char.tags?.slice(0,2).map(t => <span key={t} className="px-2 py-0.5 bg-neutral-800 border border-neutral-700 text-[10px] uppercase tracking-wider text-neutral-300 rounded-md">{t}</span>)}
        </div>
        {factionName && (
           <div className="flex items-center gap-1.5 text-xs text-neutral-500 mt-auto pt-3 border-t border-neutral-800">
             <Flag size={12} className="text-orange-500"/> {factionName}
           </div>
        )}
      </div>
    </div>
  )
};

const FactionCard = ({ faction, allCharacters }) => {
  const namedMembersCount = allCharacters.filter(c => c.factionId === faction.id).length;
  
  return (
    <div className="p-6 h-full bg-neutral-900 rounded-2xl border border-neutral-800 hover:border-orange-500/50 transition-all group relative overflow-hidden flex flex-col">
      <div className="absolute -right-4 -bottom-4 text-orange-500/5 group-hover:text-orange-500/10 group-hover:scale-110 transition-all duration-500 pointer-events-none"><Flag size={100} /></div>
      <div className="relative z-10 flex flex-col h-full">
        <h3 className="font-fantasy text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">{faction.name}</h3>
        <div className="flex gap-2 mb-4 flex-wrap">
          <span className="text-xs font-medium px-2 py-1 bg-neutral-950 text-neutral-400 border border-neutral-800 rounded-md inline-block">{faction.type || 'Organisation'}</span>
          {faction.status && <span className="text-xs font-medium px-2 py-1 bg-neutral-800 text-neutral-300 rounded-md inline-block">{faction.status}</span>}
        </div>
        <p className="text-sm text-neutral-400 line-clamp-2 mb-6">{faction.description}</p>
        <div className="text-xs text-neutral-500 flex items-center justify-between mt-auto pt-4 border-t border-neutral-800">
          <span className="flex items-center gap-2">
            <Users size={14}/> 
            {faction.memberCount ? `${faction.memberCount} membres` : `${namedMembersCount} membres nommés`}
          </span>
          {faction.influence && <span className="font-bold text-orange-500">Inf: {faction.influence}/5</span>}
        </div>
      </div>
    </div>
  );
};

const LocationCard = ({ location }) => (
  <div className="h-full bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-800 hover:border-emerald-500/50 transition-all group flex flex-col">
    <div className="h-32 bg-neutral-950 relative flex-shrink-0">
      {location.image ? <img src={location.image} alt="" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity"/> : <MapIcon size={32} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-neutral-800"/>}
      {location.dangerLevel && <span className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-1 rounded border bg-neutral-900/80 backdrop-blur-md rank-${location.dangerLevel}`}>DANGER: {location.dangerLevel}</span>}
    </div>
    <div className="p-5 flex-1 flex flex-col">
      <h3 className="font-fantasy text-lg font-bold text-white mb-1">{location.name}</h3>
      <span className="text-xs text-emerald-500 mb-2">{location.type}</span>
      {location.climate && <span className="text-xs text-neutral-400 mt-auto pt-2">{location.climate}</span>}
    </div>
  </div>
);

const PowerCard = ({ power }) => (
  <div className="p-6 h-full bg-neutral-900 rounded-2xl border border-neutral-800 hover:border-cyan-500/50 transition-all flex flex-col relative overflow-hidden group">
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3"><div className="text-cyan-500"><Zap size={20} /></div><h3 className="font-fantasy text-lg font-bold text-white">{power.name}</h3></div>
      {power.rarity && <span className={`text-[10px] font-bold px-2 py-0.5 rounded border rank-${power.rarity}`}>{power.rarity}</span>}
    </div>
    <span className="inline-block px-2 py-1 bg-neutral-950 border border-neutral-800 text-neutral-400 text-xs rounded-md mb-3 w-max">{power.type}</span>
    <p className="text-sm text-neutral-400 line-clamp-3">{power.description}</p>
  </div>
);

const TimelineView = ({ events, query, onAdd, onSelect }) => {
  const sortedEvents = useMemo(() => {
    let evs = [...events].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    if (query) evs = evs.filter(e => e.title.toLowerCase().includes(query.toLowerCase()));
    return evs;
  }, [events, query]);

  return (
    <div className="space-y-8 animate-fade-in-up max-w-3xl mx-auto">
      <div className="flex justify-between items-center border-b border-neutral-800 pb-6 mb-10">
        <h1 className="font-fantasy text-3xl text-white flex items-center gap-3"><Clock size={28} className="text-indigo-400" /> Chronologie</h1>
        <button onClick={onAdd} className="px-4 py-2 bg-white text-black hover:bg-neutral-200 font-semibold text-sm rounded-xl transition-all">Ajouter</button>
      </div>

      <div className="relative border-l border-neutral-700 ml-4 space-y-10 pb-10">
        {sortedEvents.map((ev) => (
          <div key={ev.id} className="relative pl-8 cursor-pointer group" onClick={() => onSelect(ev)}>
            <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 bg-indigo-500 rounded-full group-hover:scale-150 transition-transform shadow-[0_0_10px_rgba(99,102,241,0.8)]"></div>
            <div className="bg-neutral-900 p-6 rounded-2xl border border-neutral-800 group-hover:border-indigo-500/50 transition-colors">
              <span className="text-indigo-400 font-bold text-xs tracking-widest uppercase mb-2 block">{ev.date || `Ordre #${ev.order}`}</span>
              <h3 className="font-fantasy text-xl text-white mb-2">{ev.title}</h3>
              {ev.impact && <div className="flex gap-1 mb-3">{RATINGS.map(r => (<div key={r} className={`w-4 h-1.5 rounded-full ${r <= ev.impact ? 'bg-indigo-500 shadow-[0_0_5px_rgba(99,102,241,0.5)]' : 'bg-neutral-800'}`}></div>))}</div>}
              <p className="text-neutral-400 text-sm leading-relaxed">{ev.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==========================================
// VUES DÉTAILLÉES (READ-ONLY)
// ==========================================

const CharacterDetailView = ({ char, universe, templates, onEdit, onBack, onDelete }) => {
  const template = templates.find(t => t.id === char.templateId);
  const faction = universe.factions.find(f => f.id === char.factionId);
  
  const versions = char.versions && char.versions.length > 0 ? char.versions : [{ id: 'base', name: 'Original', image: char.image, data: char.data || {}, powers: char.powers || [] }];
  const [activeVersionIndex, setActiveVersionIndex] = useState(0);
  const activeVersion = versions[activeVersionIndex];
  
  const [activeViewTab, setActiveViewTab] = useState('idcard');

  const powers = universe.powers.filter(p => activeVersion.powers?.includes(p.id));
  const allRels = char.relations || [];
  const auraColor = activeVersion.data?.f_color || '#3f3f46';

  const generalFields = [];
  const loreFields = [];
  
  template?.fields.forEach(f => {
    if (f.type === 'color' || !activeVersion.data[f.id]) return;
    if (f.section?.toLowerCase() === 'lore') loreFields.push(f);
    else generalFields.push(f);
  });

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-neutral-900 transition-colors text-sm">
            <ChevronRight size={16} className="rotate-180" /> Retour
          </button>
          
          {versions.length > 1 && (
            <div className="flex items-center bg-neutral-900 rounded-lg p-1 border border-neutral-800">
              {versions.map((v, idx) => (
                <button key={v.id} onClick={() => setActiveVersionIndex(idx)} className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${activeVersionIndex === idx ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}>
                  {v.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button onClick={onEdit} className="px-4 py-2 bg-white text-black hover:bg-neutral-200 rounded-lg font-medium text-sm flex items-center gap-2"><Edit3 size={14}/> Modifier</button>
          <button onClick={onDelete} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 size={16}/></button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-neutral-900 rounded-3xl border border-neutral-800 p-8 text-center relative overflow-hidden id-card-bg shadow-2xl">
            <div className="absolute top-0 inset-x-0 h-32 opacity-20 blur-2xl" style={{ backgroundColor: auraColor }}></div>
            
            <div className="w-48 h-48 mx-auto rounded-full bg-neutral-950 border-4 shadow-2xl overflow-hidden relative z-10 mb-6" style={{ borderColor: auraColor }}>
              {activeVersion.image ? <img src={activeVersion.image} alt={char.name} className="w-full h-full object-cover" /> : <Users size={64} className="m-auto text-neutral-700 h-full"/>}
            </div>
            
            <h1 className="font-fantasy text-3xl font-bold text-white mt-6 mb-2">{char.name}</h1>
            {versions.length > 1 && <span className="block text-xs font-medium text-neutral-400 mb-4 uppercase tracking-widest">{activeVersion.name}</span>}

            <div className="flex flex-wrap justify-center gap-2 mb-6">
               {char.tags?.map(t => <span key={t} className="px-2.5 py-1 bg-neutral-950 border border-neutral-800 text-neutral-300 rounded-md text-xs font-semibold">{t}</span>)}
            </div>

            {faction && (
               <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 text-left flex items-center gap-4">
                 <div className="p-3 bg-neutral-900 rounded-lg border border-neutral-800"><Flag size={20} className="text-orange-500"/></div>
                 <div>
                   <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-500 block">Allégeance</span>
                   <span className="font-medium text-white">{faction.name}</span>
                 </div>
               </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col h-full">
          <div className="flex gap-2 border-b border-neutral-800 mb-6 overflow-x-auto scroll-custom">
             <button onClick={() => setActiveViewTab('idcard')} className={`px-6 py-3 font-medium text-sm transition-all border-b-2 whitespace-nowrap ${activeViewTab === 'idcard' ? 'text-white border-white' : 'text-neutral-500 border-transparent hover:text-neutral-300'}`}>Carte d'Identité & Stats</button>
             <button onClick={() => setActiveViewTab('lore')} className={`px-6 py-3 font-medium text-sm transition-all border-b-2 whitespace-nowrap ${activeViewTab === 'lore' ? 'text-white border-white' : 'text-neutral-500 border-transparent hover:text-neutral-300'}`}>Histoire & Lore</button>
             <button onClick={() => setActiveViewTab('powers')} className={`px-6 py-3 font-medium text-sm transition-all border-b-2 whitespace-nowrap ${activeViewTab === 'powers' ? 'text-white border-white' : 'text-neutral-500 border-transparent hover:text-neutral-300'}`}>Grimoire ({powers.length})</button>
             <button onClick={() => setActiveViewTab('relations')} className={`px-6 py-3 font-medium text-sm transition-all border-b-2 whitespace-nowrap ${activeViewTab === 'relations' ? 'text-white border-white' : 'text-neutral-500 border-transparent hover:text-neutral-300'}`}>Réseau ({allRels.length})</button>
          </div>

          <div className="bg-neutral-900 rounded-3xl border border-neutral-800 p-8 flex-1">
            {activeViewTab === 'idcard' && (
              <div className="animate-fade-in-up">
                 <h2 className="font-fantasy text-2xl text-white mb-6 flex items-center gap-3"><Book size={24} className="text-neutral-500"/> Informations Générales</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
                   {generalFields.map(f => {
                     const val = activeVersion.data[f.id];
                     
                     if(f.type === 'rank') {
                       return (
                         <div key={f.id}>
                           <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-2">{f.label}</p>
                           <span className={`px-4 py-1.5 rounded-lg border-2 text-sm font-bold tracking-widest rank-${val}`}>{val}</span>
                         </div>
                       )
                     }
                     if(f.type === 'rating') {
                       return (
                         <div key={f.id}>
                           <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-2">{f.label}</p>
                           <div className="flex gap-1.5">
                             {RATINGS.map(r => (
                               <div key={r} className={`w-8 h-2 rounded-full ${r <= val ? 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'bg-neutral-800'}`}></div>
                             ))}
                           </div>
                         </div>
                       )
                     }

                     return (
                       <div key={f.id} className={f.type === 'longtext' ? 'md:col-span-2' : ''}>
                         <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-1.5">{f.label}</p>
                         {f.type === 'longtext' ? (
                           <p className="text-neutral-300 text-sm leading-relaxed whitespace-pre-line bg-neutral-950 p-4 rounded-xl border border-neutral-800">{val}</p>
                         ) : (
                           <p className="text-lg text-white font-medium">{val}</p>
                         )}
                       </div>
                     )
                   })}
                 </div>
              </div>
            )}

            {activeViewTab === 'lore' && (
               <div className="animate-fade-in-up space-y-10">
                 {loreFields.length === 0 && <p className="text-neutral-500 italic">Aucun document historique trouvé pour ce sujet.</p>}
                 {loreFields.map(f => {
                   const val = activeVersion.data[f.id];
                   return (
                     <div key={f.id}>
                       <h3 className="font-fantasy text-xl text-white mb-4 border-l-2 pl-4" style={{borderColor: auraColor}}>{f.label}</h3>
                       <p className="text-neutral-300 text-[15px] leading-8 whitespace-pre-line text-justify columns-1 md:columns-2 gap-8">{val}</p>
                     </div>
                   )
                 })}
               </div>
            )}

            {activeViewTab === 'powers' && (
              <div className="animate-fade-in-up space-y-4">
                 {powers.length === 0 && <p className="text-neutral-500 italic">Aucune capacité répertoriée dans le Grimoire.</p>}
                 {powers.map(p => (
                   <div key={p.id} className="bg-neutral-950 p-6 rounded-2xl border border-neutral-800 flex flex-col md:flex-row gap-6">
                     <div className="md:w-1/3 border-b md:border-b-0 md:border-r border-neutral-800 pb-4 md:pb-0 md:pr-6">
                       <h3 className="font-fantasy text-xl font-bold text-white mb-2">{p.name}</h3>
                       <span className="text-[10px] uppercase tracking-wide text-cyan-500 border border-cyan-900 bg-cyan-950 px-2.5 py-1 rounded-md">{p.type}</span>
                     </div>
                     <div className="md:w-2/3 space-y-4">
                       <p className="text-neutral-300 text-sm leading-relaxed">{p.description}</p>
                       {(p.effects || p.limits) && (
                         <div className="grid grid-cols-2 gap-4 mt-4">
                            {p.effects && <div><span className="text-[10px] text-purple-400 font-bold block mb-1">EFFETS</span><p className="text-xs text-neutral-400">{p.effects}</p></div>}
                            {p.limits && <div><span className="text-[10px] text-orange-400 font-bold block mb-1">LIMITES</span><p className="text-xs text-neutral-400">{p.limits}</p></div>}
                         </div>
                       )}
                     </div>
                   </div>
                 ))}
               </div>
            )}

            {activeViewTab === 'relations' && (
              <div className="animate-fade-in-up">
                 {allRels.length === 0 && <p className="text-neutral-500 italic">Entité isolée. Aucun lien détecté.</p>}
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   {allRels.map((rel, idx) => {
                      const target = universe.characters.find(c => c.id === rel.targetId);
                      if(!target) return null;
                      return (
                        <div key={idx} className="flex items-center gap-4 bg-neutral-950 p-4 rounded-2xl border border-neutral-800 hover:border-neutral-600 transition-colors cursor-pointer">
                          <Avatar src={target.image || target.versions?.[0]?.image} size="md" fallback={<Users size={16}/>} />
                          <div>
                            <p className="text-[10px] text-pink-500 uppercase font-bold tracking-wider mb-1">{rel.type}</p>
                            <p className="text-base text-white font-medium">{target.name}</p>
                          </div>
                        </div>
                      )
                   })}
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const GenericDetailView = ({ entity, type, universe, onEdit, onBack, onDelete }) => {
  const isFaction = type === 'factions';
  const isEvent = type === 'events';
  const isLocation = type === 'locations';
  const isPower = type === 'powers';
  const members = isFaction ? universe.characters.filter(c => c.factionId === entity.id) : [];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up pb-12">
      <div className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-neutral-900 transition-colors text-sm"><ChevronRight size={16} className="rotate-180" /> Retour</button>
        <div className="flex gap-2">
          <button onClick={onEdit} className="px-4 py-2 bg-white text-black hover:bg-neutral-200 rounded-lg font-medium text-sm">Modifier</button>
          <button onClick={onDelete} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 size={16}/></button>
        </div>
      </div>

      <div className="bg-neutral-900 rounded-3xl border border-neutral-800 overflow-hidden shadow-2xl">
        {entity.image && (
          <div className="h-64 w-full relative bg-neutral-950">
            <img src={entity.image} alt="" className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent"></div>
          </div>
        )}
        
        <div className="p-8 lg:p-12">
           <h1 className="font-fantasy text-4xl font-bold text-white mb-6">{entity.name || entity.title}</h1>
           
           <div className="flex flex-wrap gap-3 mb-10">
             {(entity.type || entity.date) && <span className="text-sm font-medium px-4 py-1.5 bg-neutral-800 text-neutral-200 rounded-lg border border-neutral-700">{entity.type || entity.date}</span>}
             {isFaction && entity.influence && <span className="text-sm font-medium px-4 py-1.5 bg-orange-500/10 text-orange-400 rounded-lg border border-orange-500/20">Influence: {entity.influence}/5</span>}
             {isFaction && entity.status && <span className="text-sm font-medium px-4 py-1.5 bg-neutral-800 text-neutral-300 rounded-lg">Statut: {entity.status}</span>}
             {isLocation && entity.dangerLevel && <span className={`text-sm font-bold px-4 py-1.5 rounded-lg border-2 rank-${entity.dangerLevel}`}>Danger: {entity.dangerLevel}</span>}
             {isEvent && entity.impact && <span className="text-sm font-medium px-4 py-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">Impact Historique: {entity.impact}/5</span>}
             {isPower && entity.rarity && <span className={`text-sm font-bold px-4 py-1.5 rounded-lg border-2 rank-${entity.rarity}`}>Rareté: {entity.rarity}</span>}
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10 bg-neutral-950 p-6 rounded-2xl border border-neutral-800">
             {isFaction && (
               <>
                 {entity.memberCount && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Effectif Total</span><span className="text-base text-white font-medium">{entity.memberCount}</span></div>}
                 {entity.headquarters && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Quartier Général</span><span className="text-base text-white font-medium">{entity.headquarters}</span></div>}
                 {entity.alignment && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Alignement</span><span className="text-base text-white font-medium">{entity.alignment}</span></div>}
               </>
             )}
             {isLocation && (
               <>
                 {entity.climate && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Climat</span><span className="text-base text-white font-medium">{entity.climate}</span></div>}
                 {entity.ruler && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Dirigeant(s)</span><span className="text-base text-white font-medium">{entity.ruler}</span></div>}
               </>
             )}
             {isEvent && (
               <>
                 {entity.era && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Ère / Âge</span><span className="text-base text-white font-medium">{entity.era}</span></div>}
                 {entity.casualties && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Conséquences</span><span className="text-base text-white font-medium">{entity.casualties}</span></div>}
               </>
             )}
             {isPower && (
               <>
                 {entity.origin && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Élément / Origine</span><span className="text-base text-white font-medium">{entity.origin}</span></div>}
                 {entity.manaCost && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Coût</span><span className="text-base text-white font-medium">{entity.manaCost}</span></div>}
                 {entity.castingTime && <div><span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Incantation</span><span className="text-base text-white font-medium">{entity.castingTime}</span></div>}
               </>
             )}
           </div>

           <div className="prose prose-invert prose-lg max-w-none text-neutral-300 leading-relaxed whitespace-pre-line mb-8">
             {entity.description || <span className="text-neutral-600 italic">Aucune description détaillée fournie.</span>}
           </div>

           {isFaction && members.length > 0 && (
             <div className="pt-8 border-t border-neutral-800">
               <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-500 mb-6 flex items-center gap-2"><Users size={18} className="text-orange-500"/> Personnages connus ({members.length})</h3>
               <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                 {members.map(m => (
                   <div key={m.id} className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 flex items-center gap-3 hover:border-neutral-600 transition-colors">
                     <Avatar src={m.image || m.versions?.[0]?.image} size="sm" fallback={<Users size={12}/>} />
                     <span className="text-sm font-medium text-white truncate">{m.name}</span>
                   </div>
                 ))}
               </div>
             </div>
           )}

           {isPower && (entity.effects || entity.limits) && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 border-t border-neutral-800 pt-8">
               {entity.effects && (
                 <div>
                   <h4 className="text-purple-400 text-xs uppercase font-bold mb-3 flex items-center gap-2"><Zap size={14}/> Effets Actifs</h4>
                   <p className="text-sm text-neutral-300 bg-neutral-950 p-5 rounded-xl border border-neutral-800 leading-relaxed">{entity.effects}</p>
                 </div>
               )}
               {entity.limits && (
                 <div>
                   <h4 className="text-orange-400 text-xs uppercase font-bold mb-3 flex items-center gap-2"><Settings size={14}/> Limites & Contraintes</h4>
                   <p className="text-sm text-neutral-300 bg-neutral-950 p-5 rounded-xl border border-neutral-800 leading-relaxed">{entity.limits}</p>
                 </div>
               )}
             </div>
           )}
        </div>
      </div>
    </div>
  )
}

// ==========================================
// EDITEURS (FORMULAIRES)
// ==========================================

const CharacterEditor = ({ templates, universe, initialData, onSave, onCancel, isSidebarOpen }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [tags, setTags] = useState(initialData?.tags?.join(', ') || '');
  const [factionId, setFactionId] = useState(initialData?.factionId || '');
  const [relations, setRelations] = useState(initialData?.relations || []);
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialData?.templateId || templates[0]?.id || '');
  
  const baseDefaultVersion = { id: 'v_base', name: 'Original', image: '', data: {}, powers: [] };
  const initialVersions = initialData?.versions || (initialData ? [{ ...baseDefaultVersion, image: initialData.image, data: initialData.data, powers: initialData.powers }] : [baseDefaultVersion]);
  
  const [versions, setVersions] = useState(initialVersions);
  const [activeVersionIndex, setActiveVersionIndex] = useState(0);
  const activeVersion = versions[activeVersionIndex];

  const [versionToDelete, setVersionToDelete] = useState(null);

  const fileInputRef = useRef(null);
  const [fileToCrop, setFileToCrop] = useState(null);

  const currentTemplate = templates.find(t => t.id === selectedTemplateId);

  const sections = useMemo(() => {
    if(!currentTemplate) return {};
    const grouped = {};
    currentTemplate.fields.forEach(f => {
      const sec = f.section || 'Général';
      if(!grouped[sec]) grouped[sec] = [];
      grouped[sec].push(f);
    });
    return grouped;
  }, [currentTemplate]);

  const updateActiveVersion = (updates) => {
    setVersions(versions.map((v, idx) => idx === activeVersionIndex ? { ...v, ...updates } : v));
  };

  const handleFieldChange = (fieldId, value) => {
    updateActiveVersion({ data: { ...activeVersion.data, [fieldId]: value } });
  };

  const handlePowerToggle = (powerId) => {
    const p = activeVersion.powers || [];
    updateActiveVersion({ powers: p.includes(powerId) ? p.filter(x => x !== powerId) : [...p, powerId] });
  };

  const addVersion = () => {
    setVersions([...versions, { id: `v_${Date.now()}`, name: `Version ${versions.length + 1}`, image: '', data: {}, powers: [] }]);
    setActiveVersionIndex(versions.length);
  };

  const requestDeleteVersion = (idx) => {
    if(versions.length === 1) return;
    setVersionToDelete(idx);
  };

  const confirmDeleteVersion = () => {
    if(versionToDelete === null) return;
    const newV = versions.filter((_, i) => i !== versionToDelete);
    setVersions(newV);
    if(activeVersionIndex >= newV.length) setActiveVersionIndex(0);
    setVersionToDelete(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: initialData?.id,
      name, 
      tags: tags.split(',').map(t=>t.trim()).filter(Boolean), 
      factionId, 
      relations, 
      templateId: selectedTemplateId,
      versions
    });
  };

  if (!templates.length) return <div className="p-10 text-center text-neutral-500">Créez d'abord un Modèle dans la Forge.</div>;

  return (
    <div className="max-w-5xl mx-auto animate-fade-in-up pb-24 relative">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="font-fantasy text-3xl text-white">{initialData ? 'Modification' : 'Création de Personnage'}</h2>
      </div>

      {fileToCrop && <ImageCropperModal file={fileToCrop} onCancel={() => setFileToCrop(null)} onCrop={(b64) => { updateActiveVersion({ image: b64 }); setFileToCrop(null); }} />}

      <form id="char-form" onSubmit={handleSubmit} className="space-y-8">
        
        <div className="bg-neutral-900 rounded-3xl border border-neutral-800 p-8">
          <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-500 mb-6 flex items-center gap-2"><Settings size={16}/> Paramètres du Personnage (Global)</h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
             <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Modèle *</label>
                <select value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)} disabled={!!initialData} className="form-input disabled:opacity-50">
                  {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
             </div>
             <div className="md:col-span-5">
                <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Nom Complet *</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} className="form-input font-fantasy text-xl text-white" placeholder="Ex: Arthur Pendragon" />
             </div>
             <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Faction</label>
                <select value={factionId} onChange={e => setFactionId(e.target.value)} className="form-input">
                  <option value="">Indépendant</option>
                  {universe.factions.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
             </div>
             <div className="md:col-span-6">
                <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Tags (virgule)</label>
                <input type="text" value={tags} onChange={e => setTags(e.target.value)} className="form-input" placeholder="Héros, Magie..." />
             </div>
          </div>
        </div>

        <div className="bg-neutral-950 p-2 rounded-2xl border border-neutral-800 flex items-center justify-between">
           <div className="flex gap-2 overflow-x-auto scroll-custom p-1">
             {versions.map((v, idx) => (
               <button key={v.id} type="button" onClick={() => setActiveVersionIndex(idx)} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap border-2 ${activeVersionIndex === idx ? 'bg-neutral-900 border-neutral-700 text-white shadow-lg' : 'border-transparent text-neutral-500 hover:text-neutral-300'}`}>
                 {v.name}
               </button>
             ))}
           </div>
           <button type="button" onClick={addVersion} className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded-xl font-bold text-sm ml-4 whitespace-nowrap"><Copy size={16}/> Nouvelle Version</button>
        </div>

        <div className="space-y-8 animate-fade-in-up border-2 border-neutral-800/50 p-6 rounded-3xl bg-neutral-900/40">
           <div className="flex flex-col md:flex-row gap-8 items-start">
             <div className="w-full md:w-48 flex flex-col items-center gap-4">
               <div className="w-40 h-40 rounded-3xl bg-neutral-950 border border-neutral-700 flex items-center justify-center overflow-hidden relative group">
                  {activeVersion.image ? <img src={activeVersion.image} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="text-neutral-700" size={32} />}
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                     <span className="text-xs font-bold text-white flex items-center gap-2"><Upload size={14}/> Changer</span>
                  </div>
               </div>
               <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => { if(e.target.files[0]) setFileToCrop(e.target.files[0]); }} />
               <button type="button" onClick={() => updateActiveVersion({image: ''})} className="text-xs text-red-500 hover:underline">Supprimer image</button>
             </div>

             <div className="flex-1 w-full space-y-6">
                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase text-purple-400">Nom de cette version</label>
                    <input type="text" value={activeVersion.name} onChange={e => updateActiveVersion({name: e.target.value})} className="form-input bg-neutral-950 text-xl font-bold border-purple-500/30 focus:border-purple-500" />
                  </div>
                  {versions.length > 1 && <button type="button" onClick={() => requestDeleteVersion(activeVersionIndex)} className="p-4 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors" title="Supprimer cette version"><Trash2 size={20}/></button>}
                </div>
                
                <p className="text-sm text-neutral-500 bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                  Remplissez ici les statistiques, l'histoire et les pouvoirs spécifiques à <b>{activeVersion.name}</b>.
                </p>
             </div>
           </div>

          {Object.entries(sections).map(([sectionName, fields]) => (
            <div key={sectionName} className="bg-neutral-900 rounded-2xl border border-neutral-800 p-8">
              <h3 className="font-fantasy text-xl text-white mb-6 pb-2 border-b border-neutral-800">{sectionName}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {fields.map(field => {
                  const val = activeVersion.data[field.id] || '';
                  return (
                    <div key={field.id} className={field.type === 'longtext' ? 'md:col-span-2' : ''}>
                      <label className="block text-xs font-bold text-neutral-400 mb-2 uppercase tracking-wide">
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                      </label>
                      
                      {field.type === 'text' && <input type="text" value={val} onChange={e => handleFieldChange(field.id, e.target.value)} required={field.required} className="form-input bg-neutral-950" />}
                      {field.type === 'number' && <input type="number" value={val} onChange={e => handleFieldChange(field.id, e.target.value)} required={field.required} className="form-input bg-neutral-950" />}
                      
                      {field.type === 'rank' && (
                        <div className="flex gap-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800 overflow-x-auto">
                          {RANKS.map(r => (
                            <button type="button" key={r} onClick={() => handleFieldChange(field.id, r)} className={`w-10 h-10 rounded-lg font-bold text-sm transition-all border-2 flex items-center justify-center ${val === r ? 'rank-' + r : 'border-transparent text-neutral-600 hover:bg-neutral-800'}`}>{r}</button>
                          ))}
                        </div>
                      )}

                      {field.type === 'rating' && (
                        <div className="flex gap-2 items-center h-12">
                          {RATINGS.map(r => (
                            <button type="button" key={r} onClick={() => handleFieldChange(field.id, r)} className={`w-12 h-3 rounded-full transition-all ${val >= r ? 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.4)]' : 'bg-neutral-800 hover:bg-neutral-700'}`}></button>
                          ))}
                          <span className="ml-3 text-xs font-bold text-neutral-500">{val || 0} / 5</span>
                        </div>
                      )}

                      {field.type === 'color' && (
                        <div className="flex items-center gap-3">
                          <input type="color" value={val || '#3f3f46'} onChange={e => handleFieldChange(field.id, e.target.value)} className="h-10 w-16 rounded cursor-pointer bg-neutral-950 border border-neutral-800" />
                          <span className="text-neutral-500 text-sm font-mono">{val || '#3f3f46'}</span>
                        </div>
                      )}
                      
                      {field.type === 'longtext' && <textarea rows={4} value={val} onChange={e => handleFieldChange(field.id, e.target.value)} required={field.required} className="form-input bg-neutral-950 leading-relaxed resize-y"></textarea>}
                      
                      {field.type === 'select' && (
                        <select value={val || ''} onChange={e => handleFieldChange(field.id, e.target.value)} required={field.required} className="form-input bg-neutral-950">
                          <option value="">Sélectionner...</option>
                          {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-8">
             <h3 className="font-fantasy text-xl text-cyan-400 mb-6 flex items-center gap-2"><Zap size={20}/> Pouvoirs assignés</h3>
             <div className="flex flex-wrap gap-3">
               {universe.powers.map(p => {
                 const isSelected = activeVersion.powers?.includes(p.id);
                 return (
                   <button type="button" key={p.id} onClick={() => handlePowerToggle(p.id)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border-2 flex items-center gap-2 ${isSelected ? 'bg-cyan-900/30 border-cyan-500 text-cyan-300' : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:border-neutral-600'}`}>
                     {isSelected && <Zap size={14}/>} {p.name}
                   </button>
                 )
               })}
               {universe.powers.length === 0 && <span className="text-neutral-600 text-sm italic">Créez des pouvoirs dans le Grimoire.</span>}
             </div>
          </div>
        </div>

        <div className="bg-neutral-900 rounded-3xl border border-neutral-800 p-8">
           <div className="flex justify-between items-center mb-6">
             <h3 className="font-fantasy text-xl text-pink-400 flex items-center gap-2"><Heart size={20}/> Relations Globales</h3>
             <button type="button" onClick={() => setRelations([...relations, {targetId: '', type: ''}])} className="text-xs font-semibold px-4 py-2 bg-neutral-800 text-white rounded-xl hover:bg-neutral-700">+ Nouveau Lien</button>
           </div>
           <div className="space-y-3">
             {relations.map((rel, idx) => (
               <div key={idx} className="flex flex-col md:flex-row gap-3 items-center bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                 <select value={rel.targetId} onChange={e => { const r=[...relations]; r[idx].targetId = e.target.value; setRelations(r); }} className="form-input md:w-1/3">
                   <option value="">Sélectionner entité...</option>
                   {universe.characters.filter(c => c.id !== initialData?.id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                 </select>
                 <span className="text-neutral-500 text-sm">est</span>
                 <input type="text" placeholder="Type (Ex: Ennemi juré)" value={rel.type} onChange={e => { const r=[...relations]; r[idx].type = e.target.value; setRelations(r); }} className="form-input md:w-1/3" />
                 <button type="button" onClick={() => setRelations(relations.filter((_, i) => i !== idx))} className="p-3 text-neutral-500 hover:text-red-500 hover:bg-neutral-900 rounded-xl ml-auto"><Trash2 size={18}/></button>
               </div>
             ))}
           </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 bg-neutral-900/95 backdrop-blur-xl border-t border-neutral-800 p-4 flex justify-end gap-3 z-40 transition-all duration-300" style={{ left: isSidebarOpen ? '16rem' : '5rem' }}>
          <div className="w-full max-w-5xl mx-auto flex justify-end gap-3 px-6">
            <button type="button" onClick={onCancel} className="px-6 py-2.5 rounded-xl text-neutral-400 hover:text-white font-medium transition-colors">Annuler</button>
            <button type="submit" form="char-form" className="px-8 py-2.5 bg-white text-black hover:bg-neutral-200 rounded-xl transition-all font-bold flex items-center gap-2 shadow-lg shadow-white/10">
              <Save size={18} /> Sauvegarder
            </button>
          </div>
        </div>
      </form>

      {versionToDelete !== null && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-fade-in-up">
            <h3 className="text-xl font-fantasy text-white mb-2">Supprimer la version ?</h3>
            <p className="text-neutral-400 text-sm mb-6">Cette version sera définitivement perdue. Êtes-vous sûr ?</p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setVersionToDelete(null)} className="px-4 py-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 text-sm font-medium">Annuler</button>
              <button type="button" onClick={confirmDeleteVersion} className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl text-sm font-bold border border-red-500/20">Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const GenericEditor = ({ type, initialData, universe, onSave, onCancel, isSidebarOpen }) => {
  const [formData, setFormData] = useState(initialData || {});

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name && !formData.title) return;
    onSave(formData);
  };

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});
  
  const handleRatingChange = (field, val) => setFormData({...formData, [field]: val});

  const isEvent = type === 'event' || type === 'events';
  const isFaction = type === 'faction' || type === 'factions';
  const isLocation = type === 'location' || type === 'locations';
  const isPower = type === 'power' || type === 'powers';

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up pb-24">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="font-fantasy text-3xl text-white capitalize">{initialData ? 'Modifier' : 'Créer'} {type.replace('s', '')}</h2>
      </div>

      <form id="generic-form" onSubmit={handleSubmit} className="space-y-8">
        
        {/* BLOC PRINCIPAL */}
        <div className="bg-neutral-900 rounded-3xl border border-neutral-800 p-8 space-y-6 shadow-lg">
          <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-500 mb-6 pb-2 border-b border-neutral-800">Informations Principales</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">{isEvent ? 'Titre de l\'événement' : 'Nom'} *</label>
              <input name={isEvent ? 'title' : 'name'} value={formData[isEvent ? 'title' : 'name'] || ''} onChange={handleChange} required className="form-input font-fantasy text-xl text-white" />
            </div>

            {isEvent && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Ordre Chronologique (Numérique)</label>
                  <input type="number" name="order" value={formData.order || 0} onChange={handleChange} className="form-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Date affichée (Ex: An 400)</label>
                  <input type="text" name="date" value={formData.date || ''} onChange={handleChange} className="form-input" />
                </div>
              </>
            )}

            {(isFaction || isLocation || isPower) && (
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Type / Catégorie</label>
                <input name="type" value={formData.type || ''} onChange={handleChange} className="form-input" placeholder={isPower ? 'Ex: Magie du Feu, Malédiction...' : ''} />
              </div>
            )}

            {isFaction && (
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Chef / Leader</label>
                <select name="leaderId" value={formData.leaderId || ''} onChange={handleChange} className="form-input">
                  <option value="">Aucun</option>
                  {universe.characters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            )}

            {(isLocation || isFaction) && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Image d'illustration (URL)</label>
                <input name="image" value={formData.image || ''} onChange={handleChange} className="form-input" placeholder="https://..." />
              </div>
            )}
          </div>
        </div>

        {/* BLOC SPÉCIFIQUE */}
        {(isFaction || isLocation || isEvent || isPower) && (
          <div className="bg-neutral-900 rounded-3xl border border-neutral-800 p-8 space-y-6 shadow-lg">
            <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-500 mb-6 pb-2 border-b border-neutral-800">Détails Spécifiques</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* --- FACTIONS --- */}
              {isFaction && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Influence Globale</label>
                    <div className="flex gap-2 items-center h-12">
                      {[1, 2, 3, 4, 5].map(r => (
                        <button type="button" key={r} onClick={() => handleRatingChange('influence', r)} className={`w-12 h-3 rounded-full transition-all ${formData.influence >= r ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-neutral-800 hover:bg-neutral-700'}`}></button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Effectif total (Population/Armée)</label>
                    <input name="memberCount" value={formData.memberCount || ''} onChange={handleChange} className="form-input" placeholder="Ex: 10 000+, Inconnu, Des millions..." />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Statut</label>
                    <select name="status" value={formData.status || ''} onChange={handleChange} className="form-input">
                      <option value="">Sélectionner...</option>
                      <option value="Active">Active</option>
                      <option value="Secrète">Secrète / Ombre</option>
                      <option value="Dissoute">Dissoute</option>
                      <option value="Anéantie">Anéantie</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Quartier Général</label>
                    <input name="headquarters" value={formData.headquarters || ''} onChange={handleChange} className="form-input" placeholder="Ex: Cité de l'Aube" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Alignement</label>
                    <input name="alignment" value={formData.alignment || ''} onChange={handleChange} className="form-input" placeholder="Ex: Loyal Bon, Chaotique..." />
                  </div>
                </>
              )}

              {/* --- LIEUX --- */}
              {isLocation && (
                <>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Niveau de Danger</label>
                    <div className="flex gap-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800 overflow-x-auto">
                      {['F', 'E', 'D', 'C', 'B', 'A', 'S'].map(r => (
                        <button type="button" key={r} onClick={() => handleRatingChange('dangerLevel', r)} className={`w-10 h-10 rounded-lg font-bold text-sm transition-all border-2 flex items-center justify-center ${formData.dangerLevel === r ? 'rank-' + r : 'border-transparent text-neutral-600 hover:bg-neutral-800'}`}>{r}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Climat / Environnement</label>
                    <input name="climate" value={formData.climate || ''} onChange={handleChange} className="form-input" placeholder="Ex: Désertique, Montagneux..." />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Dirigeant / Contrôleur</label>
                    <input name="ruler" value={formData.ruler || ''} onChange={handleChange} className="form-input" placeholder="Ex: Roi des Cendres" />
                  </div>
                </>
              )}

              {/* --- CHRONOLOGIE --- */}
              {isEvent && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Impact Historique</label>
                    <div className="flex gap-2 items-center h-12">
                      {[1, 2, 3, 4, 5].map(r => (
                        <button type="button" key={r} onClick={() => handleRatingChange('impact', r)} className={`w-12 h-3 rounded-full transition-all ${formData.impact >= r ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'bg-neutral-800 hover:bg-neutral-700'}`}></button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Ère / Âge</label>
                    <input name="era" value={formData.era || ''} onChange={handleChange} className="form-input" placeholder="Ex: Premier Âge" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Conséquences / Pertes</label>
                    <input name="casualties" value={formData.casualties || ''} onChange={handleChange} className="form-input" placeholder="Ex: Destruction d'Aethelgard, Magie altérée..." />
                  </div>
                </>
              )}

              {/* --- MAGIE / POUVOIRS --- */}
              {isPower && (
                <>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Rareté / Puissance</label>
                    <div className="flex gap-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800 overflow-x-auto">
                      {['F', 'E', 'D', 'C', 'B', 'A', 'S'].map(r => (
                        <button type="button" key={r} onClick={() => handleRatingChange('rarity', r)} className={`w-10 h-10 rounded-lg font-bold text-sm transition-all border-2 flex items-center justify-center ${formData.rarity === r ? 'rank-' + r : 'border-transparent text-neutral-600 hover:bg-neutral-800'}`}>{r}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Origine / Élément</label>
                    <input name="origin" value={formData.origin || ''} onChange={handleChange} className="form-input" placeholder="Ex: Feu, Obscurité, Don Divin..." />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Temps d'incantation</label>
                    <input name="castingTime" value={formData.castingTime || ''} onChange={handleChange} className="form-input" placeholder="Ex: Instantané, Rituel (1h)..." />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Coût d'utilisation</label>
                    <input name="manaCost" value={formData.manaCost || ''} onChange={handleChange} className="form-input" placeholder="Ex: Élevé (Mana), Vitalité..." />
                  </div>
                </>
              )}

            </div>
          </div>
        )}

        {/* DESCRIPTION & LONG TEXTS */}
        <div className="bg-neutral-900 rounded-3xl border border-neutral-800 p-8 space-y-6 shadow-lg">
          <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-500 mb-6 pb-2 border-b border-neutral-800">Description & Lore</h3>
          
          <div>
            <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase">Histoire Complète / Description Détaillée</label>
            <textarea name="description" rows={6} value={formData.description || ''} onChange={handleChange} className="form-input leading-relaxed resize-y"></textarea>
          </div>

          {isPower && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <label className="block text-xs text-purple-400 uppercase font-bold mb-2">Effets Actifs</label>
                <textarea name="effects" rows={4} value={formData.effects || ''} onChange={handleChange} className="form-input resize-y"/>
              </div>
              <div>
                <label className="block text-xs text-orange-400 uppercase font-bold mb-2">Limites & Contraintes</label>
                <textarea name="limits" rows={4} value={formData.limits || ''} onChange={handleChange} className="form-input resize-y"/>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="fixed bottom-0 left-0 right-0 bg-neutral-900/90 backdrop-blur-md border-t border-neutral-800 p-4 flex justify-end z-40 transition-all duration-300" style={{ left: isSidebarOpen ? '16rem' : '5rem' }}>
           <div className="w-full max-w-4xl mx-auto flex justify-end gap-3 px-6">
            <button type="button" onClick={onCancel} className="px-6 py-2.5 rounded-xl text-neutral-400 hover:text-white font-medium transition-colors">Annuler</button>
            <button type="submit" form="generic-form" className="px-8 py-2.5 bg-white text-black hover:bg-neutral-200 rounded-xl transition-all font-bold flex items-center gap-2 shadow-lg shadow-white/10">
              <Save size={18} /> Enregistrer
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

// ==========================================
// FORGE : TEMPLATE MANAGER (NO-CODE)
// ==========================================

const TemplateManager = ({ templates, setTemplates }) => {
  const [activeId, setActiveId] = useState(templates[0]?.id);
  const activeTemplate = templates.find(t => t.id === activeId);

  const createTpl = () => {
    const id = `tpl_${Date.now()}`;
    setTemplates([...templates, { id, name: 'Nouveau Modèle', fields: [] }]);
    setActiveId(id);
  };

  const updateField = (fId, key, val) => {
    setTemplates(templates.map(t => t.id === activeId ? { ...t, fields: t.fields.map(f => f.id === fId ? { ...f, [key]: val } : f) } : t));
  };
  const addField = () => {
    setTemplates(templates.map(t => t.id === activeId ? { ...t, fields: [...t.fields, { id: `f_${Date.now()}`, label: 'Nouveau', type: 'text', section: 'Général', required: false }] } : t));
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col animate-fade-in-up">
      <div className="mb-6"><h1 className="font-fantasy text-3xl text-white mb-2">La Forge Structurale</h1></div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
        <div className="md:col-span-3 bg-neutral-900 rounded-2xl border border-neutral-800 flex flex-col overflow-hidden shadow-lg">
          <div className="p-4 border-b border-neutral-800 flex justify-between items-center"><h3 className="font-bold text-white text-sm uppercase">Archétypes</h3><button onClick={createTpl} className="p-1.5 bg-white text-black rounded"><Plus size={16}/></button></div>
          <div className="p-2 space-y-1 overflow-y-auto scroll-custom">
            {templates.map(t => (
              <button key={t.id} onClick={() => setActiveId(t.id)} className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-all flex items-center gap-3 ${activeId === t.id ? 'bg-neutral-800 text-white' : 'text-neutral-500 hover:bg-neutral-950 hover:text-neutral-300'}`}>
                <Settings size={16} className={activeId === t.id ? 'text-white' : 'text-neutral-600'} /> {t.name}
              </button>
            ))}
          </div>
        </div>

        {activeTemplate ? (
          <div className="md:col-span-9 bg-neutral-900 rounded-2xl border border-neutral-800 flex flex-col overflow-hidden relative shadow-lg">
             <div className="p-6 border-b border-neutral-800"><input type="text" value={activeTemplate.name} onChange={(e) => setTemplates(templates.map(t=>t.id===activeId?{...t, name: e.target.value}:t))} className="bg-transparent border-none text-2xl font-fantasy text-white focus:outline-none w-full" /></div>
             <div className="flex-1 overflow-y-auto scroll-custom p-6 pb-24">
                <div className="space-y-4">
                  {activeTemplate.fields.map((f) => (
                    <div key={f.id} className="bg-neutral-950 rounded-xl border border-neutral-800 group p-4 transition-colors hover:border-neutral-700">
                       <div className="grid grid-cols-12 gap-4 items-center">
                         <div className="col-span-1 text-neutral-600 cursor-grab active:cursor-grabbing"><GripVertical size={18}/></div>
                         <div className="col-span-3"><input type="text" value={f.label} onChange={e => updateField(f.id, 'label', e.target.value)} className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-sm text-white focus:border-neutral-600 outline-none" /></div>
                         <div className="col-span-2"><input type="text" value={f.section || ''} onChange={e => updateField(f.id, 'section', e.target.value)} className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-sm text-white focus:border-neutral-600 outline-none" /></div>
                         <div className="col-span-3">
                           <select value={f.type} onChange={e => updateField(f.id, 'type', e.target.value)} className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-sm text-neutral-300 outline-none focus:border-neutral-600">
                              <option value="text">Texte Court</option><option value="longtext">Paragraphe</option><option value="number">Nombre</option>
                              <option value="rank">Notation QCM (S,A,B...)</option><option value="rating">Étoiles / Barre (1 à 5)</option>
                              <option value="color">Couleur</option>
                              <option value="select">Liste de choix</option>
                           </select>
                         </div>
                         <div className="col-span-2 flex items-center justify-center"><label className="flex items-center gap-2 text-xs font-medium text-neutral-400 cursor-pointer"><input type="checkbox" checked={f.required} onChange={e => updateField(f.id, 'required', e.target.checked)} className="rounded bg-neutral-900 border-neutral-700 text-white h-4 w-4" /> Requis</label></div>
                         <div className="col-span-1 flex justify-end"><button onClick={() => setTemplates(templates.map(t=>t.id===activeId?{...t, fields: t.fields.filter(x=>x.id!==f.id)}:t))} className="p-2 text-neutral-600 hover:text-red-500 hover:bg-neutral-900 rounded-lg"><Trash2 size={16} /></button></div>
                       </div>
                       
                       {f.type === 'select' && (
                         <div className="mt-3 ml-12 pr-4 animate-fade-in-up">
                            <label className="block text-xs font-semibold text-neutral-500 mb-1 uppercase tracking-wider">Options du menu déroulant</label>
                            <input type="text" value={f.options?.join(', ') || ''} onChange={e => updateField(f.id, 'options', e.target.value.split(',').map(s=>s.trim()).filter(Boolean))} className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-sm text-neutral-300 outline-none focus:border-neutral-600" placeholder="Séparez les options par une virgule. Ex: Elfe, Humain, Nain..." />
                         </div>
                       )}
                    </div>
                  ))}
                  {activeTemplate.fields.length === 0 && <div className="text-center py-12 text-neutral-600 border border-dashed border-neutral-800 rounded-xl">Aucun champ. Commencez à construire votre modèle.</div>}
                </div>
             </div>
             <div className="absolute bottom-0 left-0 right-0 bg-neutral-900/90 backdrop-blur-md border-t border-neutral-800 p-4 flex justify-between items-center">
                <span className="text-xs text-neutral-500 font-medium ml-2">{activeTemplate.fields.length} champs</span>
                <button onClick={addField} className="flex items-center gap-2 px-5 py-2 bg-white text-black hover:bg-neutral-200 rounded-lg font-bold text-sm shadow-lg transition-all"><Plus size={16} /> Ajouter Propriété</button>
             </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}