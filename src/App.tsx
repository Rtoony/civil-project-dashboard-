/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { Search, Plus, Map as MapIcon, Layers, Info, Calendar, ClipboardCheck, BrainCircuit, X, PanelRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Project } from './types';
import { MOCK_PROJECTS } from './mockData';
import DashboardMap from './components/DashboardMap';
import ProjectInspector from './components/ProjectInspector';
import QuickAddModal from './components/QuickAddModal';

export default function App() {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Project['status'] | 'All'>('All');
  const [typeFilter, setTypeFilter] = useState<Project['type'] | 'All'>('All');
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [drawnBounds, setDrawnBounds] = useState<[number, number][] | undefined>(undefined);

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const matchesSearch = 
        p.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.number.includes(searchQuery) ||
        p.client.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesType = typeFilter === 'All' || p.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [projects, searchQuery, statusFilter, typeFilter]);

  const selectedProject = useMemo(() => 
    projects.find(p => p.id === selectedProjectId) || null
  , [projects, selectedProjectId]);

  const handleAddProject = (newProject: Project) => {
    setProjects(prev => [newProject, ...prev]);
    setIsQuickAddOpen(false);
    setDrawnBounds(undefined);
  };

  const handlePolygonDraw = (bounds: [number, number][]) => {
    setDrawnBounds(bounds);
    setIsQuickAddOpen(true);
  };

  const handleCloseModal = () => {
    setIsQuickAddOpen(false);
    setDrawnBounds(undefined);
  };

  const handleUpdateProject = (updatedProject: Project) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  };

  return (
    <div id="app-container" className="flex flex-col h-screen overflow-hidden text-ink">
      {/* Top Navigation / Search Bar */}
      <header className="h-14 border-b border-line flex items-center px-4 gap-4 bg-bg z-50">
        <div className="flex items-center gap-2 mr-4">
          <div className="w-8 h-8 bg-ink rounded flex items-center justify-center text-bg">
            <Layers size={18} />
          </div>
          <h1 className="text-sm font-bold tracking-tight hidden md:block">CIVIL SPATIAL CORE</h1>
        </div>

        <div className="flex-1 max-w-2xl relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" size={16} />
          <input
            type="text"
            placeholder="Search tags (e.g. 'Bollard') or Project #"
            className="w-full bg-white/50 border border-line py-1.5 pl-10 pr-4 text-xs font-mono focus:outline-none focus:border-ink transition-colors"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button 
          onClick={() => setIsQuickAddOpen(true)}
          className="flex items-center gap-2 bg-ink text-bg px-3 py-1.5 text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <Plus size={14} />
          QUICK ADD BOUNDARY
        </button>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`flex items-center justify-center w-8 h-8 rounded border border-line transition-colors ${isSidebarOpen ? 'bg-neutral-200 text-ink' : 'bg-transparent text-ink hover:bg-neutral-100'}`}
          title="Toggle Sidebar"
        >
          <PanelRight size={16} />
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Map Interface (Primary View) */}
        <div className="flex-1 relative bg-neutral-200">
          <DashboardMap 
            projects={filteredProjects} 
            selectedProjectId={selectedProjectId}
            onSelectProject={setSelectedProjectId}
            onPolygonDraw={handlePolygonDraw}
          />
          
          {/* Map Status Bar */}
          <div className="absolute bottom-4 left-4 z-[1000] flex gap-2">
            <div className="bg-bg/90 backdrop-blur border border-line px-3 py-1.5 text-[10px] font-mono shadow-sm">
              LAT: 34.0522°  |  LNG: -118.2437°
            </div>
            <div className="bg-bg/90 backdrop-blur border border-line px-3 py-1.5 text-[10px] font-mono shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              GIS DB CONNECTED
            </div>
          </div>
        </div>

        {/* Project Inspector (Sidebar) */}
        <AnimatePresence mode="wait">
          {isSidebarOpen && selectedProject ? (
            <motion.aside
              key="inspector"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-96 shrink-0 border-l border-line bg-bg overflow-y-auto flex flex-col z-40"
            >
              <ProjectInspector 
                project={selectedProject} 
                onClose={() => setSelectedProjectId(null)} 
                onUpdateProject={handleUpdateProject}
              />
            </motion.aside>
          ) : isSidebarOpen && !selectedProject ? (
            <motion.aside
              key="project-list"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-96 shrink-0 border-l border-line bg-bg flex flex-col z-40 overflow-hidden"
            >
              <div className="p-4 border-b border-line bg-neutral-100">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="col-header p-0">Project Directory</h2>
                  <span className="text-[10px] font-mono opacity-50">{filteredProjects.length} RECORDS</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold uppercase opacity-50 leading-none">Status</label>
                    <select 
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                      className="bg-white border border-line py-1 px-2 text-[10px] font-mono focus:outline-none focus:border-ink appearance-none"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Drafting">Drafting</option>
                      <option value="In Review">In Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Construction">Construction</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold uppercase opacity-50 leading-none">Category</label>
                    <select 
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value as any)}
                      className="bg-white border border-line py-1 px-2 text-[10px] font-mono focus:outline-none focus:border-ink appearance-none"
                    >
                      <option value="All">All Types</option>
                      <option value="School">School</option>
                      <option value="Utility">Utility</option>
                      <option value="Road">Road</option>
                      <option value="Tank">Tank</option>
                      <option value="Municipal">Municipal</option>
                      <option value="Commercial">Commercial</option>
                    </select>
                  </div>
                </div>
                {(statusFilter !== 'All' || typeFilter !== 'All') && (
                  <button 
                    onClick={() => { setStatusFilter('All'); setTypeFilter('All'); }}
                    className="mt-2 text-[9px] font-bold uppercase underline opacity-60 hover:opacity-100"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto">
                {filteredProjects.length > 0 ? (
                  filteredProjects.map(p => (
                    <div 
                      key={p.id}
                      onClick={() => setSelectedProjectId(p.id)}
                      className="data-row p-4 flex flex-col gap-1 border-b border-line/10 hover:bg-ink hover:text-bg cursor-pointer transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <span className="data-value text-xs font-bold">{p.number}.{p.subNumber}</span>
                        <span className="text-[9px] font-mono opacity-60 uppercase">{p.type}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="text-[11px] font-medium truncate opacity-80">{p.client}</div>
                        <span className={`text-[8px] px-1 py-0.5 border border-current opacity-70 uppercase font-bold shrink-0`}>{p.status}</span>
                      </div>
                      <div className="flex gap-1 mt-1">
                        {p.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="text-[8px] opacity-50">#{tag}</span>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center opacity-30 mt-20">
                     <Info size={32} strokeWidth={1} className="mx-auto mb-2" />
                     <p className="text-xs italic">No projects match your search.</p>
                  </div>
                )}
              </div>
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </main>

      <QuickAddModal 
        isOpen={isQuickAddOpen}
        onClose={handleCloseModal}
        onAdd={handleAddProject}
        initialBounds={drawnBounds}
      />
    </div>
  );
}
