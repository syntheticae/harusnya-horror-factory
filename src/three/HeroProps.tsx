import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { VolumetricLightCone } from "./OutdoorAtmosphere";
import { getRondaLogbookTexture } from "./outdoorTextures";

export type VaultPropProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  openProgress?: number;
  variant?: "steel" | "aged";
  showInteriorLedger?: boolean;
  ledgerTexture?: THREE.Texture;
};

export const VaultProp: React.FC<VaultPropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  openProgress = 0,
  variant = "steel",
  showInteriorLedger = true,
  ledgerTexture,
}) => {
  const clampedOpen = Math.max(0, Math.min(1, openProgress));
  const doorAngle = -clampedOpen * 1.62;

  const geos = useMemo(() => {
    const backWallGeo = new RoundedBoxGeometry(0.46, 0.5, 0.055, 3, 0.018);
    const sideWallGeo = new RoundedBoxGeometry(0.045, 0.5, 0.36, 3, 0.018);
    const horizWallGeo = new RoundedBoxGeometry(0.46, 0.045, 0.36, 3, 0.018);
    const frameSideGeo = new RoundedBoxGeometry(0.024, 0.44, 0.026, 2, 0.008);
    const frameBarGeo = new RoundedBoxGeometry(0.414, 0.024, 0.026, 2, 0.008);
    const doorGeo = new RoundedBoxGeometry(0.37, 0.41, 0.036, 4, 0.015);
    const shelfGeo = new RoundedBoxGeometry(0.36, 0.018, 0.25, 2, 0.005);
    const ledgerGeo = new RoundedBoxGeometry(0.22, 0.038, 0.28, 3, 0.006);
    return {
      backWallGeo,
      sideWallGeo,
      horizWallGeo,
      frameSideGeo,
      frameBarGeo,
      doorGeo,
      shelfGeo,
      ledgerGeo,
    };
  }, []);

  const defaultLedgerTex = useMemo(() => getRondaLogbookTexture(), []);
  const activeLedgerTex = ledgerTexture ?? defaultLedgerTex;

  const bodyColor = variant === "aged" ? "#2d2824" : "#2b313a";
  const bodyRough = variant === "aged" ? 0.62 : 0.36;
  const bodyMetal = variant === "aged" ? 0.65 : 0.8;
  const trimColor = variant === "aged" ? "#92400e" : "#94a3b8";

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Hollow 5-Wall Beveled Safe Shell (Open Cavity on +Z) */}
      <mesh geometry={geos.backWallGeo} position={[0, 0.25, -0.152]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} roughness={bodyRough} metalness={bodyMetal} />
      </mesh>
      <mesh geometry={geos.sideWallGeo} position={[-0.207, 0.25, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} roughness={bodyRough} metalness={bodyMetal} />
      </mesh>
      <mesh geometry={geos.sideWallGeo} position={[0.207, 0.25, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} roughness={bodyRough} metalness={bodyMetal} />
      </mesh>
      <mesh geometry={geos.horizWallGeo} position={[0, 0.477, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} roughness={bodyRough} metalness={bodyMetal} />
      </mesh>
      <mesh geometry={geos.horizWallGeo} position={[0, 0.023, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} roughness={bodyRough} metalness={bodyMetal} />
      </mesh>

      {/* Recessed Dark Velvet Back Lining Inside Hollow Cavity */}
      <mesh position={[0, 0.25, -0.118]}>
        <boxGeometry args={[0.37, 0.41, 0.015]} />
        <meshStandardMaterial color="#0b0e13" roughness={0.88} metalness={0.15} />
      </mesh>

      {/* Hollow 4-Bar Raised Door Frame Rim (open center cavity!) */}
      <mesh geometry={geos.frameSideGeo} position={[-0.195, 0.25, 0.172]} castShadow>
        <meshStandardMaterial color="#1b2027" roughness={0.42} metalness={0.75} />
      </mesh>
      <mesh geometry={geos.frameSideGeo} position={[0.195, 0.25, 0.172]} castShadow>
        <meshStandardMaterial color="#1b2027" roughness={0.42} metalness={0.75} />
      </mesh>
      <mesh geometry={geos.frameBarGeo} position={[0, 0.458, 0.172]} castShadow>
        <meshStandardMaterial color="#1b2027" roughness={0.42} metalness={0.75} />
      </mesh>
      <mesh geometry={geos.frameBarGeo} position={[0, 0.042, 0.172]} castShadow>
        <meshStandardMaterial color="#1b2027" roughness={0.42} metalness={0.75} />
      </mesh>

      {/* Interior Shelf + Documents / Gold Bars */}
      <mesh geometry={geos.shelfGeo} position={[0, 0.24, 0.02]}>
        <meshStandardMaterial color="#374151" roughness={0.45} metalness={0.7} />
      </mesh>
      {showInteriorLedger && (
        <group position={[0, 0.272, 0.045]} rotation={[0, 0.08, 0]}>
          <mesh geometry={geos.ledgerGeo} castShadow>
            <meshStandardMaterial color="#3b1d17" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.19, 0.24]} />
            <meshStandardMaterial map={activeLedgerTex} roughness={0.84} />
          </mesh>
          {/* Red 3D Wax Seal */}
          <mesh position={[0.055, 0.024, 0.075]} castShadow>
            <cylinderGeometry args={[0.024, 0.026, 0.009, 18]} />
            <meshStandardMaterial color="#dc2626" roughness={0.38} />
          </mesh>
        </group>
      )}
      {!showInteriorLedger && (
        <group position={[0, 0.11, 0.05]}>
          {[-0.08, 0.02, 0.12].map((gx, i) => (
            <mesh key={i} position={[gx, 0, 0]} castShadow>
              <boxGeometry args={[0.07, 0.036, 0.14]} />
              <meshStandardMaterial color="#d97706" roughness={0.28} metalness={0.88} />
            </mesh>
          ))}
        </group>
      )}

      {/* Hinged 3D Door Pivoting from Left Edge */}
      <group position={[-0.185, 0.25, 0.175]} rotation={[0, doorAngle, 0]}>
        <mesh geometry={geos.doorGeo} position={[0.185, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={bodyColor} roughness={bodyRough} metalness={bodyMetal} />
        </mesh>

        {/* Dual Cylindrical Metal Hinges */}
        {[-0.12, 0.12].map((hy, hi) => (
          <mesh key={hi} position={[-0.006, hy, 0.01]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.065, 14]} />
            <meshStandardMaterial color={trimColor} roughness={0.26} metalness={0.9} />
          </mesh>
        ))}

        {/* Ribbed Combination Dial */}
        <group position={[0.17, 0.04, 0.022]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.056, 0.016, 24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.034, 0.036, 0.012, 20]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.24} metalness={0.92} />
          </mesh>
        </group>

        {/* 3-Spoke Vault Handle */}
        <group position={[0.295, -0.05, 0.028]} rotation={[0, 0, clampedOpen * 1.4]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.022, 0.024, 14]} />
            <meshStandardMaterial color={trimColor} roughness={0.25} metalness={0.9} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, si) => (
            <mesh
              key={si}
              position={[Math.cos(ang) * 0.036, Math.sin(ang) * 0.036, 0.006]}
              rotation={[0, 0, ang + Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.008, 0.008, 0.072, 10]} />
              <meshStandardMaterial color={trimColor} roughness={0.25} metalness={0.9} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

export type LayeredDocumentPropProps = {
  texture: THREE.Texture;
  position?: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  folderColor?: string;
  waxSeal?: boolean;
  scale?: number;
};

export const LayeredDocumentProp: React.FC<LayeredDocumentPropProps> = ({
  texture,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 0.34,
  height = 0.42,
  folderColor = "#1f2937",
  waxSeal = true,
  scale = 1,
}) => {
  const folderGeo = useMemo(
    () => new RoundedBoxGeometry(width + 0.036, height + 0.036, 0.012, 3, 0.005),
    [width, height]
  );
  const paperGeo = useMemo(
    () => new RoundedBoxGeometry(width, height, 0.008, 2, 0.002),
    [width, height]
  );

  const cornerOffsets: [number, number][] = [
    [-width / 2 + 0.018, height / 2 - 0.018],
    [width / 2 - 0.018, height / 2 - 0.018],
    [-width / 2 + 0.018, -height / 2 + 0.018],
    [width / 2 - 0.018, -height / 2 + 0.018],
  ];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Leather/Cardboard Backing Folder */}
      <mesh geometry={folderGeo} position={[0, 0, -0.008]} castShadow receiveShadow>
        <meshStandardMaterial color={folderColor} roughness={0.78} />
      </mesh>

      {/* Thick Beveled Multi-Sheet Paper Stack */}
      <mesh geometry={paperGeo} position={[0, 0, 0.002]} castShadow receiveShadow>
        <meshStandardMaterial color="#e5dac3" roughness={0.86} />
      </mesh>

      {/* Printed Archival Face Plane */}
      <mesh position={[0, 0, 0.007]}>
        <planeGeometry args={[width * 0.96, height * 0.96]} />
        <meshStandardMaterial map={texture} roughness={0.82} />
      </mesh>

      {/* Brass Corner Clasps */}
      {cornerOffsets.map(([cx, cy], idx) => (
        <mesh key={idx} position={[cx, cy, 0.006]} castShadow>
          <boxGeometry args={[0.026, 0.026, 0.006]} />
          <meshStandardMaterial color="#b45309" roughness={0.32} metalness={0.84} />
        </mesh>
      ))}

      {/* 3D Embossed Crimson Wax Seal */}
      {waxSeal && (
        <group position={[width * 0.28, -height * 0.3, 0.011]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.032, 0.036, 0.008, 22]} />
            <meshStandardMaterial color="#991b1b" roughness={0.38} metalness={0.12} />
          </mesh>
          <mesh position={[0, 0, 0.004]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.004, 18]} />
            <meshStandardMaterial color="#dc2626" roughness={0.44} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export type StreetLampPropProps = {
  position?: [number, number, number];
  rotationY?: number;
  lightColor?: string;
  beamOpacity?: number;
  lightIntensity?: number;
  castShadow?: boolean;
};

export const StreetLampProp: React.FC<StreetLampPropProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  lightColor = "#f59e0b",
  beamOpacity = 0.1,
  lightIntensity = 2.6,
  castShadow = false,
}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base Plinth */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.1, 0.28, 14]} />
        <meshStandardMaterial color="#1e242c" roughness={0.5} metalness={0.72} />
      </mesh>
      {/* Main Steel Pole */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.056, 2.7, 14]} />
        <meshStandardMaterial color="#252c36" roughness={0.44} metalness={0.78} />
      </mesh>
      {/* Overhang Arm */}
      <mesh position={[0.26, 2.88, 0]} rotation={[0, 0, -1.34]} castShadow>
        <cylinderGeometry args={[0.026, 0.032, 0.56, 12]} />
        <meshStandardMaterial color="#252c36" roughness={0.44} metalness={0.78} />
      </mesh>
      {/* Lamp Head Housing */}
      <mesh position={[0.5, 2.93, 0]} castShadow>
        <boxGeometry args={[0.22, 0.07, 0.14]} />
        <meshStandardMaterial color="#181d24" roughness={0.42} metalness={0.76} />
      </mesh>
      {/* Emissive Glass Diffuser */}
      <mesh position={[0.5, 2.89, 0]}>
        <boxGeometry args={[0.16, 0.022, 0.1]} />
        <meshStandardMaterial
          color={lightColor}
          emissive={lightColor}
          emissiveIntensity={2.0}
          roughness={0.35}
        />
      </mesh>
      {/* Volumetric Downward Light Cone */}
      {beamOpacity > 0 && (
        <VolumetricLightCone
          position={[0.5, 1.52, 0]}
          color={lightColor}
          height={2.72}
          topRadius={0.09}
          bottomRadius={0.86}
          opacity={beamOpacity}
        />
      )}
      {lightIntensity > 0 && (
        <pointLight
          position={[0.5, 2.75, 0]}
          color={lightColor}
          intensity={lightIntensity}
          distance={7.5}
          decay={1.2}
          castShadow={castShadow}
        />
      )}
    </group>
  );
};

export type FlashlightPropProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  beamOpacity?: number;
  beamLength?: number;
  beamColor?: string;
};

export const FlashlightProp: React.FC<FlashlightPropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  beamOpacity = 0.13,
  beamLength = 1.9,
  beamColor = "#fef08a",
}) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Knurled Metallic Handle along Z */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.021, 0.16, 14]} />
        <meshStandardMaterial color="#1f2937" roughness={0.48} metalness={0.82} />
      </mesh>
      {/* Accent Collar Switch */}
      <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.02, 14]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.88} />
      </mesh>
      {/* Flared Reflector Head */}
      <mesh position={[0, 0, 0.095]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.025, 0.055, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.86} />
      </mesh>
      {/* Glowing Lens */}
      <mesh position={[0, 0, 0.123]}>
        <circleGeometry args={[0.03, 16]} />
        <meshStandardMaterial
          color={beamColor}
          emissive={beamColor}
          emissiveIntensity={2.2}
          roughness={0.2}
        />
      </mesh>
      {/* Forward Volumetric Light Beam along +Z */}
      {beamOpacity > 0 && (
        <VolumetricLightCone
          position={[0, 0, 0.125 + beamLength * 0.5]}
          rotation={[-Math.PI / 2, 0, 0]}
          color={beamColor}
          height={beamLength}
          topRadius={0.032}
          bottomRadius={0.36}
          opacity={beamOpacity}
        />
      )}
    </group>
  );
};
