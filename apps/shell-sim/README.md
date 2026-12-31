<a id="top"></a>

<div align="center">

<img src="./assets/readme/banner.svg" alt="Fireworks Display Banner" width="100%" />

<br/>

<p>
  <a href="https://fireworks-delta.vercel.app"><img src="./assets/readme/badges/live.svg" alt="Live Demo" /></a>
  <img src="./assets/readme/badges/js.svg" alt="JavaScript ES6+" />
  <img src="./assets/readme/badges/canvas.svg" alt="HTML5 Canvas" />
  <img src="./assets/readme/badges/audio.svg" alt="Web Audio API" />
</p>

<p>
  <a href="#features"><b>Features</b></a> ·
  <a href="#shells"><b>Shell Types</b></a> ·
  <a href="#controls"><b>Controls</b></a> ·
  <a href="#quick-start"><b>Run Locally</b></a>
</p>

<img src="./assets/readme/divider.svg" alt="" width="100%" />

</div>

## ✨ Overview

An interactive **HTML5 Canvas fireworks simulator** featuring realistic gravity &amp; air resistance, dynamic sky illumination, particle trails, procedural **Web Audio API** launch/burst sound effects, auto-launch choreography, and **Finale Mode** — all running directly in the browser with zero build step.

<a id="features"></a>

## 🎨 Features

- **Click / tap anywhere** to launch fireworks with customizable size (`3"` – `16"`) and quality (`Low` / `Normal` / `High`)
- **Dynamic sky lighting** (`None` / `Dim` / `Normal`) reacting to burst brightness
- **Auto-Launch &amp; Finale Mode** (single, dual, triple, pyramid barrages &amp; rapid-fire sequences)
- **Long Exposure Effect** simulating long-exposure light-trail photography
- **Object pooling &amp; adaptive quality** for smooth desktop and mobile rendering

<a id="shells"></a>

## 🎆 Shell Types

<details open>
<summary><b>Click to inspect all shell modes</b></summary>
<br/>

| Shell | Effect |
| :--- | :--- |
| **Random** | Cycles through all available shells |
| **Chrysanthemum** | Classic round burst with optional pistil &amp; streamers |
| **Ring** | Crisp circular burst pattern |
| **Palm** | Drooping willow-style arc with heavy glitter |
| **Strobe** | Flashing stars with strobe pulses |
| **Crossette** | Stars splitting into smaller sub-bursts |
| **Floral** | Multi-colored flower-like spread |
| **Ghost** | Invisible stars transitioning into bright color |
| **Horse Tail** | Long cascading trailing sparks |
| **Crackle** | Golden sparks paired with crackling bursts |
| **Falling Leaves** | Gracefully drifting leaf-like particles |
| **Willow** | Long golden weeping-willow trails |

</details>

<a id="controls"></a>

## 🎛️ Controls

| Input | Action |
| :--- | :--- |
| **Click / Tap** | Launch a firework at the cursor/touch position |
| **Bottom Edge Drag** | Adjust simulation speed |
| `P` | Toggle Play / Pause |
| `O` | Open / Close customization settings menu |
| `Esc` | Close settings menu |

<a id="quick-start"></a>

## 🚀 Run Locally

```bash
git clone https://github.com/Y1522/Fireworks.git
cd Fireworks

# Open index.html directly in your browser, or run a local static server:
python -m http.server 8080
```

## 📁 Repository Structure

```text
Fireworks/
├── index.html   # Page markup, canvas & HUD controls
├── Style.css    # Responsive layout & control menu styling
├── script.js    # Physics simulation, shell renderers & Web Audio logic
└── README.md
```

<sub>Inspired by <a href="https://cmiller.tech/">Caleb Miller</a>. Uses <code>fscreen</code>, <code>Stage.js</code>, and <code>MyMath.js</code>.</sub>

<img src="./assets/readme/divider.svg" alt="" width="100%" />

<div align="center">
  <sub>Built by <a href="https://github.com/Y1522">Youssef Sayed (@Y1522)</a> · Live at <a href="https://fireworks-delta.vercel.app">fireworks-delta.vercel.app</a> · <a href="#top">▲ Top</a></sub>
</div>
