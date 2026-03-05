# Three.js Background Setup

## Installation

Run the following command to install Three.js dependencies:

```bash
npm install three @react-three/fiber @react-three/drei
```

## Features

The Three.js background includes:

1. **Animated Particles** - 2000 particles rotating in 3D space
2. **Wave Grid** - Animated wireframe plane with sine wave distortion
3. **Floating Cubes** - 5 wireframe cubes orbiting and floating

All animations are GPU-accelerated and optimized for performance.

## Components

- `ThreeBackground.jsx` - Main Three.js canvas with animations
- Particles with point material
- Animated wave grid with vertex manipulation
- Floating wireframe cubes

The background is now active on all auth screens (Sign In, Sign Up, Forgot Password).
