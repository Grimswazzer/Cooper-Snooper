# Cooper Snooper - Dog Tracking Dashboard

## Overview

Cooper Snooper is a real-time dog tracking application designed for mobile-first use. It displays a tactical-style HUD (heads-up display) showing directional bearing to a GPS-equipped dog collar, along with satellite counts, speed, and distance metrics. The application supports both simulation mode for testing and real BLE (Bluetooth Low Energy) connectivity to a LoRa-based GPS tracker.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite with custom path aliases (@/, @shared/, @assets/)

The frontend uses a tactical/military-inspired UI theme with neon green on dark navy colors, custom fonts (Chakra Petch for display, JetBrains Mono for monospace), and CRT scanline effects for visual style.

### Backend Architecture
- **Framework**: Express.js 5 on Node.js
- **Database ORM**: Drizzle ORM with PostgreSQL
- **API Pattern**: REST endpoints defined in shared/routes.ts with Zod validation
- **Session Storage**: connect-pg-simple for PostgreSQL-backed sessions

### Data Flow
1. Settings (simulation mode toggle) are persisted in PostgreSQL
2. Real-time tracking data comes from either:
   - **Simulation mode**: Client-side generated mock data with wandering dog behavior
   - **BLE mode**: Web Bluetooth API connecting to LoRa GPS tracker hardware
3. Device compass (DeviceOrientationEvent) provides phone heading for relative bearing calculation

### Key Components
- **TrackingArrow**: Main directional indicator showing bearing to dog relative to phone heading
- **DataMetric**: Reusable component for displaying labeled metrics with icons
- **SystemMenu**: Settings panel for simulation toggle, BLE connection, and compass calibration

### Hardware Integration
The attached_assets folder contains reference Arduino code for a LoRa-based GPS dog collar using:
- Heltec LoRa module (868MHz)
- GPS module on pins 47/48
- OLED display (SSD1306)
- BLE for phone connectivity

The mobile app receives GPS packets containing: latitude, longitude, speed, battery level, and satellite count.

## External Dependencies

### Database
- **PostgreSQL**: Primary data store accessed via DATABASE_URL environment variable
- **Drizzle Kit**: Database migrations stored in /migrations folder

### Third-Party Services
- **Web Bluetooth API**: For BLE connectivity to dog tracker hardware (browser-dependent)
- **DeviceOrientationEvent**: For compass heading on mobile devices (requires permission on iOS)

### Key NPM Packages
- drizzle-orm / drizzle-zod: Database ORM with schema validation
- @tanstack/react-query: Server state management
- shadcn/ui (Radix primitives): Accessible UI components
- wouter: Client-side routing
- zod: Runtime type validation for API contracts