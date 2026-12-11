"use client";


import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { ProductionContent } from "@/lib/content/digital-pages";
import type { Locale } from "@/lib/content/about-us";
import RelatedProducts from "@/components/related-products/RelatedProducts";
import NewsletterSubscription from "@/components/newsletter/NewsletterSubscription";
import HomeVideo from "@/features/home/home-video/HomeVideo";
import { useHomeCompact } from "@/features/home/HomeMobileSections";
import { EngineeringLifecycleCarousel } from "@/features/im-pump/ImPumpPage";
import { FiArrowUpRight } from "react-icons/fi";
import * as THREE from "three";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { Environment, Html, OrbitControls, useGLTF } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";


// Reference colors are sRGB; THREE.Color converts them to linear shader values.
export const FACTORY_PALETTE = {
  facade: "#6C767C",
  side: "#B0B6B8",
  entrance: "#272A2D",
  bands: "#4A5359",
  fascia: "#737D82",
  portal: "#815D49",
  solarCell: "#2B3748",
  solarFrame: "#9AA4AC",
} as const;

export const FACTORY_PATTERN = {
  corrugationPitch: 0.018,
  panelWidth: 0.42,
  panelDepth: 0.4,
} as const;

type Surface = "body" | "door" | "entrance" | "bands" | "fascia" | "portal";
const normalizedName = (name: string) => name.replace(/[^a-zA-Z0-9]/g, "");

function belongsTo(object: THREE.Object3D, name: string): boolean {
  for (
    let current: THREE.Object3D | null = object;
    current;
    current = current.parent
  ) {
    if (
      normalizedName(current.userData.name ?? current.name) ===
      normalizedName(name)
    )
      return true;
  }
  return false;
}

function referenceMaterial(
  source: THREE.MeshStandardMaterial,
  surface: Surface,
) {
  const material = source.clone();
  material.roughness = surface === "entrance" ? 0.48 : 0.6;
  material.metalness = surface === "entrance" ? 0.12 : 0.22;
  material.envMapIntensity = 0.3;
  material.onBeforeCompile = (shader) => {
    for (const [name, color] of Object.entries(FACTORY_PALETTE)) {
      shader.uniforms[`factory_${name}`] = { value: new THREE.Color(color) };
    }
    const varyings =
      "varying vec3 vFactoryPosition; varying vec3 vFactoryNormal;\n";
    shader.vertexShader =
      varyings +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
       vFactoryPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
       vFactoryNormal = transformNormalByInverseViewMatrix(transformedNormal, viewMatrix);`,
      );
    shader.fragmentShader =
      varyings +
      Object.keys(FACTORY_PALETTE)
        .map((name) => `uniform vec3 factory_${name};`)
        .join("\n") +
      "\n" +
      shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
       vec3 factoryP = vFactoryPosition;
       vec3 factoryN = normalize(vFactoryNormal);
       bool factoryRoof = ${surface === "body" ? "true" : "false"}
         && factoryN.y > 0.7 && factoryP.y > 0.625 && factoryP.y < 0.85;
       bool factoryEntrance = (factoryN.z > 0.7 && factoryP.z > 3.36 && factoryP.x > 1.485)
         || (factoryN.x > 0.7 && factoryP.x > 3.38 && factoryP.z > 2.44);
       bool factoryCorrugated = ${
         surface === "door"
           ? "true"
           : surface === "body"
             ? "!factoryRoof && !factoryEntrance && abs(factoryN.y) < 0.65 && factoryP.y > 0.02 && factoryP.y < 0.65"
             : "false"
       };
       float factoryRows = factoryP.y / ${FACTORY_PATTERN.corrugationPitch};
       float factoryPhase = fract(factoryRows);
       float factoryAA = max(fwidth(factoryRows), 0.025);
       float factorySeam = 1.0 - smoothstep(0.015, 0.015 + factoryAA,
         min(factoryPhase, 1.0 - factoryPhase));
       if (factoryRoof) {
         vec2 panel = (factoryP.xz + vec2(3.5)) / vec2(${FACTORY_PATTERN.panelWidth}, ${FACTORY_PATTERN.panelDepth});
         vec2 tile = fract(panel);
         vec2 edge = min(tile, 1.0 - tile);
         vec2 aa = max(fwidth(panel), vec2(0.001));
         vec2 frameLines = 1.0 - smoothstep(vec2(0.018) - aa * 0.5,
           vec2(0.018) + aa * 0.5, edge);
         frameLines = mix(frameLines, vec2(0.036), smoothstep(vec2(0.2), vec2(1.0), aa));
         float frame = 1.0 - (1.0 - frameLines.x) * (1.0 - frameLines.y);
         vec2 cell = fract(tile * vec2(3.0, 6.0));
         vec2 cellEdge = min(cell, 1.0 - cell);
         float cellLine = 1.0 - min(smoothstep(0.005, 0.005 + aa.x * 3.0, cellEdge.x),
           smoothstep(0.005, 0.005 + aa.y * 6.0, cellEdge.y));
         vec3 panelColor = factory_solarCell * (0.96 + 0.05 * mod(floor(panel.x) + floor(panel.y), 2.0));
         panelColor = mix(panelColor, factory_solarFrame, cellLine * 0.012);
         diffuseColor.rgb = mix(panelColor, factory_solarFrame, frame);
       } else if (factoryCorrugated) {
         vec3 siding = abs(factoryN.x) > 0.7 ? factory_side : factory_facade;
         diffuseColor.rgb = siding * (0.98 + 0.14 * cos(factoryPhase * 6.2831853) - 0.28 * factorySeam);
       } ${
         surface === "body"
           ? `else if (factoryEntrance && factoryP.y < 0.65) {
         diffuseColor.rgb = factory_entrance;
       }`
           : surface === "entrance"
             ? `else {
         diffuseColor.rgb = factory_entrance * mix(0.94, 1.04, smoothstep(0.0, 0.65, factoryP.y));
       }`
             : surface === "bands" ||
                 surface === "fascia" ||
                 surface === "portal"
               ? `else {
         diffuseColor.rgb = factory_${surface};
       }`
               : ""
       }`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
       if (factoryRoof) roughnessFactor = 0.48;
       if (factoryCorrugated) roughnessFactor = 0.62;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
       if (factoryCorrugated) {
         float fade = 1.0 - smoothstep(0.3, 1.0, fwidth(factoryRows));
         vec3 ridgeNormal = normalize(factoryN + vec3(0.0, 0.3 * sin(factoryPhase * 6.2831853) * fade, 0.0));
         normal = normalize(mat3(viewMatrix) * ridgeNormal) * faceDirection;
       }`,
      );
  };
  material.customProgramCacheKey = () => `factory-reference-v2-${surface}`;
  return material;
}

/** Match the Figma reference on clones while retaining all embedded texture maps. */
export function prepareFactoryScene(source: THREE.Object3D) {
  const scene = source.clone(true);
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const cache = new Map<THREE.Material, Map<Surface, THREE.Material>>();
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const body = belongsTo(object, "Cube");
    const door = ["Cube.023", "Cube.024", "Cube.025"].some((name) =>
      belongsTo(object, name),
    );
    const modify = (original: THREE.Material): THREE.Material => {
      if (
        !(original instanceof THREE.MeshStandardMaterial) ||
        original.map ||
        original.normalMap
      )
        return original;
      let surface: Surface | null = null;
      if (body && original.name === "Material.002") surface = "body";
      else if (door && original.name === "Material.002") surface = "door";
      else if (body && original.name === "Window Grid Glass - Adjustable Ratio")
        surface = "entrance";
      else if (body && original.name === "Material") surface = "bands";
      else if (
        belongsTo(object, "Cube.004") &&
        original.name === "Material.003"
      )
        surface = "fascia";
      else if (original.name === "Material.001") surface = "portal";
      if (!surface) return original;
      let bySurface = cache.get(original);
      if (!bySurface) cache.set(original, (bySurface = new Map()));
      let material = bySurface.get(surface);
      if (!material) {
        material = referenceMaterial(original, surface);
        bySurface.set(surface, material);
        materials.push(material);
      }
      return material;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(modify)
      : modify(object.material);
  });
  const louver = new THREE.Group();
  louver.name = "Factory entry louver";
  louver.position.set(2.997, 0.54, 3.6);
  const backingGeometry = new THREE.PlaneGeometry(0.354, 0.56);
  const slatGeometry = new THREE.BoxGeometry(0.354, 0.006, 0.008);
  const backingMaterial = new THREE.MeshStandardMaterial({
    color: "#333B40",
    roughness: 0.8,
    metalness: 0,
    envMapIntensity: 0.3,
  });
  const slatMaterial = new THREE.MeshStandardMaterial({
    color: "#80888C",
    roughness: 0.65,
    metalness: 0.2,
    envMapIntensity: 0.3,
  });
  const slats = new THREE.InstancedMesh(slatGeometry, slatMaterial, 43);
  const matrix = new THREE.Matrix4();
  for (let index = 0; index < slats.count; index++) {
    matrix.makeTranslation(
      0,
      -0.277 + (index / (slats.count - 1)) * 0.554,
      0.006,
    );
    slats.setMatrixAt(index, matrix);
  }
  slats.instanceMatrix.needsUpdate = true;
  // Release the instance buffer together with its owned geometry.
  slatGeometry.addEventListener("dispose", () => slats.dispose());
  louver.add(new THREE.Mesh(backingGeometry, backingMaterial), slats);
  scene.add(louver);
  materials.push(backingMaterial, slatMaterial);
  geometries.push(backingGeometry, slatGeometry);
  return { scene, materials, geometries };
}


// =====================================================
// DESIGN / ASSETS
// =====================================================

const MODEL_URL = "/production/fabrika.glb";

const DESIGN_W = 1920;
const DESIGN_H = 1080;

const EXTRA_GAP = 25;
const CONTENT_VERTICAL_OFFSET = 130;

const PIN_W = 72;
const PIN_H = 96;


// =====================================================
// INNOVATION — RESPONSIVE SETTINGS
// =====================================================

const HEADER_HEIGHT = 92;

const INNOVATION_DESIGN_WIDTH = 1880;
const INNOVATION_DESIGN_HEIGHT = 1090;

const INNOVATION_START_Y = 869;

const INNOVATION_HORIZONTAL_PADDING = 32;
const INNOVATION_VERTICAL_PADDING = 32;

// =====================================================
// CARD & IMAGE SETTINGS
// =====================================================



const ARROW_IMAGES = {
  black: "/production/black-arrow.png",
  white: "/production/white-arrow.png",
} as const;

// =====================================================
// CARD STYLE
// =====================================================


// =====================================================
// INNOVATION CARDS
// =====================================================

type InnovationCardData = {
  id: string;
  title: string;
  description: string;

  top: number;
  left: number;

  background: string;
  color: string;
  dark: boolean;

  shadow?: string;
};

const INNOVATION_CARDS: readonly Omit<InnovationCardData, "title" | "description">[] = [
  {
    id: "vision",
    top: 869,
    left: 176,
    background: "#F7F7F7",
    color: "#27272A",
    dark: false,
  },
  {
    id: "engineering",
    top: 960,
    left: 725,
    background: "#F7F7F7",
    color: "#27272A",
    dark: false,
    shadow: "0 18px 32px rgba(0, 0, 0, 0.13)",
  },
  {
    id: "efficiency",
    top: 1114,
    left: 1320,
    background: "#F7F7F7",
    color: "#27272A",
    dark: false,
    shadow: "0 18px 32px rgba(0, 0, 0, 0.12)",
  },
  {
    id: "materials",
    top: 1393,
    left: 1225,
    background: "#4B8FBC",
    color: "#FFFFFF",
    dark: true,
    shadow: "0 20px 36px rgba(22, 82, 130, 0.25)",
  },
  {
    id: "solutions",
    top: 1498,
    left: 676,
    background: "#005EFF",
    color: "#FFFFFF",
    dark: true,
    shadow: "0 20px 36px rgba(0, 66, 190, 0.25)",
  },
  {
    id: "performance",
    top: 1569,
    left: 127,
    background: "#F7F7F7",
    color: "#27272A",
    dark: false,
    shadow: "0 16px 32px rgba(0, 0, 0, 0.10)",
  },
];

// =====================================================
// FACTORY CONFIG
// =====================================================

const HIGHLIGHT_MIN_Y = 0.035;
const HIGHLIGHT_MAX_Y = 0.85;

const FRONT_FACE_Z = 2.35;
const FULL_VOLUME_BACK_Z = -3.55;

type SectionConfig = {
  id: string;

  minX: number;
  maxX: number;
  markerX: number;

  highlightMode: "front" | "volume";
};

const SECTIONS: readonly SectionConfig[] = [
  {
    id: "foundry",
    minX: -3.65,
    maxX: -1.97,
    markerX: -2.95,
    highlightMode: "front",
  },
  {
    id: "mold",
    minX: -2,
    maxX: -0.74,
    markerX: -1.4,
    highlightMode: "front",
  },
  {
    id: "design",
    minX: -0.74,
    maxX: 0.5,
    markerX: -0.18,
    highlightMode: "front",
  },
  {
    id: "park",
    minX: 0.5,
    maxX: 1.5,
    markerX: 1.3,
    highlightMode: "front",
  },
  {
    id: "test",
    minX: 1.48,
    maxX: 3.85,
    markerX: 2.5,
    highlightMode: "front",
  },
];

const INITIAL_SECTION = 2;

const CAMERA_POSITION: [number, number, number] = [5, 1.35, 10];

const CAMERA_TARGET: [number, number, number] = [0, 0.42, 0];

const POLAR = Math.atan2(
  Math.hypot(
    CAMERA_POSITION[0] - CAMERA_TARGET[0],
    CAMERA_POSITION[2] - CAMERA_TARGET[2],
  ),
  CAMERA_POSITION[1] - CAMERA_TARGET[1],
);

// =====================================================
// RESPONSIVE HELPERS
// =====================================================

const xPercent = (value: number) => `${(value / DESIGN_W) * 100}%`;

const yPercent = (value: number) => `${(value / DESIGN_H) * 100}%`;

const cqw = (value: number) => `${(value / DESIGN_W) * 100}cqw`;

// =====================================================
// FACTORY HELPERS
// =====================================================

function getSectionCenterX(section: SectionConfig) {
  return (section.minX + section.maxX) / 2;
}

function nearestSection(x: number): number {
  const hitIndex = SECTIONS.findIndex(
    (section) => x >= section.minX && x <= section.maxX,
  );

  if (hitIndex !== -1) return hitIndex;

  return SECTIONS.reduce((best, section, index) => {
    const bestCenter = getSectionCenterX(SECTIONS[best]);

    const currentCenter = getSectionCenterX(section);

    return Math.abs(currentCenter - x) < Math.abs(bestCenter - x)
      ? index
      : best;
  }, 0);
}

// =====================================================
// STUDIO ENVIRONMENT
// =====================================================

function StudioEnvironment() {
  const room = useMemo(() => new RoomEnvironment(), []);

  useEffect(() => {
    return () => room.dispose();
  }, [room]);

  return (
    <Environment frames={1} resolution={256} environmentIntensity={0.78}>
      <primitive object={room} dispose={null} />
    </Environment>
  );
}

// =====================================================
// FACTORY MARKER
// =====================================================

function FactoryMarker({ x, pin }: { x: number; pin: string }) {
  return (
    <Html
      position={[x, 0.805, 2.85]}
      center
      zIndexRange={[100, 0]}
      style={{
        pointerEvents: "none",
        userSelect: "none",
        overflow: "visible",
      }}
    >
      <div
        className="[position:relative] [transform:translateY(-50%)] [pointer-events:none] [filter:drop-shadow(0_5px_9px_rgba(0,75,210,0.18))]" style={{ width: cqw(PIN_W), height: cqw(PIN_H) }}
      >
        <Image
          src={pin}
          alt="Selected factory section"
          fill
          unoptimized
          draggable={false}
          sizes={`${PIN_W}px`}
          className="[object-fit:contain] [pointer-events:none] [user-select:none]" 
        />
      </div>
    </Html>
  );
}

// =====================================================
// FACTORY HIGHLIGHT
// =====================================================

function FactoryHighlight({ activeSection }: { activeSection: number }) {
  const { scene } = useGLTF(MODEL_URL);

  const overlays = useMemo(() => {
    const selected = SECTIONS[activeSection];

    const createOverlay = (clippingPlanes: THREE.Plane[]) => {
      const material = new THREE.MeshBasicMaterial({
        color: "#25F45F",
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        side: THREE.DoubleSide,
        clippingPlanes,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
        toneMapped: false,
      });

      const cloned = scene.clone(true);

      cloned.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;

        object.material = material;
        object.renderOrder = 2;
        object.raycast = () => {};
      });

      return { scene: cloned, material };
    };

    if (selected.highlightMode === "front") {
      return [
        createOverlay([
          new THREE.Plane(new THREE.Vector3(1, 0, 0), -selected.minX),
          new THREE.Plane(new THREE.Vector3(-1, 0, 0), selected.maxX),
          new THREE.Plane(new THREE.Vector3(0, 1, 0), -HIGHLIGHT_MIN_Y),
          new THREE.Plane(new THREE.Vector3(0, -1, 0), HIGHLIGHT_MAX_Y),
          new THREE.Plane(new THREE.Vector3(0, 0, 1), -FRONT_FACE_Z),
        ]),
      ];
    }

    return [
      createOverlay([
        new THREE.Plane(new THREE.Vector3(1, 0, 0), -selected.minX),
        new THREE.Plane(new THREE.Vector3(-1, 0, 0), selected.maxX),
        new THREE.Plane(new THREE.Vector3(0, 1, 0), -HIGHLIGHT_MIN_Y),
        new THREE.Plane(new THREE.Vector3(0, -1, 0), HIGHLIGHT_MAX_Y),
        new THREE.Plane(new THREE.Vector3(0, 0, 1), -FULL_VOLUME_BACK_Z),
        new THREE.Plane(new THREE.Vector3(0, 0, -1), FRONT_FACE_Z),
      ]),
    ];
  }, [scene, activeSection]);

  useEffect(() => {
    return () => {
      overlays.forEach(({ material }) => {
        material.dispose();
      });
    };
  }, [overlays]);

  return (
    <group>
      {overlays.map((overlay, index) => (
        <primitive
          key={`${activeSection}-${index}`}
          object={overlay.scene}
          dispose={null}
        />
      ))}
    </group>
  );
}

// =====================================================
// FACTORY MODEL
// =====================================================

type FactoryProps = {
  pin: string;
  activeSection: number;
  hoveredSection: number | null;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
};

function FactoryModel({
  pin,
  activeSection,
  hoveredSection,
  onSelect,
  onHover,
}: FactoryProps) {
  const { scene } = useGLTF(MODEL_URL);

  const factory = useMemo(() => prepareFactoryScene(scene), [scene]);

  useEffect(
    () => () => {
      factory.materials.forEach((material) => material.dispose());

      factory.geometries.forEach((geometry) => geometry.dispose());
    },
    [factory],
  );

  return (
    <group>
      <primitive
        object={factory.scene}
        dispose={null}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          onSelect(nearestSection(event.point.x));
        }}
        onPointerMove={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();

          const section = nearestSection(event.point.x);

          if (hoveredSection !== section) {
            onHover(section);
          }
        }}
        onPointerOut={() => onHover(null)}
      />

      <FactoryHighlight activeSection={activeSection} />

      <FactoryMarker pin={pin} x={SECTIONS[activeSection].markerX} />
    </group>
  );
}

// =====================================================
// FACTORY VIEWER
// =====================================================

function FactoryViewer(props: FactoryProps) {
  return (
    <div
      className="absolute z-20 [top:60%] [left:56.303%] [width:82%] [height:40%] [transform:translateX(-50%)] [touch-action:pan-y] [pointer-events:auto] max-xl:left-1/2! max-xl:w-full!"
      
    >
      <Canvas
        camera={{
          position: CAMERA_POSITION,
          fov: 18.5,
          near: 0.1,
          far: 100,
        }}
        dpr={[1, 1.75]}
        frameloop="demand"
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl, invalidate }) => {
          gl.localClippingEnabled = true;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1;
          gl.setClearColor(0x000000, 0);
          invalidate();
        }}
        style={{
          width: "100%",
          height: "100%",
          background: "transparent",
          cursor: props.hoveredSection === null ? "grab" : "pointer",
        }}
        onPointerMissed={() => props.onHover(null)}
      >
        <StudioEnvironment />

        <ambientLight intensity={0.24} color="#FFFFFF" />

        <hemisphereLight args={["#FFFFFF", "#FFFFFF", 0.35]} />

        <directionalLight
          position={[5, 8, 7]}
          intensity={1.05}
          color="#FFFFFF"
        />

        <directionalLight
          position={[-5, 4, -3]}
          intensity={0.18}
          color="#FFFFFF"
        />

        <Suspense fallback={null}>
          <FactoryModel {...props} />
        </Suspense>

        <OrbitControls
          makeDefault
          target={CAMERA_TARGET}
          enableRotate
          minPolarAngle={POLAR}
          maxPolarAngle={POLAR}
          minAzimuthAngle={-Infinity}
          maxAzimuthAngle={Infinity}
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.065}
          rotateSpeed={0.6}
        />
      </Canvas>
    </div>
  );
}

// =====================================================
// FIRST COMPONENT — FACTORY HERO
// =====================================================

function ProductionHero({ content, ...props }: FactoryProps & { content: ProductionContent["hero"] }) {
  return (
    <section
      className="pointer-events-none relative mx-auto [width:100%] [container-type:inline-size] [isolation:isolate] max-xl:aspect-auto! max-xl:px-3 max-xl:pt-10 md:max-xl:px-8 md:max-xl:pt-16"
      style={{ maxWidth: DESIGN_W, aspectRatio: `${DESIGN_W} / ${DESIGN_H}` }}
    >
      {/* HEADING */}

      <h1
        className="pointer-events-none absolute inset-x-0 z-30 m-0 text-center [font-family:var(--font-sf-pro),_sans-serif] [font-weight:410] [font-stretch:expanded] [line-height:1] [letter-spacing:-0.04em] [white-space:nowrap] [overflow:visible] max-xl:relative max-xl:inset-auto! max-xl:mx-auto max-xl:mb-8 max-xl:h-auto! max-xl:w-full! max-xl:whitespace-normal max-xl:text-[clamp(29px,6vw,52px)]! md:max-xl:mb-10"
        style={{ top: yPercent((200 * DESIGN_H) / 1024 - CONTENT_VERTICAL_OFFSET), height: yPercent((50 * DESIGN_H) / 1024), fontSize: cqw(67) }}
      >
        <span
          className="inline-block bg-gradient-to-b from-[#005EFF] to-[#001EA2] bg-clip-text text-transparent [line-height:1.1] [padding-bottom:0.12em]"
          
        >
          {content.title}
        </span>
      </h1>

      {/* PRODUCTION IMAGE */}

      <section
        className="pointer-events-none absolute z-0 [isolation:isolate] max-xl:relative max-xl:inset-auto! max-xl:aspect-[5/4] max-xl:h-auto! max-xl:w-full! max-xl:rounded-[26px]! md:max-xl:aspect-[16/10] md:max-xl:rounded-[32px]!"
        aria-label="Production visual"
        style={{ top: yPercent(
            (282 * DESIGN_H) / 1024 + EXTRA_GAP - CONTENT_VERTICAL_OFFSET,
          ), left: xPercent((203 * DESIGN_W) / 1440), width: xPercent(1371), height: yPercent(585), borderRadius: cqw((30 * DESIGN_W) / 1440) }}
      >
        <div
          className="absolute inset-0 z-0 overflow-hidden [border-radius:inherit] [background-color:#E8EEF7] [mask-image:linear-gradient(to_bottom,_black_0%,_black_77%,_transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,_black_0%,_black_77%,_transparent_100%)]"
          
        >
          {SECTIONS.map((section, index) => (
            <div
              key={section.id}
              className="absolute inset-0 [transition:opacity_800ms_cubic-bezier(0.22,_1,_0.36,_1)] [pointer-events:none]"
              style={{ opacity: index === props.activeSection ? 1 : 0 }}
            >
              <Image
                src={content.images[section.id as keyof typeof content.images]}
                alt={content.cards[index].title}
                fill
                priority={index === INITIAL_SECTION}
                unoptimized
                draggable={false}
                sizes="(max-width: 1279px) 94vw, (max-width: 1920px) 71.4vw, 1371px"
                className="[object-fit:cover] [object-position:center_0%] [user-select:none] [pointer-events:none]" 
              />
            </div>
          ))}
        </div>

        {/* BOTTOM ATMOSPHERE */}

        <div
          className="pointer-events-none absolute inset-0 z-10 [border-radius:inherit] [background:linear-gradient(to_bottom,_transparent_54%,_rgba(222,238,255,0.02)_70%,_rgba(220,237,255,0.18)_100%)] [mask-image:linear-gradient(to_bottom,_black_0%,_black_77%,_transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,_black_0%,_black_77%,_transparent_100%)]"
          
        />
      </section>

      {/* INTERACTIVE FACTORY */}

      <div
        className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 [width:71.64%] max-xl:top-auto! max-xl:-bottom-4 max-xl:h-[69%]! max-xl:w-[88%]! md:max-xl:-bottom-7"
        style={{ top: yPercent(
            DESIGN_W * 0.1617 + EXTRA_GAP - CONTENT_VERTICAL_OFFSET,
          ), height: yPercent(DESIGN_W * 0.411) }}
      >
        <FactoryViewer {...props} />
      </div>
    </section>
  );
}

// =====================================================
// INNOVATION PART IMAGE
// =====================================================

function InnovationPartImage({ src }: { src: string }) {
  return (
    <div className="pointer-events-none absolute isolate left-[34px] top-[156px] z-[100] h-[569px] w-[690px]">
      <Image src={src} alt="Industrial engineering component" fill unoptimized draggable={false} sizes="690px" className="pointer-events-none select-none object-contain object-center [filter:drop-shadow(0_28px_23.4px_#00000026)]" />
    </div>
  );
}

function InnovationCardArrow({ dark }: { dark: boolean }) {
  return <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 block size-7 select-none"><Image src={dark ? ARROW_IMAGES.white : ARROW_IMAGES.black} alt="" fill unoptimized draggable={false} sizes="28px" className="pointer-events-none select-none object-contain object-center" /></span>;
}

function InnovationCardContent({ card }: { card: InnovationCardData }) {
  return <div className="flex h-full w-full items-start gap-3">
    <div className="relative h-full w-[47%] min-w-0 shrink-0 pb-9">
      <h3 className={`m-0 min-h-14 w-full max-w-full font-[540] leading-[1.12] [font-family:var(--font-sf-pro),sans-serif] [font-stretch:expanded] [overflow-wrap:anywhere] ${card.id === "performance" ? "text-[20px] tracking-[-0.02em]" : "text-[25px] tracking-normal"}`}>{card.title}</h3>
      <InnovationCardArrow dark={card.dark} />
    </div>
    <p className="m-0 h-full min-w-0 flex-1 overflow-y-auto overflow-x-hidden text-[15px] font-[410] leading-[1.12] tracking-[-0.04em] [font-family:var(--font-sf-pro),sans-serif] [font-stretch:expanded] [overflow-wrap:anywhere]">{card.description}</p>
  </div>;
}

const innovationCardSurface = "box-border isolate h-[227px] w-[468px] rounded-[30px] border-2 px-[31px] py-[37px]";
function innovationSurface(card: InnovationCardData) {
  return card.dark ? "border-white/55 bg-[linear-gradient(145deg,#ffffff2b,transparent_55%,#04205030)] text-white" : "border-[#b1c7db] bg-[linear-gradient(145deg,#ffffff_0%,#f2f7fc_58%,#e2edf7_100%)] text-[#27272a]";
}

const INNOVATION_SCROLL_SCREENS = 2.85;
const CARD_SCALE = 1.12;
const CARD_WIDTH = 468;
const CARD_HEIGHT = 227;
const CARD_RADIUS = 30;

const DECK_HEADROOM = 120;
const DECK_HOVER_LIFT = 34;
const DECK_FRONT_HOVER_LIFT = 16;
const REVEAL_START = 0.035;
const REVEAL_GAP = 0.17;
const REVEAL_DURATION = 0.155;

const DECK_ANCHOR = {
  x: INNOVATION_CARDS[0].left,
  y: INNOVATION_CARDS[0].top - INNOVATION_START_Y,
};

const DECK_POSES = [
  { x: 0, y: 0, rotate: 0, contentOpacity: 1 },
  { x: -3, y: -1, rotate: -5, contentOpacity: 0 },
  { x: -6, y: -2, rotate: -10, contentOpacity: 0 },
  { x: -9, y: -3, rotate: -14, contentOpacity: 0 },
  { x: -12, y: -5, rotate: -19, contentOpacity: 0 },
  { x: -15, y: -6, rotate: -23, contentOpacity: 0 },
] as const;

type CardPose = {
  x: number;
  y: number;
  rotate: number;
  contentOpacity: number;
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothStep(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

function cubicBezier(
  from: number,
  control1: number,
  control2: number,
  to: number,
  t: number,
): number {
  const u = 1 - t;
  return (
    u * u * u * from +
    3 * u * u * t * control1 +
    3 * u * t * t * control2 +
    t * t * t * to
  );
}

function getExitStart(order: number): number {
  return REVEAL_START + order * REVEAL_GAP;
}

function getDeckPose(order: number, progress: number): CardPose {
  let depth = order;

  for (let i = 0; i < order; i++) {
    const reveal = smoothStep(
      (progress - getExitStart(i) - REVEAL_DURATION * 0.12) /
        (REVEAL_DURATION * 0.68),
    );
    depth -= reveal;
  }

  depth = Math.max(0, Math.min(DECK_POSES.length - 1, depth));
  const lower = Math.floor(depth);
  const upper = Math.min(lower + 1, DECK_POSES.length - 1);
  const mix = depth - lower;
  const a = DECK_POSES[lower];
  const b = DECK_POSES[upper];

  return {
    x: DECK_ANCHOR.x + lerp(a.x, b.x, mix),
    y: DECK_ANCHOR.y + lerp(a.y, b.y, mix),
    rotate: lerp(a.rotate, b.rotate, mix),
    contentOpacity: lerp(a.contentOpacity, b.contentOpacity, mix),
  };
}

function getCardPose(index: number, scrollProgress: number): CardPose {
  const progress = clamp01(scrollProgress);
  const order = INNOVATION_CARDS.length - 1 - index;
  const card = INNOVATION_CARDS[index];
  const targetX = card.left;
  const targetY = card.top - INNOVATION_START_Y;
  const start = getExitStart(order);

  if (index === 0 || progress <= start) {
    return getDeckPose(order, progress);
  }

  const phase = clamp01((progress - start) / REVEAL_DURATION);

  if (phase >= 1) {
    return { x: targetX, y: targetY, rotate: 0, contentOpacity: 1 };
  }

  const t = smoothStep(phase);
  const dx = targetX - DECK_ANCHOR.x;
  const dy = targetY - DECK_ANCHOR.y;

  const control1X = DECK_ANCHOR.x + (dx === 0 ? 54 : 14);
  const control1Y = DECK_ANCHOR.y + Math.min(180, dy * 0.72);
  const control2X = dx === 0 ? targetX + 80 : targetX - dx * 0.22;
  const control2Y = DECK_ANCHOR.y + dy * 0.86;

  const rotation = 9 * Math.sin(Math.PI * smoothStep(clamp01(phase / 0.9)));

  return {
    x: cubicBezier(DECK_ANCHOR.x, control1X, control2X, targetX, t),
    y: cubicBezier(DECK_ANCHOR.y, control1Y, control2Y, targetY, t),
    rotate: rotation,
    contentOpacity: 1,
  };
}

function InnovationCard({
  card, index, progress, reducedMotion, isHovered,
}: {
  card: InnovationCardData;
  index: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
  isHovered: boolean;
}) {
  const pose = useTransform(progress, value => getCardPose(index, value));
  const hoverLift = useSpring(0, { stiffness: 290, damping: 28, mass: 0.65, restDelta: 0.05 });
  const front = index === INNOVATION_CARDS.length - 1;
  useEffect(() => {
    hoverLift.set(isHovered ? (front ? DECK_FRONT_HOVER_LIFT : DECK_HOVER_LIFT) : 0);
  }, [front, hoverLift, isHovered]);

  const offsetX = CARD_WIDTH * (CARD_SCALE - 1) / 2;
  const offsetY = CARD_HEIGHT * (CARD_SCALE - 1) / 2;
  const x = useTransform(pose, value => value.x + offsetX);
  const y = useTransform(() => {
    const gate = 1 - smoothStep((progress.get() - REVEAL_START) / 0.02);
    return pose.get().y + offsetY - hoverLift.get() * gate;
  });
  const rotate = useTransform(pose, value => value.rotate);
  const opacity = useTransform(pose, value => value.contentOpacity);

  return (
    <motion.article
      data-innovation-card={card.id}
      tabIndex={0}
      className={`pointer-events-auto absolute left-0 top-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005eff] ${innovationCardSurface} ${innovationSurface(card)}`}
      style={{
        x: reducedMotion ? card.left + offsetX : x,
        y: reducedMotion ? card.top - INNOVATION_START_Y + offsetY : y,
        rotate: reducedMotion ? 0 : rotate,
        scale: CARD_SCALE,
        zIndex: 30 + index,
        backgroundColor: card.background,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.7), ${card.shadow ?? "0 16px 30px rgba(13,57,92,.20)"}`,
      }}
    >
      <motion.div className="h-full" style={{ opacity: reducedMotion ? 1 : opacity }}>
        <InnovationCardContent card={card} />
      </motion.div>
    </motion.article>
  );
}

function InnovationCards({ progress, reducedMotion, content }: { progress: MotionValue<number>; reducedMotion: boolean; content: ProductionContent["innovation"] }) {
  const [deckClosed, setDeckClosed] = useState(() => progress.get() <= REVEAL_START);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  useEffect(() => {
    const updateDeck = (value: number) => {
      const closed = value <= REVEAL_START;
      setDeckClosed(closed);
      if (!closed) setHoveredIndex(null);
    };
    updateDeck(progress.get());
    return progress.on("change", updateDeck);
  }, [progress]);

  return (
    <section aria-label="Innovation and engineering capabilities" className="pointer-events-none absolute inset-0 z-20 isolate overflow-visible">
      {INNOVATION_CARDS.map((card, index) => (
        <InnovationCard key={card.id} card={{ ...card, ...content.cards[index] }} index={index}
          progress={progress} reducedMotion={reducedMotion} isHovered={deckClosed && hoveredIndex === index} />
      ))}
      {deckClosed && !reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[200]" onPointerLeave={() => setHoveredIndex(null)}>
          {INNOVATION_CARDS.map((card, index) => {
            const { x, y, rotate } = getDeckPose(INNOVATION_CARDS.length - 1 - index, 0);
            return (
              <div key={card.id} className="pointer-events-auto absolute"
                style={{
                  left: x, top: y, width: CARD_WIDTH * CARD_SCALE, height: CARD_HEIGHT * CARD_SCALE,
                  borderRadius: CARD_RADIUS * CARD_SCALE, transform: `rotate(${rotate}deg)`, zIndex: index + 1,
                }}
                onPointerEnter={event => {
                  if (event.pointerType === "mouse" || event.pointerType === "pen") setHoveredIndex(index);
                }}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

function MobileInnovation({ content }: { content: ProductionContent["innovation"] }) {
  return (
    <section aria-label="Innovation and design capabilities" className="mx-auto w-full px-3 pb-5 pt-10 md:px-8 md:pt-14 xl:hidden">
      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        {INNOVATION_CARDS.map((layout, index) => ({...layout, ...content.cards[index]})).map(card => (
          <article key={card.id} className={`grid min-h-48 grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-start gap-3 rounded-[26px] border-2 px-4 py-6 shadow-[0_12px_25px_#0d395c20] sm:gap-5 sm:px-6 md:min-h-56 ${innovationSurface(card)}`} style={{ backgroundColor: card.background }}>
            <div className="relative flex h-full min-w-0 flex-col pb-10">
              <h3 className="m-0 text-[clamp(17px,5vw,27px)]! font-[540] leading-[1.1]! tracking-[-0.035em] [overflow-wrap:anywhere] md:text-[clamp(20px,2.7vw,28px)]!">{card.title}</h3>
              <InnovationCardArrow dark={card.dark} />
            </div>
            <p className="m-0 min-w-0 text-[clamp(12px,3.3vw,16px)]! leading-[1.23]! [overflow-wrap:anywhere] md:text-[clamp(13px,1.65vw,16px)]!">{card.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

// =====================================================
// STICKY INNOVATION SECTION
// =====================================================

function InnovationSection({ content }: { content: ProductionContent["innovation"] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const progress = useMotionValue(0);
  const smoothProgress = useSpring(progress, { stiffness: 170, damping: 31, mass: 0.36, restDelta: 0.0005 });
  const animationProgress = useTransform(() => {
    const raw = progress.get();
    return raw <= 0 || raw >= 1 ? raw : clamp01(smoothProgress.get());
  });
  const reducedMotion = useReducedMotion() ?? false;
  const [scale, setScale] = useState(0.75);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    if (!section || !viewport || reducedMotion) return;

    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      // The same scroll position has the same pose in either direction.
      if (!viewport.offsetHeight) return;
      const travel = Math.max(1, rect.height - viewport.offsetHeight);
      const travelled = HEADER_HEIGHT - rect.top;
      progress.set(Math.max(0, Math.min(1, travelled / travel)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [progress, reducedMotion]);

  // ===================================================
  // RESPONSIVE SCALE
  // ===================================================

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport) return;

    const updateScale = () => {
      const bounds = viewport.getBoundingClientRect();

      const availableWidth = Math.max(
        1,
        bounds.width - INNOVATION_HORIZONTAL_PADDING,
      );

      const availableHeight = Math.max(
        1,
        bounds.height - INNOVATION_VERTICAL_PADDING,
      );

      const widthScale = availableWidth / INNOVATION_DESIGN_WIDTH;

      const heightScale = availableHeight / INNOVATION_DESIGN_HEIGHT;

      const nextScale = Math.max(0.1, Math.min(widthScale, heightScale, 1));

      setScale((previous) =>
        Math.abs(previous - nextScale) < 0.001 ? previous : nextScale,
      );
    };

    updateScale();

    const observer = new ResizeObserver(updateScale);

    observer.observe(viewport);

    return () => {
      observer.disconnect();
    };
  }, []);

  const scaledWidth = INNOVATION_DESIGN_WIDTH * scale;

  const scaledHeight = INNOVATION_DESIGN_HEIGHT * scale;

  return (
    <section
      ref={sectionRef}
      aria-label="Innovation and design capabilities"
      className="relative hidden w-full scroll-mt-[92px] xl:block"
      style={{
        height: reducedMotion
          ? `calc(100svh - ${HEADER_HEIGHT}px)`
          : `calc((100svh - ${HEADER_HEIGHT}px) * ${INNOVATION_SCROLL_SCREENS})`,
      }}
    >
      <div
        ref={viewportRef}
        className="sticky w-full overflow-hidden [isolation:isolate]"
        style={{ top: HEADER_HEIGHT, height: `calc(100svh - ${HEADER_HEIGHT}px)` }}
      >
        {/* DESIGN CANVAS */}

        <div
          className="absolute [transform-origin:top_left] [isolation:isolate]"
          style={{ left: `calc(
              50% - ${scaledWidth / 2}px
            )`, top: `calc(50% - ${scaledHeight / 2}px + ${DECK_HEADROOM * scale}px)`, width: INNOVATION_DESIGN_WIDTH, height: INNOVATION_DESIGN_HEIGHT, transform: `scale(${scale})` }}
        >
          {/* Pump image above the dealt cards. */}

          <InnovationPartImage src={content.images.part} />

          <InnovationCards content={content} progress={animationProgress} reducedMotion={reducedMotion} />
        </div>
      </div>
    </section>
  );
}

function ProductionEngineering({ gallery, stages }: { gallery: ProductionContent["engineering_gallery"]; stages: ProductionContent["engineering_stages"] }) {
  const steps = stages.cards.map(card => ({ ...card, image: null }));
  const first = steps[2];
  const carousel = first ? [...steps.slice(3), ...steps.slice(0, 3)] : steps;
  return (
    <section aria-labelledby="production-engineering-title" className={"production-engineering im-pump-page py-16 md:py-24 xl:py-32 [--standard-unit:clamp(1px,0.069444vw,1.33333px)] [&_[data-production-carousel]_.lifecycle-step_.lifecycle-step-title]:[font-size:clamp(15px,_1.041667vw,_20px)]! [&_[data-production-carousel]_.lifecycle-step_.lifecycle-step-title]:[line-height:1.12]! [&_[data-production-carousel]_.lifecycle-step_.lifecycle-step-description]:[width:clamp(120px,_8.333333vw,_160px)]! [&_[data-production-carousel]_.lifecycle-step_.lifecycle-step-description]:[font-size:clamp(15px,_1.041667vw,_20px)]! [&_[data-production-carousel]_.lifecycle-step_.lifecycle-step-description]:[line-height:1.12]! [&_[data-production-carousel]_.lifecycle-step.lifecycle-step--active_.lifecycle-step-title]:[font-size:clamp(25px,_1.736111vw,_33.333px)]! [&_[data-production-carousel]_.lifecycle-step.lifecycle-step--active_.lifecycle-step-description]:[width:clamp(160px,_11.111111vw,_213.333px)]! [&_[data-production-carousel]_.lifecycle-step.lifecycle-step--active_.lifecycle-step-description]:[font-size:clamp(20px,_1.388889vw,_26.667px)]! [&_[data-production-carousel]_.lifecycle-step.lifecycle-step--active_.lifecycle-step-description]:[line-height:1.08]! [&_[data-production-carousel]_.lifecycle-viewport]:[min-height:var(--production-card-height,_0px)]! [&_[data-production-carousel]_.lifecycle-viewport]:[padding-block:24px] [&_[data-production-carousel]_.lifecycle-step.lifecycle-step--active_.lifecycle-step-content]:[box-shadow:none]! [&_[data-production-carousel]_.lifecycle-step-content]:[min-height:120px] [&_[data-production-carousel]_.lifecycle-step.lifecycle-step--active_.lifecycle-step-content]:[min-height:clamp(200px,_17.3vw,_249px)]! [&_[data-production-carousel]_.lifecycle-navigation-slot]:[height:64px]! [&_[data-production-carousel]_.lifecycle-step-description]:[margin-top:16px]!"}>
      <div className="mx-auto w-[calc(100%-40px)] max-w-[1440px] md:w-5/6">
        <h2 id="production-engineering-title" className="mx-auto max-w-[1000px] text-center text-[clamp(30px,3.5vw,64px)] leading-none tracking-[-0.05em] text-[#005eff]">
          {gallery.title}<br className="hidden md:block" /> {gallery.subtitle}
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-3 pb-4 md:mt-16 md:grid-cols-2 md:gap-4 xl:mt-28 xl:grid-cols-4" aria-label="Engineering gallery">
          {Object.entries(gallery.images).map(([id, src]) => (
            <div key={id} className="relative aspect-[5/4] min-w-0 overflow-hidden rounded-[26px] md:rounded-[28px] xl:aspect-[0.98]">
              <Image src={src} alt={gallery.title} fill sizes="(min-width: 1280px) 22vw, (min-width: 768px) 42vw, 94vw" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="mx-auto mt-12 w-full md:mt-20 md:w-[95%] xl:mt-32 xl:w-[86%] [&_.lifecycle-carousel]:m-0! [&_.lifecycle-image-slot]:hidden! [&_.lifecycle-step-content]:mt-0! [&_.lifecycle-pagination]:hidden!">
          <EngineeringLifecycleCarousel steps={carousel} production />
        </div>
      </div>
    </section>
  );
}

function OtherProductionSections({ content, onSelect }: { content: ProductionContent["other_sections"]; onSelect: (index: number) => void }) {
  const compact = useHomeCompact();
  const [chosen, setActive] = useState<number | null>(null);
  const active = chosen ?? (compact ? 0 : Math.min(3, content.cards.length - 1));
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<{ x: number; y: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const railRef = useRef<HTMLDivElement>(null);
  const pendingAlignment = useRef<number | null>(null);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const cards = Array.from(rail.querySelectorAll<HTMLElement>("[data-department-card]"));
    const first = cards[0];
    const last = cards.at(-1);
    if (!first || !last) return;

    const alignRailEnd = () => {
      const tail = parseFloat(rail.style.getPropertyValue("--department-tail")) || 0;
      const padding = parseFloat(getComputedStyle(rail).paddingRight) - tail;
      const end = last.offsetLeft - first.offsetLeft + last.offsetWidth + padding - rail.clientWidth;
      const nextStart = cards.find(card => card.offsetLeft - first.offsetLeft >= end - 1);
      const snapEnd = compact ? last : nextStart;
      const extra = snapEnd && (compact || end > 0)
        ? Math.max(0, Math.ceil(snapEnd.offsetLeft - first.offsetLeft - end))
        : 0;
      const value = `${extra}px`;
      if (rail.style.getPropertyValue("--department-tail") !== value) rail.style.setProperty("--department-tail", value);
    };
    const observer = new ResizeObserver(alignRailEnd);
    observer.observe(rail);
    cards.forEach(card => observer.observe(card));
    alignRailEnd();
    return () => observer.disconnect();
  }, [compact, content.cards.length]);

  const alignCard = (index: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const cards = rail.querySelectorAll<HTMLElement>("[data-department-card]");
    const card = cards[index];
    if (!card) return;
    rail.scrollTo({
      left: card.offsetLeft - cards[0].offsetLeft,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  useLayoutEffect(() => {
    if (pendingAlignment.current !== active) return;
    pendingAlignment.current = null;
    alignCard(active);
  }, [active]);

  const endDrag = () => {
    const wasDragging = gesture.current?.moved;
    const rail = railRef.current;
    gesture.current = null;
    setDragging(false);
    if (!wasDragging || !rail) return;

    const cards = Array.from(rail.querySelectorAll<HTMLElement>("[data-department-card]"));
    const origin = cards[0]?.offsetLeft ?? 0;
    const limit = rail.scrollWidth - rail.clientWidth;
    const current = rail.scrollLeft;
    const target = cards.reduce((nearest, card) => {
      const start = card.offsetLeft - origin;
      return start <= limit + 1 && Math.abs(start - current) < Math.abs(nearest - current) ? start : nearest;
    }, 0);
    rail.scrollTo({ left: target, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const sections = content.cards;
  if (!sections.length) return null;
  return (
    <section aria-labelledby="production-other-title" className="relative overflow-hidden py-16 md:py-24 xl:py-32">
      <h2 id="production-other-title" className="text-center text-[clamp(32px,3.5vw,64px)] leading-none tracking-[-0.05em] text-[#0d5792]">{content.title}</h2>
      <div className="relative mt-8 md:mt-14">
      <div
        ref={railRef}
        data-production-departments
        data-dragging={dragging}
        className="relative ml-5 flex w-[calc(100%-20px)] cursor-grab snap-x snap-mandatory items-start gap-3 overflow-x-auto overscroll-x-contain pt-3 pr-[calc(1.25rem+var(--department-tail,0px))] pb-10 select-none md:ml-[8.333333%] md:w-[91.666667%] md:gap-4 md:pt-6 md:pr-[var(--department-tail,0px)] md:pb-20 data-[dragging=true]:cursor-grabbing data-[dragging=true]:snap-none [&_*]:select-none [&_img]:[-webkit-user-drag:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Production departments"
        onDragStartCapture={(event) => event.preventDefault()}
        onPointerDownCapture={(event) => {
          if (event.pointerType === "touch" || event.button !== 0 || !event.isPrimary) return;
          suppressClick.current = false;
          gesture.current = { x: event.clientX, y: event.clientY, left: event.currentTarget.scrollLeft, moved: false };
          setDragging(true);
        }}
        onPointerMoveCapture={(event) => {
          const start = gesture.current;
          if (!start) return;
          const dx = event.clientX - start.x;
          if (!start.moved && Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
            start.moved = true;
            suppressClick.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          if (start.moved) {
            event.preventDefault();
            event.currentTarget.scrollLeft = start.left - dx;
          }
        }}
        onPointerUpCapture={(event) => {
          endDrag();
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onPointerLeave={() => { if (gesture.current && !gesture.current.moved) endDrag(); }}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          event.preventDefault();
          event.stopPropagation();
          suppressClick.current = false;
        }}
      >
        {sections.map((section, index) => (
          <motion.article key={section.id} data-department-card
            onMouseEnter={() => { if (!compact && !gesture.current) setActive(index); }}
            layout={!compact} animate={{ y: active === index ? 24 : 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={`relative shrink-0 overflow-hidden rounded-[28px] snap-start snap-always text-left shadow-[0_18px_44px_#005eff14,0_2px_16px_#005eff06] outline-offset-4 focus-visible:outline-[#005eff] ${active === index ? "w-[78vw] bg-[#125b91] text-white md:w-[clamp(250px,21vw,420px)]" : "w-[125px] bg-[#f7f7f7] text-[#27272a] md:w-[clamp(125px,10vw,200px)]"}`}>
            <button
              type="button"
              aria-label={section.title}
              aria-expanded={active === index}
              onFocus={() => { if (!compact && !gesture.current) setActive(index); }}
              onClick={() => {
                if (compact) {
                  if (active === index) alignCard(index);
                  else pendingAlignment.current = index;
                } else {
                  onSelect(SECTIONS.findIndex(zone => zone.id === section.target));
                }
                setActive(index);
              }}
              className="absolute inset-0 z-10 cursor-inherit rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#005eff]"
            />
            <div className={`relative w-full ${active === index ? "h-[clamp(250px,77vw,400px)] md:h-[clamp(350px,27vw,520px)]" : "h-[310px] md:h-[clamp(310px,24vw,460px)]"}`}>
              <Image src={content.images[section.id as keyof typeof content.images]} alt={section.title} fill sizes="300px" draggable={false} className={`pointer-events-none object-cover transition-[filter] duration-500 ${active === index ? "" : "grayscale"}`} />
            </div>
            <div className="flex min-h-28 flex-col justify-end gap-4 p-5 md:p-6">
              {active === index && (
                <button
                  type="button"
                  aria-label={`Explore ${section.title}`}
                  onClick={() => onSelect(SECTIONS.findIndex(zone => zone.id === section.target))}
                  className="relative z-20 grid size-8 cursor-pointer place-items-center rounded-full bg-[#005eff] shadow-[0_0_18px_#83bfff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <FiArrowUpRight aria-hidden="true" />
                </button>
              )}
              <span className={`leading-none tracking-[-0.03em] ${active === index ? "text-2xl md:text-3xl" : "text-base md:text-xl"}`}>{section.title}</span>
            </div>
          </motion.article>
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-[24%] md:block">
        {[2, 6, 12, 22].map((blur, index) => <span key={blur} className="absolute inset-y-0 right-0 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000),linear-gradient(to_bottom,transparent,#000_60px,#000_calc(100%_-_56px),transparent)]" style={{ width: `${100 - index * 22}%`, backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)` }} />)}
      </div>
      </div>
    </section>
  );
}

// =====================================================
// PRODUCTION PAGE
// =====================================================

const PRODUCTION_RELATED_COPY = {
  "en": {
    "title": "Related Other Products",
    "description": "Discover the most efficient pumping solution in seconds. Simply enter your technical parameters such as flow rate, pressure, and fluid type, and let our advanced configurator select the ideal Sempa pump for your specific industry needs."
  },
  "tr": {
    "title": "İlgili Diğer Ürünler",
    "description": "Debi, basınç ve akışkan türü gibi teknik bilgileri girerek ihtiyacınıza uygun Sempa pompasını bulun."
  },
  "es": {
    "title": "Otros productos relacionados",
    "description": "Introduce el caudal, la presión y el tipo de fluido para encontrar la bomba Sempa que mejor se adapte a tu aplicación."
  },
  "ru": {
    "title": "Другие связанные продукты",
    "description": "Укажите расход, давление и тип жидкости, чтобы подобрать насос Sempa для вашей задачи."
  }
};

export default function ProductionPage({ content, locale }: { content: ProductionContent; locale: Locale }) {
  const [activeSection, setActiveSection] = useState(INITIAL_SECTION);

  const [hoveredSection, setHoveredSection] = useState<number | null>(null);

  return (
    <main data-content-page="production"
      className="relative w-full max-w-full [overflow-x:clip] [background:radial-gradient(ellipse_95%_22%_at_92%_17%,_#c0dfff_0%,_transparent_76%),_radial-gradient(ellipse_95%_24%_at_8%_49%,_#bddfff_0%,_transparent_78%),_linear-gradient(180deg,_#ffffff_0%,_#e9f5ff_20%,_#d2e8ff_43%,_#eaf5ff_64%,_#ffffff_83%,_#ffffff_100%)] max-xl:[background:linear-gradient(110deg,_#e6f3ff_0%,_#d1e8ff_54%,_#f9fcff_100%)]"
      
    >
      <div id="production-factory" className="scroll-mt-24" />
      {/* FIRST COMPONENT — FACTORY */}

      <ProductionHero
        content={content.hero}
        pin={content.hero.images.pin}
        activeSection={activeSection}
        hoveredSection={hoveredSection}
        onSelect={setActiveSection}
        onHover={setHoveredSection}
      />

      {/* COMPONENT SPACING */}

      <div
        aria-hidden="true"
        className="[height:min(1.25vw,_24px)]" 
      />

      {/* SECOND COMPONENT — STICKY CARDS */}

      <InnovationSection content={content.innovation} />
      <MobileInnovation content={content.innovation} />
      <ProductionEngineering gallery={content.engineering_gallery} stages={content.engineering_stages} />
      <HomeVideo productionCopy={content.episode_video} showNewsletter={false} sectionId="production-video" blendBackground productionLayout />
      <OtherProductionSections content={content.other_sections} onSelect={(index) => {
        setActiveSection(index);
        document.getElementById("production-factory")?.scrollIntoView({ behavior: "smooth" });
      }} />
      <div data-production-related-area className="relative isolate">
        <div
          aria-hidden="true"
          data-production-related-gradient
          className="pointer-events-none absolute inset-x-0 -top-32 bottom-0 -z-10 [background:linear-gradient(135deg,_#ffffff00_0%,_#eaf4ff40_24%,_#dcecff99_58%,_#d6e9ffb3_76%,_#ffffff_100%)] [mask-image:linear-gradient(to_bottom,_transparent_0%,_#000_25%,_#000_68%,_transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,_transparent_0%,_#000_25%,_#000_68%,_transparent_100%)]"
          
        />
        <RelatedProducts {...PRODUCTION_RELATED_COPY[locale]} />
      </div>
      <div className="pb-20 md:pb-28">
        <NewsletterSubscription className="max-md:[&_button[type=submit]]:w-fit max-md:[&_button[type=submit]]:justify-self-center max-md:[&_button[type=submit]]:px-7" />
      </div>
    </main>
  );
}

useGLTF.preload(MODEL_URL);
