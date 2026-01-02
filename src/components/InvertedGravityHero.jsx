import React, { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, extend } from '@react-three/fiber'
import { Instances, Instance, Environment } from '@react-three/drei'
import * as THREE from 'three'

// Extend FogExp2 to use in JSX
extend({ FogExp2: THREE.FogExp2 })

// Falling cubes component using instancing
function FallingCubes({ count = 2500 }) {
  const instancesRef = useRef()

  // Generate random initial positions and properties for particles
  const particles = useMemo(() => {
    const temp = []
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 80
      const y = 15 + Math.random() * 15 // Start from "ceiling"
      const z = (Math.random() - 0.5) * 80
      const rotation = [
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      ]
      const rotationSpeed = [
        (Math.random() - 0.5) * 0.005,
        (Math.random() - 0.5) * 0.005,
        (Math.random() - 0.5) * 0.005
      ]
      const scale = 0.15 + Math.random() * 0.4

      temp.push({
        x,
        y,
        z,
        rotation,
        rotationSpeed,
        scale,
        currentRotation: [...rotation]
      })
    }
    return temp
  }, [count])

  useFrame(() => {
    if (!instancesRef.current) return

    particles.forEach((particle, i) => {
      let { x, y, z, currentRotation, rotationSpeed, scale } = particle

      // Falling motion with constant velocity [0, -0.5, 0]
      y -= 0.5 * 0.016 // Approximate 60fps

      // Reset particle when it falls below view
      if (y < -30) {
        y = 15 + Math.random() * 15
        x = (Math.random() - 0.5) * 80
        z = (Math.random() - 0.5) * 80
      }

      // Update rotation
      currentRotation[0] += rotationSpeed[0]
      currentRotation[1] += rotationSpeed[1]
      currentRotation[2] += rotationSpeed[2]

      // Store updated values
      particle.y = y
      particle.x = x
      particle.z = z

      // Create transformation matrix
      const matrix = new THREE.Matrix4()
      matrix.compose(
        new THREE.Vector3(x, y, z),
        new THREE.Euler(...currentRotation),
        new THREE.Vector3(scale, scale, scale)
      )

      instancesRef.current.setMatrixAt(i, matrix)
    })

    instancesRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <Instances ref={instancesRef} limit={count}>
      <boxGeometry args={[1, 1, 1]} />
      <meshPhysicalMaterial
        color="#F0F0F0"
        roughness={0.8}
        transmission={0.2}
        thickness={0.5}
        metalness={0.1}
        clearcoat={0.2}
        clearcoatRoughness={0.3}
      />
      {particles.map((_, i) => (
        <Instance key={i} />
      ))}
    </Instances>
  )
}

// Falling pyramids component using instancing
function FallingPyramids({ count = 2500 }) {
  const instancesRef = useRef()

  const particles = useMemo(() => {
    const temp = []
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 80
      const y = 15 + Math.random() * 15
      const z = (Math.random() - 0.5) * 80
      const rotation = [
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      ]
      const rotationSpeed = [
        (Math.random() - 0.5) * 0.006,
        (Math.random() - 0.5) * 0.006,
        (Math.random() - 0.5) * 0.006
      ]
      const scale = 0.15 + Math.random() * 0.35

      temp.push({
        x,
        y,
        z,
        rotation,
        rotationSpeed,
        scale,
        currentRotation: [...rotation]
      })
    }
    return temp
  }, [count])

  useFrame(() => {
    if (!instancesRef.current) return

    particles.forEach((particle, i) => {
      let { x, y, z, currentRotation, rotationSpeed, scale } = particle

      // Falling motion
      y -= 0.5 * 0.016

      // Reset particle when it falls below view
      if (y < -30) {
        y = 15 + Math.random() * 15
        x = (Math.random() - 0.5) * 80
        z = (Math.random() - 0.5) * 80
      }

      // Update rotation
      currentRotation[0] += rotationSpeed[0]
      currentRotation[1] += rotationSpeed[1]
      currentRotation[2] += rotationSpeed[2]

      particle.y = y
      particle.x = x
      particle.z = z

      const matrix = new THREE.Matrix4()
      matrix.compose(
        new THREE.Vector3(x, y, z),
        new THREE.Euler(...currentRotation),
        new THREE.Vector3(scale, scale, scale)
      )

      instancesRef.current.setMatrixAt(i, matrix)
    })

    instancesRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <Instances ref={instancesRef} limit={count}>
      <coneGeometry args={[0.5, 1, 4]} />
      <meshPhysicalMaterial
        color="#F0F0F0"
        roughness={0.8}
        transmission={0.2}
        thickness={0.5}
        metalness={0.1}
        clearcoat={0.2}
        clearcoatRoughness={0.3}
      />
      {particles.map((_, i) => (
        <Instance key={i} />
      ))}
    </Instances>
  )
}

// Frozen surface ceiling component - minimal concrete plane
function FrozenCeiling() {
  const meshRef = useRef()

  return (
    <mesh ref={meshRef} rotation={[-Math.PI, 0, 0]} position={[0, 15, 0]}>
      <planeGeometry args={[150, 150, 1, 1]} />
      <meshPhysicalMaterial
        color="#C8C8C8"
        roughness={0.6}
        metalness={0.3}
        envMapIntensity={0.4}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

// Camera controller with slow dolly-in
function CameraController() {
  useFrame((state) => {
    // Slow constant movement forward (dolly in)
    state.camera.position.z -= 0.01

    // Very subtle drift to add life
    state.camera.position.x += Math.sin(state.clock.elapsedTime * 0.15) * 0.002
  })

  return null
}

// Main 3D scene
function Scene() {
  return (
    <>
      {/* Camera controller */}
      <CameraController />

      {/* FogExp2 - Exponential fog for atmospheric depth */}
      <fogExp2 attach="fog" args={['#E0E0E0', 0.02]} />

      {/* Main directional light from below - creating backlighting effect */}
      <directionalLight
        position={[0, -10, 5]}
        intensity={3}
        color="#FFFFFF"
      />

      {/* Subtle ambient light for overall illumination */}
      <ambientLight intensity={0.4} color="#E0E0E0" />

      {/* Additional rim light for edge highlighting */}
      <directionalLight
        position={[5, -8, -3]}
        intensity={1.5}
        color="#F0F0F0"
      />

      {/* Back light for depth */}
      <directionalLight
        position={[-3, -5, -10]}
        intensity={1}
        color="#D8D8D8"
      />

      {/* Frozen ceiling surface */}
      <FrozenCeiling />

      {/* Falling geometric objects - 5000 total instances */}
      <FallingCubes count={2500} />
      <FallingPyramids count={2500} />
    </>
  )
}

// Main Hero component
export default function InvertedGravityHero() {
  return (
    <div className="relative w-full h-screen bg-[#E0E0E0] overflow-hidden">
      {/* 3D Canvas with perspective camera FOV 50 */}
      <Canvas
        camera={{
          position: [0, 0, 25],
          fov: 50,
          near: 0.1,
          far: 200
        }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2
        }}
      >
        <Scene />
      </Canvas>

      {/* Overlay content - monochrome theme */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center text-gray-800 z-10 px-4">
          <div className="mb-6">
            <span className="inline-block px-4 py-2 bg-white/40 backdrop-blur-sm border border-gray-300 rounded-full text-xs tracking-[0.3em] font-semibold">
              STUDIO LAT.91
            </span>
          </div>
          <h1 className="text-6xl md:text-8xl font-bold mb-6 tracking-tight text-gray-900 drop-shadow-sm">
            重力反転空間
          </h1>
          <p className="text-lg md:text-xl text-gray-700 max-w-2xl mx-auto leading-relaxed">
            Cold, Silent, Monumental
          </p>
        </div>
      </div>
    </div>
  )
}
