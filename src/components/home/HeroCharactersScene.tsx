import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, RoundedBox, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MODEL_PATHS = {
  developer: "/models/characters/man-in-hoodie.glb",
  strategist: "/models/characters/man-in-three-piece-suit.glb",
  educator: "/models/characters/woman-in-tracksuit.glb",
} as const;

useGLTF.preload(MODEL_PATHS.developer);
useGLTF.preload(MODEL_PATHS.strategist);
useGLTF.preload(MODEL_PATHS.educator);

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Hero 3D scene error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="builstry-r3f-fallback poppins-extrabold">
          <span>3D Preview Unavailable</span>
        </div>
      );
    }
    return this.props.children;
  }
}

interface CharacterProps {
  url: string;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  idleOffset?: number;
  reducedMotion: boolean;
}

function RiggedCharacter({
  url,
  position,
  rotationY = 0,
  scale = 1,
  idleOffset = 0,
  reducedMotion,
}: CharacterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(url);
  const { actions, mixer } = useAnimations(animations, groupRef);

  // Enable soft shadows on all character meshes without altering original GLB geometry
  useMemo(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [scene]);

  useEffect(() => {
    const idleAction = actions["Idle"] ?? Object.values(actions)[0];
    if (!idleAction) return;

    idleAction.reset();
    idleAction.setLoop(THREE.LoopRepeat, Infinity);
    idleAction.time = idleOffset;
    idleAction.fadeIn(0.3).play();

    if (reducedMotion) {
      idleAction.paused = true;
    }

    return () => {
      idleAction.fadeOut(0.2);
      idleAction.stop();
      mixer.stopAllAction();
    };
  }, [actions, mixer, idleOffset, reducedMotion]);

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <primitive object={scene} />
    </group>
  );
}

interface PodiumProps {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  emissive: string;
}

function PillarPodium({ position, size, color, emissive }: PodiumProps) {
  return (
    <RoundedBox
      args={size}
      radius={0.12}
      smoothness={4}
      position={position}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={color}
        roughness={0.28}
        metalness={0.12}
        emissive={emissive}
        emissiveIntensity={0.18}
      />
    </RoundedBox>
  );
}

function ResponsiveCameraRig() {
  const { camera, size } = useThree();

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 0.95) {
      persp.position.set(0, 1.05, 8.2);
      persp.fov = 38;
    } else if (aspect < 1.25) {
      persp.position.set(0, 1.0, 7.1);
      persp.fov = 36;
    } else if (aspect < 1.45) {
      persp.position.set(0, 0.95, 6.4);
      persp.fov = 35;
    } else {
      persp.position.set(0, 0.9, 5.95);
      persp.fov = 34;
    }
    persp.lookAt(0, 0.42, 0);
    persp.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

function OrbitRing() {
  return (
    <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2 - 0.14, 0, 0]} scale={[1.12, 0.42, 1]}>
      <torusGeometry args={[2.45, 0.05, 24, 96]} />
      <meshPhysicalMaterial
        color="#fff8ec"
        roughness={0.08}
        metalness={0.04}
        transmission={0.76}
        thickness={0.3}
        ior={1.45}
        transparent
        opacity={0.68}
      />
    </mesh>
  );
}

export function HeroCharactersScene() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isStageVisible, setIsStageVisible] = useState(true);

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Pause WebGL render loop when hero scrolls out of view to keep downstream scroll at 60fps
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsStageVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px", threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Podium base sits at y = -1.45
  // Left (Tech): height 1.35 -> center y = -0.775, top surface = -0.10
  // Center (Business Growth): height 1.70 -> center y = -0.60, top surface = +0.25
  // Right (EdTech): height 1.25 -> center y = -0.825, top surface = -0.20
  return (
    <SceneErrorBoundary>
      <div
        ref={stageRef}
        className="builstry-r3f-stage"
        aria-label="Interactive 3D three-pillar character showcase"
      >
        <Canvas
          shadows
          frameloop={isStageVisible ? "always" : "never"}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0.95, 6.6], fov: 35, near: 0.1, far: 50 }}
        >
          <ResponsiveCameraRig />

          {/* Studio & ambient lighting */}
          <ambientLight intensity={0.68} color="#fff8ec" />
          <hemisphereLight args={["#fff8ec", "#38271f", 0.72]} />
          <directionalLight
            position={[3.8, 7.0, 6.0]}
            intensity={1.7}
            color="#fff8ec"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-near={1}
            shadow-camera-far={20}
            shadow-camera-left={-4.5}
            shadow-camera-right={4.5}
            shadow-camera-top={4.5}
            shadow-camera-bottom={-3}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-4.2, 4.2, -3.5]} intensity={0.72} color="#f1e8d9" />

          {/* Subtle pillar colour fill lights */}
          <pointLight position={[-1.65, 0.85, 1.7]} intensity={0.95} distance={4.8} color="#ff0000" />
          <pointLight position={[0, 1.25, 1.9]} intensity={0.95} distance={4.8} color="#c2df0a" />
          <pointLight position={[1.65, 0.85, 1.7]} intensity={0.95} distance={4.8} color="#8b35ce" />

          <Suspense fallback={null}>
            <group position={[0, -0.05, 0]}>
              {/* Left: Technology (Vibrant Red) */}
              <PillarPodium
                position={[-1.62, -0.775, 0]}
                size={[1.24, 1.35, 1.08]}
                color="#ff0000"
                emissive="#8a0000"
              />
              <RiggedCharacter
                url={MODEL_PATHS.developer}
                position={[-1.62, -0.1, 0]}
                rotationY={0.16}
                scale={1.0}
                idleOffset={0}
                reducedMotion={reducedMotion}
              />

              {/* Center: Business Growth (Electric Lime) */}
              <PillarPodium
                position={[0, -0.6, 0]}
                size={[1.3, 1.7, 1.12]}
                color="#c2df0a"
                emissive="#586900"
              />
              <RiggedCharacter
                url={MODEL_PATHS.strategist}
                position={[0, 0.25, 0]}
                rotationY={0}
                scale={1.0}
                idleOffset={0.65}
                reducedMotion={reducedMotion}
              />

              {/* Right: EdTech (Rich Violet) */}
              <PillarPodium
                position={[1.62, -0.825, 0]}
                size={[1.24, 1.25, 1.08]}
                color="#8b35ce"
                emissive="#471370"
              />
              <RiggedCharacter
                url={MODEL_PATHS.educator}
                position={[1.62, -0.2, 0]}
                rotationY={-0.16}
                scale={1.02}
                idleOffset={1.25}
                reducedMotion={reducedMotion}
              />

              <OrbitRing />
            </group>

            <ContactShadows
              position={[0, -1.5, 0]}
              opacity={0.32}
              scale={9.5}
              blur={2.2}
              far={3.5}
              color="#38271f"
            />
          </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
