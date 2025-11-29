import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { Menu, Pause, Play, X } from 'lucide-react';
import './App.css';

// 爱心顶点生成函数
function generateHeartVertices(count) {
  const vertices = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const scale = 0.05;
    vertices.push({
      x: x * scale,
      y: y * scale,
      z: (Math.random() - 0.5) * 0.3,
    });
  }
  return vertices;
}

// 球体顶点生成函数
function generateSphereVertices(count) {
  const vertices = [];
  for (let i = 0; i < count; i++) {
    const phi = Math.acos(-1 + (2 * i) / count);
    const theta = Math.sqrt(count * Math.PI) * phi;
    vertices.push({
      x: Math.cos(theta) * Math.sin(phi),
      y: Math.sin(theta) * Math.sin(phi),
      z: Math.cos(phi),
    });
  }
  return vertices;
}

// 螺旋顶点生成函数
function generateSpiralVertices(count) {
  const vertices = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 8;
    const height = (i / count) * 2 - 1;
    const radius = Math.sqrt(Math.abs(1 - height * height));
    vertices.push({
      x: Math.cos(angle) * radius,
      y: height,
      z: Math.sin(angle) * radius,
    });
  }
  return vertices;
}

// 波浪顶点生成函数
function generateWaveVertices(count) {
  const vertices = [];
  for (let i = 0; i < count; i++) {
    const x = (i % 50) / 50 * 2 - 1;
    const y = Math.sin((i / count) * Math.PI * 6) * 0.8;
    const z = Math.cos((i / count) * Math.PI * 6) * 0.8;
    vertices.push({ x, y, z });
  }
  return vertices;
}

// 立方体顶点生成函数
function generateCubeVertices(count) {
  const vertices = [];
  for (let i = 0; i < count; i++) {
    vertices.push({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: (Math.random() - 0.5) * 2,
    });
  }
  return vertices;
}

const GestureParticleSystem = () => {
  // 基础 Ref 定义
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const pointsRef = useRef(null);
  const cameraRef = useRef(null);
  const videoRef = useRef(null);
  const isRunningRef = useRef(true);
  const animationIdRef = useRef(null);
  const explosionStrengthRef = useRef(0);

  // 状态管理
  const [color, setColor] = useState('#00ff88');
  const [pattern, setPattern] = useState('sphere');
  const [palmDistance, setPalmDistance] = useState(1);
  const [panelOpen, setPanelOpen] = useState(false);
  const [particleSize, setParticleSize] = useState(0.03);
  const [speed, setSpeed] = useState(0.5);

  // 粒子图案配置：使用 useMemo 缓存，避免每次渲染创建新对象
  const patterns = useMemo(() => ({
    sphere: { name: '球体', vertices: generateSphereVertices(1000) },
    spiral: { name: '螺旋', vertices: generateSpiralVertices(1000) },
    wave: { name: '波浪', vertices: generateWaveVertices(1000) },
    heart: { name: '❤️ 爱心', vertices: generateHeartVertices(1000) },
    cube: { name: '立方体', vertices: generateCubeVertices(1000) },
  }), []); // 空依赖数组：仅在组件首次渲染时创建一次

  // 核心初始化 Effect（修复所有依赖项和 Ref 清理问题）
  useEffect(() => {
    // 提前缓存 ref 当前值，避免清理时变化
    const container = containerRef.current;
    if (!container) return;

    // 初始化 THREE.js 场景
    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e27);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 2.8;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 光源配置
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(color, 1); // 使用当前颜色状态
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // 摄像头权限请求
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user' } })
      .then((stream) => {
        const video = document.createElement('video');
        video.srcObject = stream;
        video.play();
        videoRef.current = video;
      })
      .catch((err) => console.log('摄像头访问被拒绝：', err));

    // 初始化粒子几何体
    const geometry = new THREE.BufferGeometry();
    const positions = patterns[pattern].vertices.map((v) => [v.x, v.y, v.z]).flat();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));

    // 粒子材质
    const material = new THREE.PointsMaterial({
      color: color,
      size: particleSize,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);
    pointsRef.current = points;

    // 存储原始顶点数据
    pointsRef.current.userData = {
      originalPositions: patterns[pattern].vertices,
      geometry: geometry,
    };

    // 动画循环
    let time = 0;
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      if (!isRunningRef.current) return;

      time += 0.016 * speed;

      // 摄像头数据处理
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        const canvas = document.createElement('canvas');
        canvas.width = 80;
        canvas.height = 80;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoRef.current, 0, 0, 80, 80);

        const imageData = ctx.getImageData(0, 0, 80, 80);
        const data = imageData.data;
        let brightness = 0;
        for (let i = 0; i < data.length; i += 4) {
          brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
        }
        brightness /= 80 * 80;

        // 更新手掌距离和爆炸强度
        const newDistance = 0.3 + (brightness / 255) * 2;
        setPalmDistance(newDistance);
        const explosionPower = (brightness / 255 - 0.3) * 3;
        explosionStrengthRef.current = Math.max(explosionPower, 0);

        // 更新粒子位置
        const positionsArr = geometry.attributes.position.array;
        const originalPositions = pointsRef.current.userData.originalPositions;
        for (let i = 0; i < originalPositions.length; i++) {
          const v = originalPositions[i];
          let scale = newDistance;
          if (explosionStrengthRef.current > 0.1) {
            scale += explosionStrengthRef.current * 1.5;
          }
          positionsArr[i * 3] = v.x * scale;
          positionsArr[i * 3 + 1] = v.y * scale;
          positionsArr[i * 3 + 2] = v.z * scale;
        }
        geometry.attributes.position.needsUpdate = true;
      }

      // 粒子旋转和脉冲效果
      points.rotation.x += 0.0002 * speed;
      points.rotation.y += 0.0004 * speed;
      const pulse = 1 + Math.sin(time * 1.5) * 0.08;
      points.scale.set(pulse, pulse, pulse);

      // 渲染场景
      renderer.render(scene, camera);
    };

    animate();

    // 窗口大小调整监听
    const handleResize = () => {
      const newWidth = window.innerWidth;
      const newHeight = window.innerHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    // 清理函数（修复 Ref 引用问题）
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      // 使用缓存的 container 变量，避免 ref 变化
      if (renderer.domElement && container && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, [color, particleSize, pattern, patterns, speed]); // 添加上所有依赖项

  // 粒子颜色更新 Effect
  useEffect(() => {
    if (pointsRef.current) {
      pointsRef.current.material.color.setStyle(color);
      // 同时更新点光源颜色
      const pointLight = sceneRef.current?.getObjectByProperty('type', 'PointLight');
      if (pointLight) pointLight.color.setStyle(color);
    }
  }, [color]);

  // 粒子图案切换 Effect
  useEffect(() => {
    if (pointsRef.current && pointsRef.current.userData) {
      const geometry = pointsRef.current.userData.geometry;
      const positions = patterns[pattern].vertices.map((v) => [v.x, v.y, v.z]).flat();
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
      pointsRef.current.userData.originalPositions = patterns[pattern].vertices;
    }
  }, [pattern, patterns]); // 添加上 patterns 依赖

  // 粒子大小更新 Effect
  useEffect(() => {
    if (pointsRef.current) {
      pointsRef.current.material.size = particleSize;
    }
  }, [particleSize]);

  return (
    <div className="fixed inset-0 bg-black overflow-hidden">
      <div ref={containerRef} className="absolute inset-0 w-screen h-screen" />

      {/* 顶部控制栏 */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-black to-transparent flex items-center justify-between px-6 z-50">
        <div className="text-cyan-400 text-xl font-bold">🌌 粒子系统</div>
        <div className="flex gap-3">
          <button
            onClick={() => (isRunningRef.current = !isRunningRef.current)}
            className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition"
          >
            {isRunningRef.current ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button
            onClick={() => setPanelOpen(!panelOpen)}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition"
          >
            {panelOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* 底部状态栏 */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black to-transparent flex items-center px-6 z-50">
        <div className="text-cyan-400 text-sm font-mono space-x-6 flex">
          <span>✋ 距离: {palmDistance.toFixed(2)}</span>
          <span>📊 模式: {patterns[pattern].name}</span>
          <span>⚡ 速度: {speed.toFixed(1)}x</span>
        </div>
      </div>

      {/* 右侧控制面板 */}
      <div
        className={`fixed top-0 right-0 h-screen w-80 bg-slate-900 shadow-2xl flex flex-col gap-5 p-6 overflow-y-auto transition-all duration-300 z-40 border-l border-cyan-500 ${
          panelOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-cyan-400">控制面板</h1>
          <button onClick={() => setPanelOpen(false)} className="p-2 hover:bg-slate-700 rounded-lg">
            <X size={20} className="text-gray-300" />
          </button>
        </div>

        <div>
          <label className="block text-sm font-semibold text-cyan-400 mb-2">🎨 粒子颜色</label>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-full h-12 rounded-lg cursor-pointer border-2 border-cyan-500"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-cyan-400 mb-2">📏 粒子大小</label>
          <input
            type="range"
            min="0.01"
            max="0.1"
            step="0.01"
            value={particleSize}
            onChange={(e) => setParticleSize(parseFloat(e.target.value))}
            className="w-full"
          />
          <div className="text-xs text-gray-400 text-right mt-1">{particleSize.toFixed(2)}</div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-cyan-400 mb-2">⚡ 动画速度</label>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full"
          />
          <div className="text-xs text-gray-400 text-right mt-1">{speed.toFixed(1)}x</div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-cyan-400 mb-3">✨ 粒子图案</label>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(patterns).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setPattern(key)}
                className={`p-2 rounded-lg text-sm font-medium transition ${
                  pattern === key
                    ? 'bg-cyan-500 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                {val.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg text-xs text-gray-300">
          <p className="font-semibold text-cyan-400 mb-2">📊 系统信息</p>
          <p>• 粒子数量: 1000+</p>
          <p>• 当前图案: {patterns[pattern].name}</p>
          <p>• 摄像头状态: {videoRef.current ? '✓ 已连接' : '⏳ 连接中'}</p>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg text-xs text-gray-300">
          <p className="font-semibold text-cyan-400 mb-2">📖 使用说明</p>
          <p>允许摄像头权限后，手部光照变化会控制粒子的收缩与扩散。可通过面板选择图案、调整颜色和大小定制效果。</p>
        </div>
      </div>
    </div>
  );
};

export default GestureParticleSystem;