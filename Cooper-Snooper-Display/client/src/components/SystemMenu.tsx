import React, { useState, useEffect, useRef } from "react";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Settings, Bluetooth, Compass, Activity, Satellite } from "lucide-react";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";

interface SystemMenuProps {
  connectionStatus: string;
  onConnect: () => void;
  isSimulating: boolean;
}

export function SystemMenu({ connectionStatus, onConnect, isSimulating }: SystemMenuProps) {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const [open, setOpen] = useState(false);
  const [localTitle, setLocalTitle] = useState("");
  const lastSyncTitle = useRef("");
  const timeoutRef = useRef<any>(null);

  // Use a effect for initial sync
  useEffect(() => {
    if (settings?.dashboardTitle && !localTitle) {
      setLocalTitle(settings.dashboardTitle);
      lastSyncTitle.current = settings.dashboardTitle;
    }
  }, [settings?.dashboardTitle]);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleSimToggle = (checked: boolean) => {
    updateSettings.mutate({ 
      simulationMode: checked 
    });
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalTitle(newValue);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      lastSyncTitle.current = newValue;
      updateSettings.mutate({
        dashboardTitle: newValue || "COOPER SNOOPER"
      });
    }, 500);
  };

  const requestCompass = async () => {
    // iOS specific permission request
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const response = await (DeviceOrientationEvent as any).requestPermission();
        if (response === 'granted') {
          alert("Compass calibrated!");
        } else {
          alert("Permission denied");
        }
      } catch (e) {
        console.error(e);
        alert("Error requesting compass access");
      }
    } else {
      alert("Compass active (No permission needed on this device)");
    }
  };

  return (
    <div className="fixed top-[calc(100vh-14.5rem)] right-6 z-50">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button 
            variant="outline" 
            size="sm" 
            className="h-10 w-10 rounded-full bg-card border-primary/50 text-primary shadow-[0_0_15px_rgba(0,255,0,0.2)] hover:bg-primary/20 hover:border-primary backdrop-blur-md p-0"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </SheetTrigger>
      
      <SheetContent side="bottom" className="bg-background border-t border-primary/30 h-[80vh] rounded-t-3xl">
        <SheetHeader className="mb-8">
          <SheetTitle className="text-primary text-2xl font-display tracking-widest uppercase border-b border-primary/20 pb-4">
            System Control
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-8">
          
          {/* Connection Status Card */}
          <div className="bg-card/50 p-4 rounded-xl border border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bluetooth className={`w-5 h-5 ${connectionStatus === 'connected' ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="font-mono text-sm uppercase">Link Status</span>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                connectionStatus === 'connected' ? 'bg-primary text-background' : 'bg-muted text-muted-foreground'
              }`}>
                {connectionStatus}
              </span>
            </div>
            
            <Button 
              onClick={onConnect}
              disabled={connectionStatus === 'connected' || isSimulating}
              className="w-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/50 font-bold"
            >
              {connectionStatus === 'connected' ? 'UNIT LINKED' : 'CONNECT TO DOG UNIT'}
            </Button>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-base text-primary">Dashboard Title</Label>
              <Input 
                value={localTitle} 
                onChange={handleTitleChange}
                className="bg-primary/5 border-primary/30 text-primary"
                placeholder="Enter custom title"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base text-primary">Simulation Mode</Label>
                <div className="text-xs text-primary/60">Generate mock telemetry data</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Switch 
                  checked={isSimulating}
                  onCheckedChange={handleSimToggle}
                  className="data-[state=checked]:bg-primary"
                />
                {!isSimulating && (
                  <span className="text-[9px] text-primary/40 uppercase font-mono">Real Mode Active</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
               <div className="space-y-0.5">
                <Label className="text-base text-primary">Compass Calibration</Label>
                <div className="text-xs text-primary/60">Required for iOS devices</div>
              </div>
              <Button size="sm" variant="outline" onClick={requestCompass} className="border-primary/50 text-primary hover:bg-primary/10">
                <Compass className="w-4 h-4 mr-2" />
                CALIBRATE
              </Button>
            </div>
          </div>

          {/* Info */}
          <div className="grid grid-cols-2 gap-4 pt-4">
             <div className="bg-muted/20 p-3 rounded border border-white/5">
                <div className="flex items-center gap-2 text-primary/50 mb-1">
                    <Satellite className="w-3 h-3" />
                    <span className="text-[10px] uppercase">GPS Protocol</span>
                </div>
                <div className="font-mono text-sm">L1/L5 DUAL BAND</div>
             </div>
             <div className="bg-muted/20 p-3 rounded border border-white/5">
                <div className="flex items-center gap-2 text-primary/50 mb-1">
                    <Activity className="w-3 h-3" />
                    <span className="text-[10px] uppercase">Update Rate</span>
                </div>
                <div className="font-mono text-sm">10Hz (0.1s)</div>
             </div>
          </div>

        </div>
      </SheetContent>
      </Sheet>
    </div>
  );
}
