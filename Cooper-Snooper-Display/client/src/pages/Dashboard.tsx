import { useEffect, useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { useTracking } from "@/hooks/use-tracking";
import { TrackingArrow } from "@/components/TrackingArrow";
import { DataMetric } from "@/components/DataMetric";
import { SystemMenu } from "@/components/SystemMenu";
import { 
    Satellite, 
    Zap, 
    Navigation, 
    Signal,
    MapPin,
    Gauge,
    Battery
} from "lucide-react";

export default function Dashboard() {
  const { data: settings, isLoading: isLoadingSettings } = useSettings();
  const isSimulation = settings?.simulationMode ?? false;
  
  const { data, connectionStatus, connectBLE } = useTracking(isSimulation);
  
  const showLowSignalBanner = data.signal !== undefined && data.signal < 6;

  // Loading state
  if (isLoadingSettings) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-primary font-mono animate-pulse">INITIALIZING SYSTEMS...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden flex flex-col">
      {/* CRT Scanline Effect Overlay */}
      <div className="scan-line pointer-events-none" />

      {/* Low Signal Banner */}
      {showLowSignalBanner && (
        <div className="bg-red-600 text-white text-center py-2 font-bold uppercase tracking-[0.2em] animate-pulse z-50">
          Danger Low Signal
        </div>
      )}

      {/* === TOP BAR: Status & Satellites === */}
      <header className="px-6 py-4 flex flex-col items-center z-10 border-b border-primary/10 bg-background/50 backdrop-blur-sm relative">
        {/* Title Box */}
        <div className="mb-4 bg-primary/5 px-6 py-2 border border-primary/30 rounded-lg shadow-[0_0_15px_rgba(0,255,0,0.1)] flex flex-col items-center">
             <div className="text-lg font-bold text-primary uppercase tracking-[0.4em] drop-shadow-[0_0_8px_rgba(0,255,0,0.4)]">
               {settings?.dashboardTitle || "COOPER SNOOPER"}
             </div>
             <div className={`w-2.5 h-2.5 rounded-full mt-1 ${connectionStatus === 'connected' ? 'bg-primary animate-pulse shadow-[0_0_10px_rgba(0,255,0,0.8)]' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]'}`} />
        </div>

        {/* Satellite & Battery Data Row below title */}
        <div className="w-full grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <div className="relative">
              <DataMetric 
                label="Dog Sats" 
                value={data.dogSatellites} 
                icon={Satellite} 
                align="left"
              />
              {isSimulation && (
                <div className="absolute -bottom-4 left-0 text-[8px] text-primary/40 font-mono uppercase">SIMULATED</div>
              )}
            </div>
            <DataMetric 
              label="Dog Batt" 
              value={data.dogBattery ?? 0} 
              unit="%" 
              icon={Battery} 
              align="left"
            />
          </div>

          <div className="flex flex-col gap-1 items-end">
            <DataMetric 
              label="My Sats" 
              value={data.mySatellites} 
              icon={Satellite} 
              align="right"
            />
            <DataMetric 
              label="My Batt" 
              value={data.myBattery ?? 0} 
              unit="%" 
              icon={Battery} 
              align="right"
            />
          </div>
        </div>
      </header>

      {/* === MAIN CONTENT === */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-4">
        
        {/* COMPASS AREA */}
        <div className="relative mb-12 mt-4">
          <TrackingArrow 
            bearingToDog={data.bearingToDog} 
            phoneHeading={data.phoneHeading}
            signal={data.signal}
          />
          
          {/* Status Indicators below circle */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
            <div className="flex items-center gap-4 text-primary/50 whitespace-nowrap">
              <div className="flex items-center gap-2">
                <Navigation className="w-3 h-3" />
                <span className="text-[10px] uppercase tracking-wider">My Heading: {Math.round(data.phoneHeading)}°</span>
              </div>
              <div className="flex items-center gap-2">
                <Signal className={`w-3 h-3 ${data.signal !== undefined && data.signal < 10 ? 'text-red-500' : (data.signal !== undefined && data.signal <= 20 ? 'text-orange-500' : 'text-primary/50')}`} />
                <span className="text-[10px] uppercase tracking-wider">Signal: {data.signal}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM METRICS */}
        <div className="w-full max-w-md grid grid-cols-2 gap-8 mt-auto mb-24">
            <div className="bg-card/30 p-4 rounded-2xl border border-primary/10 backdrop-blur-sm hud-border">
                <DataMetric 
                    label="Distance" 
                    value={data.dogDistance} 
                    unit="m"
                    icon={MapPin}
                    size="lg"
                    align="center"
                />
            </div>
            
            <div className="bg-card/30 p-4 rounded-2xl border border-primary/10 backdrop-blur-sm hud-border">
                <DataMetric 
                    label="Speed" 
                    value={data.dogSpeed} 
                    unit="km/h"
                    icon={Gauge}
                    size="lg"
                    align="center"
                />
            </div>
        </div>
      </main>

      {/* === MENU & CONTROLS === */}
      <SystemMenu 
        connectionStatus={connectionStatus} 
        onConnect={connectBLE}
        isSimulating={isSimulation}
      />
      
      {/* Decorative Grid Background */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-10"
        style={{
            backgroundImage: `linear-gradient(var(--primary) 1px, transparent 1px), linear-gradient(90deg, var(--primary) 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
        }}
      />
      
      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,20,0.8)_100%)]" />
    </div>
  );
}
