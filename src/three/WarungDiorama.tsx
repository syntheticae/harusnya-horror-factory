import React, { useMemo } from "react";
import {
  getAgedWallTexture,
  getBanknoteTexture,
  getClockFaceTexture,
  getFrostedGlassTexture,
  getWoodPlankTexture,
} from "./proceduralTextures";

export type WarungDioramaProps = {
  frame: number;
  lidAngle: number;
  doorOpenAngle: number;
  silhouetteOffsetX?: number;
  showSilhouette?: boolean;
  cameraActive?: boolean;
  deskLampIntensity?: number;
  fluorescentIntensity?: number;
  alleyLightIntensity?: number;
  notesInTinCount?: number;
};

const DUST_PARTICLES = Array.from({ length: 40 }, (_, idx) => {
  const s1 = Math.sin(idx * 12.9898) * 43758.5453;
  const s2 = Math.sin(idx * 78.233) * 19341.234;
  const s3 = Math.sin(idx * 45.164) * 28419.876;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);
  return {
    x: -1.3 + r1 * 2.6,
    y: 0.95 + r2 * 1.55,
    z: -1.6 + r3 * 1.95,
    speed: 0.014 + (idx % 5) * 0.004,
    phase: idx * 0.73,
    size: 0.0022 + (idx % 3) * 0.0012,
  };
});

const SHELF_ITEMS = [
  { x: -1.62, y: 1.24, w: 0.16, h: 0.18, d: 0.14, color: "#7a3b2e" },
  { x: -1.40, y: 1.23, w: 0.15, h: 0.16, d: 0.14, color: "#3d5e58" },
  { x: -1.18, y: 1.25, w: 0.18, h: 0.20, d: 0.14, color: "#8c6d32" },
  { x: -0.94, y: 1.22, w: 0.14, h: 0.14, d: 0.14, color: "#4e5c70" },
  { x: -1.60, y: 1.63, w: 0.14, h: 0.17, d: 0.13, color: "#5c4d66" },
  { x: -1.38, y: 1.64, w: 0.17, h: 0.19, d: 0.13, color: "#874b32" },
  { x: -1.13, y: 1.62, w: 0.16, h: 0.15, d: 0.13, color: "#325c4c" },
  { x: -0.92, y: 1.65, w: 0.13, h: 0.21, d: 0.13, color: "#735f42" },
];

export const WarungDiorama: React.FC<WarungDioramaProps> = ({
  frame,
  lidAngle,
  doorOpenAngle,
  silhouetteOffsetX = 0,
  showSilhouette = false,
  cameraActive = false,
  deskLampIntensity = 4.6,
  fluorescentIntensity = 1.6,
  alleyLightIntensity = 2.8,
  notesInTinCount = 4,
}) => {
  const floorWood = useMemo(() => getWoodPlankTexture(4, 4), []);
  const counterWood = useMemo(() => getWoodPlankTexture(2, 1), []);
  const wallTex = useMemo(() => getAgedWallTexture(), []);
  const frostedTex = useMemo(() => getFrostedGlassTexture(), []);
  const clockTex = useMemo(() => getClockFaceTexture(), []);
  const note50kTex = useMemo(() => getBanknoteTexture("50k"), []);
  const note100kTex = useMemo(() => getBanknoteTexture("100k"), []);

  const blinkLedOn = cameraActive && Math.floor(frame / 10) % 2 === 0;

  return (
    <group>
      {/* AMBIENT & CINEMATIC 3-POINT LIGHTING RIG */}
      <ambientLight intensity={0.55} color="#94ada8" />
      <hemisphereLight args={["#7db5a4", "#241914", 0.65]} />

      {/* WARM TUNGSTEN KEY LIGHT (in front-left of desk lamp hitting face & counter) */}
      <pointLight
        position={[-0.62, 1.58, 0.72]}
        intensity={deskLampIntensity * 3.0}
        distance={7.5}
        decay={1.2}
        color="#ffba66"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />

      {/* SOFT FRONT FILL (keeps faces, eyes & expressions crisp in dark thriller mood) */}
      <directionalLight
        position={[0.4, 1.9, 2.8]}
        intensity={0.85}
        color="#ffe6c7"
      />

      {/* COOL TEAL CINEMATIC RIM LIGHT (separates shoulders & hair from back wall) */}
      <directionalLight
        position={[1.5, 2.5, -1.5]}
        intensity={1.35}
        color="#64c8e0"
      />

      {/* SICKLY GREENISH FLUORESCENT OVERHEAD LIGHT */}
      <pointLight
        position={[0, 2.52, 0.15]}
        intensity={fluorescentIntensity * 4.5}
        distance={9.0}
        decay={1.2}
        color="#8cf5ca"
      />

      {/* COLD BLUE ALLEY BACKLIGHT BEHIND FROSTED DOOR */}
      <pointLight
        position={[0.6, 1.55, -3.10]}
        intensity={alleyLightIntensity * 6.0}
        distance={7.5}
        decay={1.1}
        color="#3ca4f2"
      />

      {/* ROOM SHELL */}
      {/* Wooden Plank Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow>
        <planeGeometry args={[7.2, 7.2]} />
        <meshStandardMaterial map={floorWood} roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.05, -0.5]}>
        <planeGeometry args={[7.2, 7.2]} />
        <meshStandardMaterial color="#141c1b" roughness={0.92} />
      </mesh>

      {/* Left & Right Side Walls */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-2.65, 1.52, -0.5]} receiveShadow>
        <planeGeometry args={[7.2, 3.1]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[2.65, 1.52, -0.5]} receiveShadow>
        <planeGeometry args={[7.2, 3.1]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>

      {/* Back Wall Segments framing the real Frosted Glass Door Opening (x: 0.08 .. 1.12, y: 0 .. 2.18) */}
      <mesh position={[-1.30, 1.52, -2.40]} receiveShadow>
        <boxGeometry args={[2.76, 3.10, 0.12]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[1.90, 1.52, -2.40]} receiveShadow>
        <boxGeometry args={[1.56, 3.10, 0.12]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[0.60, 2.62, -2.40]} receiveShadow>
        <boxGeometry args={[1.08, 0.90, 0.12]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>

      {/* DARK MIDNIGHT ALLEY CHAMBER BEHIND BACK DOOR */}
      <group position={[0.60, 0, -3.55]}>
        <mesh position={[0, 1.35, -0.75]}>
          <planeGeometry args={[3.4, 2.9]} />
          <meshStandardMaterial color="#0b1520" roughness={0.95} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <planeGeometry args={[3.4, 2.3]} />
          <meshStandardMaterial color="#121820" roughness={0.9} />
        </mesh>
      </group>

      {/* EERIE SHADOW SILHOUETTE BEHIND FROSTED GLASS (Scene 2) */}
      {showSilhouette && (
        <group position={[0.60 + silhouetteOffsetX, 0, -2.72]}>
          <mesh position={[0, 0.78, 0]}>
            <cylinderGeometry args={[0.21, 0.25, 0.88, 16]} />
            <meshBasicMaterial color="#05080d" />
          </mesh>
          <mesh position={[0, 1.44, 0]}>
            <sphereGeometry args={[0.24, 16, 14]} />
            <meshBasicMaterial color="#05080d" />
          </mesh>
          <mesh position={[-0.26, 0.88, 0]} rotation={[0, 0, 0.14]}>
            <capsuleGeometry args={[0.065, 0.45, 4, 8]} />
            <meshBasicMaterial color="#05080d" />
          </mesh>
          <mesh position={[0.26, 0.88, 0]} rotation={[0, 0, -0.14]}>
            <capsuleGeometry args={[0.065, 0.45, 4, 8]} />
            <meshBasicMaterial color="#05080d" />
          </mesh>
        </group>
      )}

      {/* FROSTED GLASS BACK DOOR (pivots cleanly at x=0.08, z=-2.36) */}
      <group>
        {/* Outer Metal Door Frame */}
        <mesh position={[0.06, 1.09, -2.36]} castShadow>
          <boxGeometry args={[0.07, 2.18, 0.16]} />
          <meshStandardMaterial color="#1d2227" roughness={0.55} metalness={0.5} />
        </mesh>
        <mesh position={[1.14, 1.09, -2.36]} castShadow>
          <boxGeometry args={[0.07, 2.18, 0.16]} />
          <meshStandardMaterial color="#1d2227" roughness={0.55} metalness={0.5} />
        </mesh>
        <mesh position={[0.60, 2.17, -2.36]} castShadow>
          <boxGeometry args={[1.15, 0.08, 0.16]} />
          <meshStandardMaterial color="#1d2227" roughness={0.55} metalness={0.5} />
        </mesh>

        {/* Animated Door Leaf */}
        <group position={[0.09, 0, -2.38]} rotation={[0, doorOpenAngle, 0]}>
          {/* Door Perimeter Frame */}
          <mesh position={[0.04, 1.07, 0]} castShadow>
            <boxGeometry args={[0.08, 2.14, 0.06]} />
            <meshStandardMaterial color="#232a30" roughness={0.55} metalness={0.45} />
          </mesh>
          <mesh position={[0.98, 1.07, 0]} castShadow>
            <boxGeometry args={[0.08, 2.14, 0.06]} />
            <meshStandardMaterial color="#232a30" roughness={0.55} metalness={0.45} />
          </mesh>
          <mesh position={[0.51, 2.09, 0]} castShadow>
            <boxGeometry args={[1.00, 0.10, 0.06]} />
            <meshStandardMaterial color="#232a30" roughness={0.55} metalness={0.45} />
          </mesh>
          <mesh position={[0.51, 0.45, 0]} castShadow>
            <boxGeometry args={[1.00, 0.90, 0.06]} />
            <meshStandardMaterial color="#21282e" roughness={0.62} metalness={0.4} />
          </mesh>
          {/* Frosted Translucent Glass Upper Pane */}
          <mesh position={[0.51, 1.47, 0]}>
            <boxGeometry args={[0.86, 1.14, 0.025]} />
            <meshPhysicalMaterial
              map={frostedTex}
              color="#7ba3b8"
              emissive="#1a3e54"
              emissiveIntensity={0.45}
              transparent
              opacity={0.76}
              roughness={0.48}
              metalness={0.05}
            />
          </mesh>
          {/* Metallic Door Handle & Slide Lock Bolt */}
          <mesh position={[0.90, 1.00, 0.055]}>
            <boxGeometry args={[0.03, 0.16, 0.04]} />
            <meshStandardMaterial color="#b39252" roughness={0.35} metalness={0.85} />
          </mesh>
          <mesh position={[0.91, 1.16, 0.045]}>
            <boxGeometry args={[0.14, 0.035, 0.03]} />
            <meshStandardMaterial color="#9aa3ab" roughness={0.35} metalness={0.85} />
          </mesh>
        </group>
      </group>

      {/* BACK WALL SHELVES & WARUNG SNACK PROPS */}
      {[1.12, 1.51, 1.90].map((sy, idx) => (
        <mesh key={idx} position={[-1.28, sy, -2.20]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.045, 0.28]} />
          <meshStandardMaterial map={counterWood} roughness={0.8} />
        </mesh>
      ))}
      {SHELF_ITEMS.map((item, idx) => (
        <mesh key={idx} position={[item.x, item.y, -2.20]} castShadow receiveShadow>
          <boxGeometry args={[item.w, item.h, item.d]} />
          <meshStandardMaterial color={item.color} roughness={0.78} />
        </mesh>
      ))}

      {/* VINTAGE WALL CLOCK (reading 02:14) */}
      <group position={[-1.28, 2.34, -2.33]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.21, 0.21, 0.045, 28]} />
          <meshStandardMaterial color="#1f1c19" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <circleGeometry args={[0.185, 28]} />
          <meshStandardMaterial map={clockTex} roughness={0.55} />
        </mesh>
      </group>

      {/* OVERHEAD FLICKERING FLUORESCENT TUBE */}
      <group position={[0, 2.72, -0.35]}>
        <mesh castShadow>
          <boxGeometry args={[1.38, 0.06, 0.14]} />
          <meshStandardMaterial color="#2a3230" roughness={0.55} metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.045, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 1.28, 16]} />
          <meshStandardMaterial
            color="#d8fff0"
            emissive="#98ffd6"
            emissiveIntensity={fluorescentIntensity > 0.1 ? 1.8 : 0.0}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* WOODEN KASIR COUNTER (tabletop at y = 0.94, z = 0.34) */}
      <group position={[0, 0, 0.34]}>
        {/* Main Counter Cabinet */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.62, 0.90, 0.68]} />
          <meshStandardMaterial map={counterWood} roughness={0.82} />
        </mesh>
        {/* Front Vertical Wood Slats */}
        {[-1.12, -0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84, 1.12].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0.45, 0.346]} castShadow receiveShadow>
            <boxGeometry args={[0.04, 0.86, 0.02]} />
            <meshStandardMaterial color="#25160d" roughness={0.88} />
          </mesh>
        ))}
        {/* Counter Tabletop (top surface at y = 0.94) */}
        <mesh position={[0, 0.915, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[2.76, 0.05, 0.78]} />
          <meshStandardMaterial map={counterWood} roughness={0.68} />
        </mesh>
      </group>

      {/* ARTICULATED METAL DESK LAMP (Counter Left) */}
      <group position={[-0.88, 0.94, 0.38]}>
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.13, 0.15, 0.04, 24]} />
          <meshStandardMaterial color="#232629" roughness={0.45} metalness={0.75} />
        </mesh>
        <mesh position={[-0.04, 0.22, -0.02]} rotation={[0.1, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.016, 0.018, 0.42, 12]} />
          <meshStandardMaterial color="#2c3034" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[0.04, 0.48, 0.01]} rotation={[0.1, 0, -0.58]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 0.34, 12]} />
          <meshStandardMaterial color="#2c3034" roughness={0.4} metalness={0.8} />
        </mesh>
        {/* Lamp Dome Shade */}
        <group position={[0.15, 0.54, 0.02]} rotation={[0.12, 0, -0.52]}>
          <mesh castShadow>
            <coneGeometry args={[0.13, 0.16, 22, 1, true]} />
            <meshStandardMaterial color="#22272a" roughness={0.45} metalness={0.72} side={2} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <sphereGeometry args={[0.038, 14, 12]} />
            <meshStandardMaterial
              color="#ffe2a8"
              emissive="#ffae42"
              emissiveIntensity={deskLampIntensity > 0.2 ? 3.2 : 0.0}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* METAL CASH TIN ("KOTAK DUIT") */}
      <group position={[-0.18, 0.94, 0.42]}>
        {/* Tin Base Box */}
        <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.09, 0.24]} />
          <meshStandardMaterial color="#4a5855" roughness={0.46} metalness={0.68} />
        </mesh>
        {/* Dark Interior Tray */}
        <mesh position={[0, 0.082, 0]}>
          <boxGeometry args={[0.30, 0.02, 0.20]} />
          <meshStandardMaterial color="#191e1d" roughness={0.8} />
        </mesh>
        {/* Stacked Rupiah Banknotes inside tin */}
        {Array.from({ length: notesInTinCount }).map((_, idx) => (
          <mesh
            key={idx}
            position={[-0.04 + (idx % 2) * 0.09, 0.094 + idx * 0.004, (idx % 2) * 0.015 - 0.01]}
            rotation={[-Math.PI / 2, 0, (idx - 1) * 0.06]}
            castShadow
          >
            <planeGeometry args={[0.16, 0.08]} />
            <meshStandardMaterial
              map={idx % 2 === 0 ? note50kTex : note100kTex}
              roughness={0.65}
            />
          </mesh>
        ))}
        {/* Coin Stack */}
        {[0, 0.012, 0.024].map((cy, idx) => (
          <mesh key={idx} position={[0.10, 0.098 + cy, 0.05]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.009, 14]} />
            <meshStandardMaterial color="#d8af4b" roughness={0.28} metalness={0.88} />
          </mesh>
        ))}
        {/* Hinged Lid (rotates cleanly around rear edge z = -0.12) */}
        <group position={[0, 0.09, -0.12]} rotation={[-lidAngle, 0, 0]}>
          <mesh position={[0, 0.008, 0.12]} castShadow receiveShadow>
            <boxGeometry args={[0.35, 0.018, 0.25]} />
            <meshStandardMaterial color="#586864" roughness={0.44} metalness={0.72} />
          </mesh>
        </group>
      </group>

      {/* VINTAGE CASH REGISTER (Counter Right) */}
      <group position={[0.72, 0.94, 0.24]} rotation={[0, -0.22, 0]}>
        <mesh position={[0, 0.055, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.11, 0.34]} />
          <meshStandardMaterial color="#878276" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.16, -0.04]} rotation={[0.25, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.15, 0.24]} />
          <meshStandardMaterial color="#9e988a" roughness={0.58} />
        </mesh>
        <mesh position={[0.08, 0.28, -0.08]} castShadow>
          <boxGeometry args={[0.16, 0.08, 0.05]} />
          <meshStandardMaterial color="#25292c" roughness={0.5} />
        </mesh>
        <mesh position={[0.08, 0.28, -0.052]}>
          <planeGeometry args={[0.13, 0.045]} />
          <meshBasicMaterial color="#38d989" />
        </mesh>
      </group>

      {/* INDONESIAN RED-LID CRACKER JARS ("TOPLES KERUPUK") */}
      {[
        { x: -0.58, z: 0.56, r: 0.085, h: 0.22 },
        { x: 0.24, z: 0.56, r: 0.075, h: 0.19 },
      ].map((jar, idx) => (
        <group key={idx} position={[jar.x, 0.94, jar.z]}>
          {/* Glass Jar */}
          <mesh position={[0, jar.h / 2, 0]} castShadow>
            <cylinderGeometry args={[jar.r, jar.r * 0.96, jar.h, 20]} />
            <meshPhysicalMaterial
              color="#d4e2dc"
              transparent
              opacity={0.42}
              roughness={0.14}
              metalness={0.05}
            />
          </mesh>
          {/* Crackers Inside */}
          <mesh position={[0, jar.h * 0.36, 0]}>
            <cylinderGeometry args={[jar.r * 0.78, jar.r * 0.78, jar.h * 0.58, 12]} />
            <meshStandardMaterial color="#cfa25b" roughness={0.85} />
          </mesh>
          {/* Classic Red Plastic Screw Lid */}
          <mesh position={[0, jar.h + 0.015, 0]} castShadow>
            <cylinderGeometry args={[jar.r * 1.03, jar.r * 1.03, 0.036, 20]} />
            <meshStandardMaterial color="#b92b27" roughness={0.48} />
          </mesh>
        </group>
      ))}

      {/* HIDDEN CAMERA PHONE BEHIND LEFT CRACKER JAR */}
      <group position={[-0.49, 1.015, 0.40]} rotation={[-0.12, 0.32, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.075, 0.15, 0.012]} />
          <meshStandardMaterial color="#15181d" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.05, 0.007]}>
          <cylinderGeometry args={[0.011, 0.011, 0.004, 14]} />
          <meshStandardMaterial color="#0b0d11" roughness={0.15} metalness={0.9} />
        </mesh>
        {/* Tiny Glowing Red Blinking REC LED */}
        <mesh position={[0.022, 0.055, 0.007]}>
          <sphereGeometry args={[0.005, 10, 8]} />
          <meshBasicMaterial color={blinkLedOn ? "#ff2a3c" : "#3a0e13"} />
        </mesh>
      </group>

      {/* FLOATING DUST MOTES */}
      {DUST_PARTICLES.map((p, idx) => {
        const px = p.x + Math.sin(frame * p.speed + p.phase) * 0.06;
        const py = p.y + Math.cos(frame * p.speed * 0.8 + p.phase) * 0.05;
        const pz = p.z + Math.sin(frame * p.speed * 0.6 + p.phase * 1.4) * 0.04;
        return (
          <mesh key={idx} position={[px, py, pz]}>
            <sphereGeometry args={[p.size, 6, 6]} />
            <meshBasicMaterial color="#ffd99a" transparent opacity={0.26} />
          </mesh>
        );
      })}
    </group>
  );
};
