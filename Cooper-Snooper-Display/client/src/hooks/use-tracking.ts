import { useState, useEffect, useCallback } from 'react';
import { type TrackingData } from '@shared/schema';

// This hook manages the "real-time" data from either BLE or Simulation
export function useTracking(isSimulation: boolean) {
  const [data, setData] = useState<TrackingData & { signal?: number; myBattery?: number; dogBattery?: number }>({
    dogSatellites: 0,
    mySatellites: 0,
    bearingToDog: 0,
    phoneHeading: 0,
    dogSpeed: 0,
    dogDistance: 0,
    signal: 100,
    myBattery: 100,
    dogBattery: 100,
    lastUpdate: Date.now(),
  });

  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

  // SIMULATION LOGIC
  useEffect(() => {
    if (!isSimulation) return;

    setConnectionStatus('connected');
    
    const interval = setInterval(() => {
      setData(prev => {
        // Simulate wandering dog
        const bearingChange = (Math.random() - 0.5) * 10;
        const distChange = (Math.random() - 0.5) * 5;
        const speed = Math.abs(Math.random() * 15 + (prev.dogSpeed - 7)); // Smoothing speed a bit
        
        return {
          dogSatellites: Math.floor(Math.random() * 5) + 8, // 8-12 sats
          mySatellites: Math.floor(Math.random() * 4) + 10, // 10-13 sats
          bearingToDog: (prev.bearingToDog + bearingChange + 360) % 360,
          phoneHeading: prev.phoneHeading, // This comes from real sensor even in sim usually, but we'll mock if sensor fails
          dogSpeed: Math.max(0, parseFloat(speed.toFixed(1))),
          dogDistance: Math.max(0, parseFloat((prev.dogDistance + distChange).toFixed(0))),
          lastUpdate: Date.now(),
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSimulation]);

  // REAL COMPASS LOGIC (DeviceOrientation)
  // This runs regardless of simulation mode usually, so user can rotate phone
  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      // alpha is the compass direction (0-360)
      if (event.alpha !== null) {
        // iOS requires webkitCompassHeading
        const heading = (event as any).webkitCompassHeading || (360 - event.alpha);
        setData(prev => ({ ...prev, phoneHeading: heading }));
      }
    };

    // Note: Permissions handled in UI component via button click usually
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  const connectBLE = useCallback(async () => {
    if (isSimulation) {
      alert("Please turn off Simulation Mode in the menu to connect to real hardware.");
      return;
    }
    
    setConnectionStatus('connecting');
    try {
      // Use the service UUID "1234" and characteristic "5678" from the Arduino code
      // We'll use the 128-bit version to be safer with some browser implementations
      const SERVICE_UUID = '00001234-0000-1000-8000-00805f9b34fb';
      const CHAR_UUID = '00005678-0000-1000-8000-00805f9b34fb';

      const device = await (navigator as any).bluetooth.requestDevice({
        filters: [{ name: 'DogTracker' }],
        optionalServices: [SERVICE_UUID]
      });

      const server = await device.gatt?.connect();
      const service = await server?.getPrimaryService(SERVICE_UUID);
      const characteristic = await service?.getCharacteristic(CHAR_UUID);

      await characteristic?.startNotifications();
      
      characteristic?.addEventListener('characteristicvaluechanged', (event: any) => {
        const value = new TextDecoder().decode(event.target.value);
        console.log("Received BLE data:", value);
        
        // Arduino format: "B:bearing,S:speed,D:distance,Sig:signal,My:myBatt,Dog:dogBatt"
        const parts = value.split(',');
        const parsed: any = {};
        parts.forEach(p => {
          const [key, val] = p.split(':');
          if (key && val) {
            parsed[key] = parseFloat(val);
          }
        });

        setData(prev => ({
          ...prev,
          bearingToDog: !isNaN(parsed['B']) ? parsed['B'] : prev.bearingToDog,
          dogSpeed: !isNaN(parsed['S']) ? parsed['S'] : prev.dogSpeed,
          dogDistance: !isNaN(parsed['D']) ? parsed['D'] : prev.dogDistance,
          signal: !isNaN(parsed['Sig']) ? parsed['Sig'] : prev.signal,
          myBattery: !isNaN(parsed['My']) ? parsed['My'] : prev.myBattery,
          dogBattery: !isNaN(parsed['Dog']) ? parsed['Dog'] : prev.dogBattery,
          lastUpdate: Date.now(),
        }));
      });

      setConnectionStatus('connected');
      
      device.addEventListener('gattserverdisconnected', () => {
        setConnectionStatus('disconnected');
        console.log("BLE Device disconnected");
      });

    } catch (err) {
      console.error("BLE Connection failed", err);
      setConnectionStatus('disconnected');
      // Show more user-friendly error
      if ((err as Error).name === 'NotFoundError') {
        // User cancelled or device not found
      } else {
        alert("Bluetooth connection failed. Ensure your DogTracker is nearby and advertising.");
      }
      throw err;
    }
  }, [isSimulation]);

  return { data, connectionStatus, connectBLE };
}
