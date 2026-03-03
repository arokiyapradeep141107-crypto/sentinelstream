
"use client";

import React, { useState } from 'react';
import MapComponent from '@/components/MapComponent';
import ReportForm from '@/components/ReportForm';
import { useIncidents } from '@/hooks/useIncidents';
import { Toaster } from '@/components/ui/toaster';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Activity, ShieldCheck, Map as MapIcon, Info } from 'lucide-react';

export default function Home() {
  const { incidents, loading } = useIncidents();
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number, lng: number } | null>(null);

  const handleMapClick = (lat: number, lng: number) => {
    setSelectedLocation({ lat, lng });
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-background overflow-hidden">
      <Toaster />
      
      {/* Sidebar Panel */}
      <aside className="w-full md:w-[400px] lg:w-[450px] flex flex-col border-r bg-white shadow-2xl z-20">
        <header className="p-6 border-b bg-primary/5">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-headline font-black tracking-tight text-primary">
              SentinelStream
            </h1>
          </div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest flex items-center gap-2">
            <Activity className="w-3 h-3 text-secondary animate-pulse" />
            Crowdsourced Community Safety
          </p>
        </header>

        <ScrollArea className="flex-1">
          <div className="p-6">
            <ReportForm 
              selectedLocation={selectedLocation} 
              onClearLocation={() => setSelectedLocation(null)}
            />
            
            <div className="mt-8 pt-8 border-t">
              <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                <Info className="w-4 h-4" />
                <h3 className="text-sm font-bold uppercase tracking-tight">Recent Activity</h3>
              </div>
              <div className="space-y-4">
                {loading ? (
                  <p className="text-center text-sm text-muted-foreground animate-pulse">Scanning network...</p>
                ) : incidents.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-10">No incidents reported yet.</p>
                ) : (
                  incidents.slice(0, 5).map(incident => (
                    <Card key={incident.id} className="p-3 bg-muted/30 border-none flex items-start gap-3 hover:bg-muted/50 transition-colors cursor-pointer">
                      <div 
                        className="w-1.5 self-stretch rounded-full shrink-0" 
                        style={{ backgroundColor: incident.type === 'Accident' ? '#E64E3E' : '#F59E0B' }}
                      />
                      <div className="flex-1">
                        <p className="text-xs font-bold text-foreground mb-0.5">{incident.type}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">{incident.description}</p>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
        
        <footer className="p-4 border-t bg-muted/10 text-[10px] text-muted-foreground text-center">
          &copy; {new Date().getFullYear()} SentinelStream • Built for Hackathon Prototype
        </footer>
      </aside>

      {/* Main Map View */}
      <main className="flex-1 relative bg-muted">
        <MapComponent 
          incidents={incidents} 
          onMapClick={handleMapClick}
          selectedLocation={selectedLocation}
        />
        
        <div className="absolute bottom-6 right-6 md:right-8 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-2xl border border-white flex items-center gap-2 text-xs font-bold text-foreground transition-transform hover:scale-105 pointer-events-none">
          <MapIcon className="w-4 h-4 text-primary" />
          Live Network Monitoring
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        </div>
      </main>
    </div>
  );
}
