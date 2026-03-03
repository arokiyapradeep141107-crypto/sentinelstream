
"use client";

import React, { useState, useCallback, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { Incident, INCIDENT_COLORS } from '@/types/incident';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { TriangleAlert, Construction, Car, OctagonAlert, MapPin } from 'lucide-react';

interface MapComponentProps {
  incidents: Incident[];
  onMapClick?: (lat: number, lng: number) => void;
  selectedLocation?: { lat: number, lng: number } | null;
}

const IncidentIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'Accident': return <TriangleAlert className="w-5 h-5 text-white" />;
    case 'Roadblock': return <Construction className="w-5 h-5 text-white" />;
    case 'Heavy Traffic': return <Car className="w-5 h-5 text-white" />;
    case 'Hazard': return <OctagonAlert className="w-5 h-5 text-white" />;
    default: return <MapPin className="w-5 h-5 text-white" />;
  }
};

export default function MapComponent({ incidents, onMapClick, selectedLocation }: MapComponentProps) {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [center, setCenter] = useState({ lat: 40.7128, lng: -74.0060 });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setCenter({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      });
    }
  }, []);

  const handleMapClick = (e: any) => {
    if (onMapClick && e.detail.latLng) {
      onMapClick(e.detail.latLng.lat, e.detail.latLng.lng);
    }
  };

  return (
    <div className="w-full h-full relative">
      <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}>
        <Map
          style={{ width: '100%', height: '100%' }}
          defaultCenter={center}
          defaultZoom={13}
          gestureHandling={'greedy'}
          disableDefaultUI={false}
          mapId="sentinel_stream_map"
          onClick={handleMapClick}
        >
          {incidents.map((incident) => (
            <AdvancedMarker
              key={incident.id}
              position={{ lat: incident.latitude, lng: incident.longitude }}
              onClick={() => setSelectedIncident(incident)}
            >
              <div 
                className="p-2 rounded-full shadow-lg border-2 border-white flex items-center justify-center"
                style={{ backgroundColor: INCIDENT_COLORS[incident.type] }}
              >
                <IncidentIcon type={incident.type} />
              </div>
            </AdvancedMarker>
          ))}

          {selectedLocation && (
            <AdvancedMarker position={selectedLocation}>
              <Pin background={'#E64E3E'} glyphColor={'#FFF'} borderColor={'#FFF'} />
            </AdvancedMarker>
          )}

          {selectedIncident && (
            <InfoWindow
              position={{ lat: selectedIncident.latitude, lng: selectedIncident.longitude }}
              onCloseClick={() => setSelectedIncident(null)}
            >
              <div className="max-w-[280px] p-2">
                <div className="flex items-center gap-2 mb-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: INCIDENT_COLORS[selectedIncident.type] }}
                  />
                  <span className="font-bold text-sm uppercase tracking-wider">{selectedIncident.type}</span>
                </div>
                {selectedIncident.imageUrl && (
                  <div className="relative w-full h-32 mb-3 rounded-md overflow-hidden">
                    <Image 
                      src={selectedIncident.imageUrl} 
                      alt={selectedIncident.description}
                      fill
                      className="object-cover"
                      unoptimized={selectedIncident.imageUrl.startsWith('http')}
                    />
                  </div>
                )}
                <p className="text-sm text-foreground mb-2 leading-tight">
                  {selectedIncident.description}
                </p>
                <div className="flex flex-wrap gap-1 mb-2">
                  {selectedIncident.tags?.map(tag => (
                    <span key={tag} className="text-[10px] bg-secondary/30 px-2 py-0.5 rounded-full text-secondary-foreground">
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="text-[10px] text-muted-foreground mt-2 border-t pt-2">
                  Reported {selectedIncident.timestamp?.toDate ? formatDistanceToNow(selectedIncident.timestamp.toDate(), { addSuffix: true }) : 'just now'}
                </div>
              </div>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>
      
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md p-3 rounded-lg shadow-xl border border-white/50 z-10 hidden md:block">
        <h3 className="font-headline font-bold text-primary text-sm mb-2">Incident Key</h3>
        <div className="space-y-2">
          {Object.entries(INCIDENT_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs font-medium">{type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
