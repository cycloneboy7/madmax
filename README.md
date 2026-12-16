# Mad Max: Furry Road

An interactive 3D cel-shaded endless desert driving & pursuit game built with only **Three.js**, **React**, **TypeScript**, and **Vite**.

> **Disclaimer:** Unofficial fan-made tribute project. Not affiliated with Warner Bros., George Miller, or the official *Mad Max* franchise.

## Features

- **Endless Desert:** rolling sand dunes, cel-shaded sand ripples, wind-blown dust motes, and atmospheric mist-blended mountain ridges extending seamlessly to the horizon.
- **2D Comic Style:** Custom muscle car with inverted-hull ink outlines, front wheel steering, suspension pitch/roll, and terrain-hugging tire trails.
- **3 Wasteland Pursuit Raiders:** *Interceptor*, *Buggy*, and *War Rig* chase you across the dunes with deterministic telegraphed ramming attacks and flashing warning lights.
- **Survival Loop:** 3-hit Armor system, cactus collisions, camera shake, impact knockback, distance counter, `Esc` pause-in-place menu return, and 
**WASTED** Game Over / Retry flow.

## Controls
| Key / Input | Action |
| --- | --- |
| `W` / `↑` / `Space` | Accelerate / Boost (helps outrun enemy lunges) |
| `S` / `↓` | Brake |
| `A` / `←` and `D` / `→` | Steer left / right across the dunes |
| `Esc` | Stop car in place and return to the menu screen |

## AI USAGE
- **3D Models & Core Design:** All primary 3D models and scene geometry (including the muscle car, planet, sun, and overall artistic direction) were created manually without AI-generated 3D assets.
- **Assistance & Debugging:** AI tools were used strictly as a learning aid to help diagnose and fix TypeScript, WebGL/Three.js, and shader errors that were challenging to troubleshoot as a beginner, as well as for step-by-step guidance on gameplay and audio integration.