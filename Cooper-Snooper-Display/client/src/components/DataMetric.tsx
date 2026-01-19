import { LucideIcon } from "lucide-react";

interface DataMetricProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: LucideIcon;
  size?: "sm" | "lg";
  align?: "left" | "right" | "center";
}

export function DataMetric({ 
  label, 
  value, 
  unit, 
  icon: Icon, 
  size = "sm",
  align = "center" 
}: DataMetricProps) {
  
  const alignClass = {
    left: "items-start text-left",
    right: "items-end text-right",
    center: "items-center text-center",
  }[align];

  return (
    <div className={`flex flex-col ${alignClass} space-y-1`}>
      <div className="flex items-center space-x-1.5 text-primary/60">
        {Icon && <Icon className="w-4 h-4" />}
        <span className="text-[10px] md:text-xs uppercase tracking-widest font-semibold">{label}</span>
      </div>
      
      <div className={`font-mono font-bold leading-none flex items-baseline hud-text-glow ${size === 'lg' ? 'text-4xl md:text-5xl' : 'text-xl md:text-2xl'}`}>
        <span>{value}</span>
        {unit && <span className="ml-1 text-sm md:text-base text-primary/60 font-sans font-normal">{unit}</span>}
      </div>
    </div>
  );
}
