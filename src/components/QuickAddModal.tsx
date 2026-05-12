import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Project } from '../types';
import { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (project: Project) => void;
  initialBounds?: [number, number][];
}

export default function QuickAddModal({ isOpen, onClose, onAdd, initialBounds }: Props) {
  const [formData, setFormData] = useState({
    number: '2024.000',
    subNumber: '01',
    client: '',
    type: 'Road' as Project['type'],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalBounds = initialBounds || [
      [34.050, -118.240],
      [34.053, -118.243],
      [34.055, -118.240],
      [34.052, -118.235],
      [34.050, -118.238],
    ];

    // Calculate simple centroid for the marker location
    const latSum = finalBounds.reduce((sum, coord) => sum + coord[0], 0);
    const lngSum = finalBounds.reduce((sum, coord) => sum + coord[1], 0);
    const centroid: [number, number] = [latSum / finalBounds.length, lngSum / finalBounds.length];

    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      status: 'Drafting',
      tags: ['New Boundary', formData.type],
      bounds: finalBounds,
      location: centroid,
      description: 'Newly logged project boundary.',
      lastUpdated: new Date().toISOString(),
    };
    onAdd(newProject);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-ink/40 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-md bg-bg border-4 border-ink shadow-[12px_12px_0px_0px_rgba(20,20,20,1)] flex flex-col"
          >
            <div className="p-4 border-b border-line flex justify-between items-center bg-neutral-200">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em]">Add Project Boundary</h2>
              <button onClick={onClose} className="p-1 hover:bg-neutral-300">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="col-header block mb-1">Project Number</label>
                  <input
                    required
                    type="text"
                    value={formData.number}
                    onChange={(e) => setFormData(prev => ({ ...prev, number: e.target.value }))}
                    className="w-full bg-white border border-line py-2 px-3 text-sm font-mono focus:outline-none focus:border-ink"
                    placeholder="2024.XXX"
                  />
                </div>
                <div>
                  <label className="col-header block mb-1">Sub #</label>
                  <input
                    required
                    type="text"
                    value={formData.subNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, subNumber: e.target.value }))}
                    className="w-full bg-white border border-line py-2 px-3 text-sm font-mono focus:outline-none focus:border-ink"
                    placeholder="01"
                  />
                </div>
              </div>

              <div>
                <label className="col-header block mb-1">Client Name</label>
                <input
                  required
                  type="text"
                  value={formData.client}
                  onChange={(e) => setFormData(prev => ({ ...prev, client: e.target.value }))}
                  className="w-full bg-white border border-line py-2 px-3 text-sm font-mono focus:outline-none focus:border-ink"
                  placeholder="EX: City of Los Angeles"
                />
              </div>

              <div>
                <label className="col-header block mb-1">Project Category</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as Project['type'] }))}
                  className="w-full bg-white border border-line py-2 px-3 text-sm font-mono focus:outline-none focus:border-ink appearance-none"
                >
                  <option value="Road">Road Construction</option>
                  <option value="Utility">Utility Replacement</option>
                  <option value="School">School / District</option>
                  <option value="Tank">Water Storage / Tank</option>
                  <option value="Municipal">Municipal / City</option>
                  <option value="Commercial">Commercial / Private</option>
                </select>
              </div>

              <div className="p-3 bg-neutral-100 border border-line/20 text-[10px] italic opacity-70">
                {initialBounds 
                  ? "Boundary coordinates captured from map drawing." 
                  : "Note: Clicking 'Create' will auto-generate a sample boundary polygon at the current map center for this prototype."
                }
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 border border-line py-3 text-xs font-bold hover:bg-neutral-200 transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-ink text-bg py-3 text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  CREATE BOUNDARY
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
