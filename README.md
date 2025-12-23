# Spool

**Live Demo:** https://spoolroutes.com

Spool is a city-scale school transportation prototype that rethinks how student bus routing works by replacing isolated, school-specific bus fleets with a single, unified, demand-aware routing system.

Instead of each school operating its own fixed routes, often overlapping heavily with neighboring schools, Spool models school transportation as a shared city-wide network that dynamically pools students across schools and computes routes based on real daily demand.

---

## The Idea

In most cities, school transportation operates as dozens of disconnected systems. Each school plans its own routes independently, regardless of overlap in geography, timing, or student demand. The result is a dense “spider-web” of buses: multiple vehicles from different schools traveling the same streets at the same time to serve students who live near one another but attend different schools.

Spool replaces this fragmented model with a single routing layer that treats the city as one shared transportation problem.

At a high level, the system:
- Treats **schools as major coordinates** (destinations with time constraints)
- Treats **student home locations as minor coordinates**
- Generates **algorithmic bus stops** that minimize walking distance while maximizing pooling
- Assigns students to shared buses operating on **flexible, demand-aware routes** rather than fixed paths

Routes are recomputed based on actual demand. If fewer students ride on a given day, routes naturally shrink. If demand increases, capacity and routing adapt. The system factors in school start times, bus capacity, walk-to-stop tolerance, and regional constraints so buses remain local while maximizing seat utilization.

Instead of dozens of overlapping fleets, the city operates a **smaller, smarter pool of buses** that moves more students using fewer vehicles, less total distance, shorter average ride times, and lower emissions. With continuous re-optimization and real-time awareness, school transportation begins to resemble a shared mobility network rather than a rigid transit schedule.

---

## What This Prototype Demonstrates

SpoolRoutes is a functional prototype focused on demonstrating:
- City-wide pooling of students across multiple schools
- Demand-based route generation and comparison
- Quantitative evaluation of outcomes such as distance traveled, travel time, walking distance to stops, seat utilization, and estimated environmental impact
- A clean, explorable interface for understanding routing tradeoffs at scale

The emphasis is on **system design, routing logic, and measurable outcomes**, rather than static schedules or school-by-school planning.

---

## Screenshots
<img width="1477" height="763" alt="Screenshot 2025-12-23 at 4 14 42 AM" src="https://github.com/user-attachments/assets/c7fa33e8-2470-4bac-bc06-2c28e3c7b30d" />
<img width="858" height="451" alt="Screenshot 2025-12-23 at 4 15 32 AM" src="https://github.com/user-attachments/assets/0c765028-4c96-412e-ae1a-92c14ef16f2c" />
<img width="2240" height="1044" alt="Screenshot 2025-12-23 at 4 29 25 AM" src="https://github.com/user-attachments/assets/d9174df9-174a-48e4-a391-896b2b107597" />





---

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS / shadcn UI
- Mapbox APIs for map rendering and spatial visualization
- Supabase for backend services used in the deployed demo


---

## Author

Gautam Mehta
