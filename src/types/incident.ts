
export type IncidentType = 'Accident' | 'Roadblock' | 'Heavy Traffic' | 'Hazard' | 'Other';

export interface Incident {
  id: string;
  type: IncidentType;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
  timestamp: any; // Firestore Timestamp
  tags?: string[];
}

export const INCIDENT_COLORS: Record<IncidentType, string> = {
  'Accident': '#E64E3E', // Red-Orange
  'Roadblock': '#F59E0B', // Orange
  'Heavy Traffic': '#EAB308', // Yellow
  'Hazard': '#EF4444', // Red
  'Other': '#6B7280', // Gray
};
