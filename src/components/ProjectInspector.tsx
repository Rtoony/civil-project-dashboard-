import { X, ExternalLink, Calendar, ClipboardCheck, BrainCircuit, Tag, HardDrive, School, Zap, HardHat, Droplets, Building2, UtilityPole, Plus, Trash2, CheckCircle2, Circle, Edit2 } from 'lucide-react';
import { Project, Task } from '../types';
import { useState, useEffect } from 'react';

interface Props {
  project: Project;
  onClose: () => void;
  onUpdateProject?: (project: Project) => void;
}

const ProjectTypeIcon = ({ type, size = 16, className }: { type: Project['type'], size?: number, className?: string }) => {
  switch (type) {
    case 'School': return <School size={size} className={className} />;
    case 'Utility': return <Zap size={size} className={className} />;
    case 'Road': return <HardHat size={size} className={className} />;
    case 'Tank': return <Droplets size={size} className={className} />;
    case 'Municipal': return <Building2 size={size} className={className} />;
    case 'Commercial': return <UtilityPole size={size} className={className} />;
    default: return <UtilityPole size={size} className={className} />;
  }
};

const getInitials = (name?: string) => {
  if (!name) return '??';
  return name
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export default function ProjectInspector({ project, onClose, onUpdateProject }: Props) {
  const directoryPath = `J:\\J\\${project.number}\\dwg\\${project.number} ${project.subNumber}`;
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  const tasks = project.tasks || [];

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      projectId: project.id,
      title: newTaskTitle.trim(),
      status: 'Todo'
    };
    onUpdateProject?.({ ...project, tasks: [...tasks, newTask], lastUpdated: new Date().toISOString() });
    setNewTaskTitle('');
  };

  const toggleTask = (taskId: string) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId 
        ? { ...t, status: (t.status === 'Done' ? 'Todo' : 'Done') as Task['status'] }
        : t
    );
    onUpdateProject?.({ ...project, tasks: updatedTasks, lastUpdated: new Date().toISOString() });
  };

  const confirmDelete = (taskId: string) => {
    setTaskToDelete(taskId);
  };

  const cancelDelete = () => {
    setTaskToDelete(null);
  };

  const executeDelete = (taskId: string) => {
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    onUpdateProject?.({ ...project, tasks: updatedTasks, lastUpdated: new Date().toISOString() });
    setTaskToDelete(null);
  };

  const startEdit = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
  };

  const saveEdit = () => {
    if (!editingTaskId) return;
    const updatedTasks = tasks.map(t => 
      t.id === editingTaskId ? { ...t, title: editTitle } : t
    );
    onUpdateProject?.({ ...project, tasks: updatedTasks, lastUpdated: new Date().toISOString() });
    setEditingTaskId(null);
  };

  return (
    <div className="flex flex-col h-full bg-bg">
      {/* Header */}
      <div className="p-4 border-b border-line flex justify-between items-start">
        <div>
          <h2 className="col-header p-0 mb-1">Project Inspector</h2>
          <h3 className="text-xl font-bold tracking-tight">{project.number}.{project.subNumber}</h3>
          <p className="text-xs opacity-60 font-medium">{project.client}</p>
        </div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-neutral-200 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Basic Metadata */}
      <div className="p-4 space-y-4 border-b border-line">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="col-header">Status</span>
            <div className="text-xs font-bold flex items-center gap-1.5 mt-1">
              <span className={`w-2 h-2 rounded-full ${
                project.status === 'Construction' ? 'bg-green-600' :
                project.status === 'Approved' ? 'bg-blue-600' :
                'bg-yellow-600'
              }`} />
              {project.status.toUpperCase()}
            </div>
          </div>
          <div>
            <span className="col-header">Project Type</span>
            <div className="text-xs font-mono font-bold mt-1 uppercase flex items-center gap-1.5">
              <ProjectTypeIcon type={project.type} size={14} className="opacity-70" />
              {project.type}
            </div>
          </div>
        </div>

        <div className="pt-2 pb-2 border-y border-line/5">
          <span className="col-header">Assigned Engineer</span>
          <div className="text-sm font-mono font-bold mt-2 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-neutral-200 border-2 border-line/10 flex items-center justify-center overflow-hidden shrink-0 shadow-sm transition-transform hover:scale-105 cursor-pointer">
              {project.engineerAvatar ? (
                <img 
                  src={project.engineerAvatar} 
                  alt={project.engineer} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer" 
                />
              ) : (
                <span className="text-xs font-bold opacity-60">
                  {getInitials(project.engineer)}
                </span>
              )}
            </div>
            <div className="flex flex-col">
              <span className="leading-tight">{project.engineer || 'UNASSIGNED'}</span>
              <span className="text-[10px] font-normal opacity-50 italic">Professional Engineer (PE)</span>
            </div>
          </div>
        </div>

        <div>
           <span className="col-header">Authority/Client</span>
           <div className="text-[11px] font-bold mt-1 uppercase opacity-80">
             {project.client}
           </div>
        </div>

        <div>
          <span className="col-header">Tags</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {project.tags.map(tag => (
              <div 
                key={tag} 
                className="group flex items-center gap-2 px-3 py-1 rounded-full border border-line/5 text-[10px] font-mono bg-neutral-300/40 hover:bg-neutral-300/60 transition-colors cursor-default uppercase tracking-wider"
              >
                <Tag size={10} className="opacity-40" />
                <span className="font-bold leading-none">{tag}</span>
                <button 
                  className="ml-1 p-0.5 rounded-full hover:bg-ink hover:text-bg transition-all opacity-30 group-hover:opacity-100"
                  title={`Filter by ${tag}`}
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <span className="col-header">Description</span>
          <p className="mt-1 text-xs italic opacity-70 leading-relaxed font-serif">
            {project.description || 'No detailed description provided for this site boundary.'}
          </p>
        </div>

        <div>
           <span className="col-header">Directory Path</span>
           <div className="mt-1 p-2 bg-neutral-200 border border-line text-[10px] font-mono break-all flex items-start gap-2">
             <HardDrive size={12} className="shrink-0 mt-0.5 opacity-50" />
             <span>{directoryPath}</span>
             <ExternalLink size={12} className="shrink-0 cursor-help opacity-40 hover:opacity-100" />
           </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-line/5">
          <div>
            <span className="col-header">Permit Number</span>
            <input
              type="text"
              className="w-full mt-1 px-2 py-1.5 bg-white border border-line text-xs font-mono focus:outline-none focus:border-ink transition-colors"
              placeholder="Enter Permit Number"
              value={project.permitNumber || ''}
              onChange={(e) => onUpdateProject?.({ ...project, permitNumber: e.target.value, lastUpdated: new Date().toISOString() })}
            />
          </div>
          <div>
            <span className="col-header">Zoning Information</span>
            <input
              type="text"
              className="w-full mt-1 px-2 py-1.5 bg-white border border-line text-xs font-mono focus:outline-none focus:border-ink transition-colors"
              placeholder="Enter Zoning Info"
              value={project.zoningInfo || ''}
              onChange={(e) => onUpdateProject?.({ ...project, zoningInfo: e.target.value, lastUpdated: new Date().toISOString() })}
            />
          </div>
          <div>
            <span className="col-header">Environmental Impact Report ID</span>
            <input
              type="text"
              className="w-full mt-1 px-2 py-1.5 bg-white border border-line text-xs font-mono focus:outline-none focus:border-ink transition-colors"
              placeholder="Enter EIR ID"
              value={project.environmentalReportId || ''}
              onChange={(e) => onUpdateProject?.({ ...project, environmentalReportId: e.target.value, lastUpdated: new Date().toISOString() })}
            />
          </div>
        </div>
      </div>

      {/* Module Placeholders */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Task Tracker */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardCheck size={16} />
              <h4 className="text-[10px] font-bold uppercase tracking-widest">Site Task Tracker</h4>
            </div>
            <span className="text-[9px] font-mono opacity-50">
              {tasks.filter(t => t.status === 'Done').length}/{tasks.length} COMPLETE
            </span>
          </div>

          <div className="space-y-1.5">
            {tasks.map(task => (
              <div key={task.id} className="group flex items-start gap-2 bg-white border border-line p-2 hover:border-ink transition-colors">
                <button 
                  onClick={() => toggleTask(task.id)}
                  className="mt-0.5 shrink-0"
                >
                  {task.status === 'Done' ? (
                    <CheckCircle2 size={14} className="text-green-600" />
                  ) : (
                    <Circle size={14} className="opacity-30" />
                  )}
                </button>
                
                {editingTaskId === task.id ? (
                  <div className="flex-1 flex gap-2">
                    <input 
                      autoFocus
                      className="flex-1 text-xs font-mono focus:outline-none"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                      onBlur={saveEdit}
                    />
                  </div>
                ) : (
                  <div className={`flex-1 text-xs font-mono leading-tight ${task.status === 'Done' ? 'line-through opacity-40' : ''}`}>
                    {task.title}
                  </div>
                )}

                <div className={`${taskToDelete === task.id ? 'flex' : 'hidden group-hover:flex'} items-center gap-1`}>
                  {taskToDelete === task.id ? (
                    <div className="flex items-center gap-1 text-[10px] pr-1">
                      <span className="font-bold opacity-60">Delete?</span>
                      <button 
                        onClick={() => executeDelete(task.id)} 
                        className="px-1.5 py-0.5 bg-red-600 text-white rounded font-bold hover:bg-red-700 transition-colors"
                      >
                        Yes
                      </button>
                      <button 
                        onClick={cancelDelete} 
                        className="px-1.5 py-0.5 bg-neutral-200 text-ink rounded font-bold hover:bg-neutral-300 transition-colors"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <>
                      <button 
                        onClick={() => startEdit(task)}
                        className="p-1 hover:bg-neutral-100 rounded opacity-50 transition-colors"
                      >
                        <Edit2 size={10} />
                      </button>
                      <button 
                        onClick={() => confirmDelete(task.id)}
                        className="p-1 hover:bg-red-50 text-red-600 rounded opacity-50 transition-colors"
                      >
                        <Trash2 size={10} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}

            <form onSubmit={handleAddTask} className="flex gap-2 pt-1">
              <input 
                placeholder="Add new site task..."
                className="flex-1 bg-neutral-100 border border-line border-dashed p-2 text-[10px] font-mono focus:outline-none focus:bg-white focus:border-solid transition-all"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
              />
              <button 
                type="submit"
                className="px-2 border border-line hover:bg-ink hover:text-bg transition-colors"
                disabled={!newTaskTitle.trim()}
              >
                <Plus size={14} />
              </button>
            </form>
          </div>
        </section>

        {/* Calendar View */}
        <section className="space-y-2">
          <div className="flex items-center gap-2">
            <Calendar size={16} />
            <h4 className="text-[10px] font-bold uppercase tracking-widest">Calendar View</h4>
          </div>
          <div className="h-40 border border-dashed border-line/40 flex items-center justify-center bg-white/30 text-[10px] italic opacity-50 text-center px-4">
            [Backend Hook: ProjectCalendar.render()] <br/> Showing timeline for {project.number}
          </div>
        </section>

        {/* Engineer Interpreter Input */}
        <section className="space-y-2">
          <div className="flex items-center gap-2">
            <BrainCircuit size={16} />
            <h4 className="text-[10px] font-bold uppercase tracking-widest">Engineer Interpreter Input</h4>
          </div>
          <div className="space-y-2">
            <textarea 
              placeholder="Ask AI to translate field notes..."
              className="w-full h-24 bg-white border border-line p-2 text-xs font-mono focus:outline-none focus:border-ink placeholder:italic"
            />
            <div className="p-2 border border-dashed border-line/40 bg-neutral-100 text-[9px] font-mono opacity-60">
              [Waiting for TranslateModule.sync()]
            </div>
          </div>
        </section>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-line bg-neutral-100 text-[9px] font-mono flex justify-between opacity-50">
        <span>LAST UPDATED</span>
        <span>{new Date(project.lastUpdated).toLocaleString()}</span>
      </div>
    </div>
  );
}
