import { MapContainer, TileLayer, Polygon, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import '@geoman-io/leaflet-geoman-free';
import { Project } from '../types';
import { useEffect } from 'react';
import { School, Droplets, Zap, UtilityPole, Building2, HardHat } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

// Helper to create custom div icons for project types
const createProjectIcon = (type: Project['type'], isSelected: boolean) => {
  let iconMarkup = '';
  let color = isSelected ? '#141414' : '#444';
  
  switch (type) {
    case 'School':
      iconMarkup = renderToStaticMarkup(<School size={16} color="white" />);
      color = isSelected ? '#141414' : '#3b82f6'; // Blue
      break;
    case 'Utility':
      iconMarkup = renderToStaticMarkup(<Zap size={16} color="white" />);
      color = isSelected ? '#141414' : '#eab308'; // Yellow
      break;
    case 'Road':
      iconMarkup = renderToStaticMarkup(<HardHat size={16} color="white" />);
      color = isSelected ? '#141414' : '#f97316'; // Orange
      break;
    case 'Tank':
      iconMarkup = renderToStaticMarkup(<Droplets size={16} color="white" />);
      color = isSelected ? '#141414' : '#06b6d4'; // Cyan
      break;
    case 'Municipal':
      iconMarkup = renderToStaticMarkup(<Building2 size={16} color="white" />);
      color = isSelected ? '#141414' : '#8b5cf6'; // Violet
      break;
    case 'Commercial':
    default:
      iconMarkup = renderToStaticMarkup(<UtilityPole size={16} color="white" />);
      color = isSelected ? '#141414' : '#64748b'; // Slate
  }

  const label = isSelected ? `
    <div style="position: absolute; left: 34px; top: 50%; transform: translateY(-50%); background: white; border: 1px solid #141414; padding: 2px 8px; font-family: monospace; font-size: 10px; font-weight: bold; white-space: nowrap; pointer-events: none; box-shadow: 4px 4px 0px rgba(0,0,0,1); z-index: 1000;">
      ${type.toUpperCase()}
    </div>
  ` : '';

  return L.divIcon({
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center;">
        <div style="background-color: ${color}; border: 2px solid white; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(0,0,0,0.3); transition: transform 0.2s;" class="${isSelected ? 'scale-125 z-50' : ''}">
          ${iconMarkup}
        </div>
        ${label}
      </div>`,
    className: 'custom-project-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
};

interface Props {
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  onPolygonDraw?: (bounds: [number, number][]) => void;
}

function MapUpdater({ selectedProjectId, projects }: { selectedProjectId: string | null, projects: Project[] }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedProjectId) {
      const p = projects.find(proj => proj.id === selectedProjectId);
      if (p) {
        map.flyTo(p.location, 15);
      }
    }
  }, [selectedProjectId, map, projects]);

  return null;
}

function MapEventsHandler({ onMapClick }: { onMapClick: () => void }) {
  useMapEvents({
    click: () => {
      onMapClick();
    },
  });
  return null;
}

function GeomanControls({ onPolygonDraw }: { onPolygonDraw?: (bounds: [number, number][]) => void }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // @ts-ignore - pm is added by geoman
    map.pm.addControls({
      position: 'topleft',
      drawMarker: false,
      drawCircleMarker: false,
      drawPolyline: false,
      drawRectangle: true,
      drawPolygon: true,
      drawCircle: false,
      editMode: false,
      dragMode: false,
      cutPolygon: false,
      removalMode: true,
    });

    // @ts-ignore
    map.on('pm:create', (e: any) => {
      if (e.shape === 'Polygon' || e.shape === 'Rectangle') {
        const layer = e.layer;
        const latLngs = layer.getLatLngs()[0];
        const bounds: [number, number][] = latLngs.map((ll: any) => [ll.lat, ll.lng]);
        
        // Remove the drawn layer from the map (we'll add it back via the project state)
        layer.remove();
        
        if (onPolygonDraw) {
          onPolygonDraw(bounds);
        }
      }
    });

    return () => {
      // @ts-ignore
      map.pm.removeControls();
      map.off('pm:create');
    };
  }, [map, onPolygonDraw]);

  return null;
}

export default function DashboardMap({ projects, selectedProjectId, onSelectProject, onPolygonDraw }: Props) {
  return (
    <MapContainer 
      center={[34.05, -118.24]} 
      zoom={13} 
      className="z-0"
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {projects.map((project) => (
        <div key={project.id}>
          <Polygon
            positions={project.bounds}
            pathOptions={{
              color: project.id === selectedProjectId ? '#141414' : '#666',
              weight: project.id === selectedProjectId ? 3 : 1,
              fillColor: project.id === selectedProjectId ? '#141414' : '#999',
              fillOpacity: 0.2,
            }}
            eventHandlers={{
              click: (e) => {
                if (e.originalEvent) {
                  e.originalEvent.stopPropagation();
                }
                onSelectProject(project.id);
              },
            }}
          />
          <Marker 
            position={project.location}
            icon={createProjectIcon(project.type, project.id === selectedProjectId)}
            eventHandlers={{
              click: (e) => {
                if (e.originalEvent) {
                  e.originalEvent.stopPropagation();
                }
                onSelectProject(project.id);
              },
            }}
          />
        </div>
      ))}

      <MapUpdater selectedProjectId={selectedProjectId} projects={projects} />
      <MapEventsHandler onMapClick={() => onSelectProject(null)} />
      <GeomanControls onPolygonDraw={onPolygonDraw} />
    </MapContainer>
  );
}
