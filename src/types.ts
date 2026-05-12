export interface Project {
  id: string;
  number: string;
  subNumber: string;
  client: string;
  status: 'Drafting' | 'In Review' | 'Approved' | 'Construction';
  type: 'School' | 'Utility' | 'Road' | 'Tank' | 'Municipal' | 'Commercial';
  tags: string[];
  bounds: [number, number][]; // Polygon coordinates [lat, lng]
  location: [number, number]; // Icon pin location [lat, lng]
  description: string;
  engineer?: string;
  engineerAvatar?: string;
  lastUpdated: string;
  permitNumber?: string;
  zoningInfo?: string;
  environmentalReportId?: string;
  tasks?: Task[];
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  status: 'Todo' | 'Doing' | 'Done';
}

export type RootStackParamList = {
  Dashboard: undefined;
  ProjectDetails: { projectId: string };
};
