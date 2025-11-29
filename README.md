# 🌌 Particle Dance

An interactive particle system built with React and Three.js, featuring gesture control.

## ✨ Features

- **🎨 Multiple Particle Patterns**: Sphere, Spiral, Wave, Heart, Cube
- **✋ Gesture Control**: Control particle expansion and contraction with hand movements via camera
- **🎯 Real-time Parameter Adjustment**: Color, size, and animation speed can be adjusted in real-time
- **💫 Smooth Animations**: High-performance 3D rendering powered by Three.js
- **📱 Responsive Design**: Adapts to different screen sizes

## 🚀 Quick Start

### Requirements
- Node.js 14+
- Modern browser with WebGL support

### Installation
```bash
npm install
```

### Start Development Server
```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### Build for Production
```bash
npm run build
```

## 🎮 How to Use

1. **Camera Permission**: Allow camera access on first visit (for gesture detection)
2. **Basic Controls**:
   - Top-right play/pause button: Control animation playback
   - Top-right menu button: Toggle control panel

3. **Gesture Interaction**:
   - Move hand closer to camera to contract particles
   - Move hand away from camera to expand particles
   - System detects light changes in real-time and converts them to particle animations

4. **Customization** (via right control panel):
   - 🎨 **Particle Color**: Choose your favorite color
   - 📏 **Particle Size**: Adjust particle display size
   - ⚡ **Animation Speed**: Control rotation and animation speed
   - ✨ **Particle Pattern**: Select different geometric shapes

## 🛠️ Tech Stack

- **React 19** - UI framework
- **Three.js** - 3D graphics rendering library
- **Lucide React** - Icon library
- **CSS-in-JS** - Styling
- **MediaDevices API** - Camera access

## 📁 Project Structure

```
src/
├── App.js              # Main app component (core particle system logic)
├── App.css             # Application styles
├── index.js            # App entry point
└── ...                 # Other standard React files
```

## 🎯 Core Features

### Particle Pattern Algorithms
- **Sphere**: Uniform distribution using spherical coordinates
- **Spiral**: Parametric equation-based spiral shape
- **Wave**: Sine wave arrangement
- **Heart**: Classic heart function parametric equation
- **Cube**: Random distribution within cubic space

### Gesture Detection Principle
Analyzes brightness from camera-captured images, mapping light changes to:
- Palm distance parameter (controls particle scaling)
- Explosion intensity (controls particle dispersion)

## 📄 License

MIT License - Free to use and modify

## 👨‍💻 Author

**CowdingPows** - Student Developer

---

*This is a fun learning project that demonstrates combining creative programming with interactive technology. Suggestions and improvements are welcome!*
