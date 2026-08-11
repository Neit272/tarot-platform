'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface CrystalOrb3DProps {
  isThinking?: boolean;
  size?: number;
  className?: string;
}

export default function CrystalOrb3D({
  isThinking = false,
  size = 180,
  className = '',
}: CrystalOrb3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isThinkingRef = useRef(isThinking);

  // Sync ref without re-mounting canvas
  useEffect(() => {
    isThinkingRef.current = isThinking;
  }, [isThinking]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.z = 4.8;

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size);
    container.appendChild(renderer.domElement);

    // 3. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xb388eb, 3.5, 10);
    pointLight1.position.set(2, 2, 3);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x88d3eb, 3, 10);
    pointLight2.position.set(-2, -2, 2);
    scene.add(pointLight2);

    // 4. Outer Glass Crystal Sphere
    const outerGeometry = new THREE.SphereGeometry(1.35, 48, 48);
    const outerMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xfaf7f0,
      transparent: true,
      opacity: 0.35,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.85,
      ior: 1.5,
      reflectivity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      side: THREE.DoubleSide,
    });
    const outerSphere = new THREE.Mesh(outerGeometry, outerMaterial);
    scene.add(outerSphere);

    // 5. Inner Pulsating Nebula Core
    const coreGeometry = new THREE.SphereGeometry(0.85, 32, 32);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: 0xb388eb,
      emissive: 0x9c6be0,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      wireframe: true,
    });
    const innerCore = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(innerCore);

    // 6. Orbital Nebula Particles
    const particleCount = 220;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const colorLavender = new THREE.Color(0xb388eb);
    const colorGold = new THREE.Color(0xf3d99b);
    const colorCyan = new THREE.Color(0x88d3eb);

    for (let i = 0; i < particleCount; i++) {
      const radius = 0.95 + Math.random() * 0.7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);

      const rand = Math.random();
      const color = rand > 0.5 ? colorLavender : rand > 0.25 ? colorGold : colorCyan;
      particleColors[i * 3] = color.r;
      particleColors[i * 3 + 1] = color.g;
      particleColors[i * 3 + 2] = color.b;
    }

    particleGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(particlePositions, 3)
    );
    particleGeometry.setAttribute(
      'color',
      new THREE.BufferAttribute(particleColors, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.045,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 7. Mouse Parallax & Animation Loop
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      mouseX = x * 0.002;
      mouseY = y * 0.002;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let animationFrameId: number;
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) / 1000;
      const thinking = isThinkingRef.current;

      // Speed up spin & intensity when thinking
      const spinSpeed = thinking ? 0.028 : 0.009;
      const pulseSpeed = thinking ? 4.5 : 1.5;

      outerSphere.rotation.y += spinSpeed;
      innerCore.rotation.y -= spinSpeed * 1.5;
      innerCore.rotation.x += spinSpeed * 0.8;
      particles.rotation.y += spinSpeed * 2.0;

      // Pulsating aura scale & glow
      const pulseScale = 1.0 + Math.sin(elapsedTime * pulseSpeed) * (thinking ? 0.09 : 0.035);
      innerCore.scale.set(pulseScale, pulseScale, pulseScale);
      coreMaterial.emissiveIntensity = thinking ? 1.6 + Math.sin(elapsedTime * 6) * 0.5 : 0.85;

      // Subtle mouse camera sway
      camera.position.x += (mouseX - camera.position.x) * 0.05;
      camera.position.y += (-mouseY - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };

    animate();

    // 8. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);

      outerGeometry.dispose();
      outerMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [size]);

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Neo-Brutalist Soft Backdrop Glow */}
      <div 
        className={`absolute rounded-full transition-all duration-700 blur-xl ${
          isThinking 
            ? 'w-[140px] h-[140px] bg-[var(--accent)]/60 scale-125' 
            : 'w-[110px] h-[110px] bg-[var(--accent)]/30 scale-100'
        }`}
      />

      <div
        ref={containerRef}
        aria-hidden="true"
        className="relative z-10 cursor-pointer transition-transform duration-500 hover:scale-105 active:scale-95"
        style={{ width: size, height: size }}
      />
    </div>
  );
}
