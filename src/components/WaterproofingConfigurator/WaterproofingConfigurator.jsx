import { useEffect, useMemo, useRef, useState } from "react";
import {
  Canvas,
  useFrame,
  useThree
} from "@react-three/fiber";

import {
  OrbitControls,
  Environment,
  Html,
} from "@react-three/drei";

import {
  FaShieldAlt,
  FaTint,
  FaHome,
  FaChevronRight,
  FaChevronLeft,
  FaCheckCircle,
} from "react-icons/fa";

import "./WaterproofingConfigurator.css";


/* =========================================================
   WATERPROOFING DATA
========================================================= */

const areas = {
  basement: {
    title: "BASEMENT WATERPROOFING",
    short: "BASEMENT",
    description:
      "Protect your basement and foundation from seepage, dampness and water penetration with a properly planned waterproofing system.",
    process: [
      {
        image:
          "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=500&q=80",
        title: "Surface Preparation",
      },
      {
        image:
          "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=500&q=80",
        title: "Concrete Treatment",
      },
      {
        image:
          "https://images.unsplash.com/photo-1531835551805-16d864c8d7a4?auto=format&fit=crop&w=500&q=80",
        title: "Waterproof Membrane",
      },
      {
        image:
          "https://images.unsplash.com/photo-1590725140246-20acdee442be?auto=format&fit=crop&w=500&q=80",
        title: "Protective Finishing",
      },
    ],
    products: [
      {
        type: "bucket",
        name: "Waterproof Coating",
      },
      {
        type: "roll",
        name: "PVC Membrane",
      },
      {
        type: "bag",
        name: "Repair Grout",
      },
      {
        type: "bucket",
        name: "Protective Sealer",
      },
    ],
  },

  roof: {
    title: "ROOF WATERPROOFING",
    short: "ROOF",
    description:
      "Protect your roof from rainwater, cracks, leakage and long-term moisture damage with the right waterproofing treatment.",
    process: [
      {
        image:
          "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=500&q=80",
        title: "Roof Inspection",
      },
      {
        image:
          "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=500&q=80",
        title: "Crack Treatment",
      },
      {
        image:
          "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=500&q=80",
        title: "Waterproof Layer",
      },
      {
        image:
          "https://images.unsplash.com/photo-1590725140246-20acdee442be?auto=format&fit=crop&w=500&q=80",
        title: "Final Protection",
      },
    ],
    products: [
      {
        type: "bucket",
        name: "Roof Waterproof Coat",
      },
      {
        type: "roll",
        name: "Reinforcement Membrane",
      },
      {
        type: "bag",
        name: "Crack Repair Compound",
      },
      {
        type: "bucket",
        name: "UV Protective Coat",
      },
    ],
  },

  terrace: {
    title: "TERRACE WATERPROOFING",
    short: "TERRACE",
    description:
      "Keep your terrace protected from standing water, cracks, seepage and weather exposure.",
    process: [
      {
        image:
          "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=500&q=80",
        title: "Surface Cleaning",
      },
      {
        image:
          "https://images.unsplash.com/photo-1531835551805-16d864c8d7a4?auto=format&fit=crop&w=500&q=80",
        title: "Joint Treatment",
      },
      {
        image:
          "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=500&q=80",
        title: "Waterproof Coating",
      },
      {
        image:
          "https://images.unsplash.com/photo-1590725140246-20acdee442be?auto=format&fit=crop&w=500&q=80",
        title: "Protective Finish",
      },
    ],
    products: [
      {
        type: "bucket",
        name: "Terrace Waterproofing",
      },
      {
        type: "roll",
        name: "Fiber Membrane",
      },
      {
        type: "bag",
        name: "Joint Filler",
      },
      {
        type: "bucket",
        name: "Top Coat",
      },
    ],
  },

  bathroom: {
    title: "BATHROOM WATERPROOFING",
    short: "BATHROOM",
    description:
      "Prevent hidden moisture damage behind bathroom tiles, walls and floors with a proper waterproofing system.",
    process: [
      {
        image:
          "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=500&q=80",
        title: "Bathroom Inspection",
      },
      {
        image:
          "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=500&q=80",
        title: "Joint Preparation",
      },
      {
        image:
          "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=500&q=80",
        title: "Waterproof Layer",
      },
      {
        image:
          "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=500&q=80",
        title: "Tile Protection",
      },
    ],
    products: [
      {
        type: "bucket",
        name: "Bathroom Waterproof Coat",
      },
      {
        type: "roll",
        name: "Waterproof Membrane",
      },
      {
        type: "bag",
        name: "Tile Joint Grout",
      },
      {
        type: "bucket",
        name: "Sealing Compound",
      },
    ],
  },

  wall: {
    title: "EXTERNAL WALL WATERPROOFING",
    short: "EXTERNAL WALL",
    description:
      "Protect exterior walls from rainwater, damp patches, cracks and moisture penetration.",
    process: [
      {
        image:
          "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=500&q=80",
        title: "Wall Inspection",
      },
      {
        image:
          "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=500&q=80",
        title: "Crack Filling",
      },
      {
        image:
          "https://images.unsplash.com/photo-1531835551805-16d864c8d7a4?auto=format&fit=crop&w=500&q=80",
        title: "Waterproof Coating",
      },
      {
        image:
          "https://images.unsplash.com/photo-1590725140246-20acdee442be?auto=format&fit=crop&w=500&q=80",
        title: "Exterior Finish",
      },
    ],
    products: [
      {
        type: "bucket",
        name: "Exterior Waterproof Coat",
      },
      {
        type: "roll",
        name: "Fiber Reinforcement",
      },
      {
        type: "bag",
        name: "Crack Filler",
      },
      {
        type: "bucket",
        name: "Exterior Sealer",
      },
    ],
  },
};

/* =========================================================
   RESPONSIVE 3D CAMERA
========================================================= */

function ResponsiveHouseCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    const isMobile = size.width <= 600;

    if (isMobile) {
      camera.position.set(9, 6.5, 11);
      camera.fov = 52;
    } else {
      camera.position.set(7, 4.5, 8);
      camera.fov = 42;
    }

    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width]);

  return null;
}

/* =========================================================
   3D HOUSE
========================================================= */

function House({
  activeArea,
  setActiveArea,
  constructionMode,
}) {
  const group = useRef();

  useFrame((state) => {
    if (!group.current) return;

    group.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.15) * 0.035;
  });

  return (
    <group ref={group}>

      {/* ================= FOUNDATION ================= */}

      <mesh position={[0, -1.5, 0]}>
        <boxGeometry args={[5.8, 0.45, 4.6]} />
        <meshStandardMaterial
          color="#7d858d"
          roughness={0.9}
        />
      </mesh>


      {/* ================= BASEMENT ================= */}

      <mesh position={[0, -0.95, 0]}>
        <boxGeometry args={[5.1, 0.75, 3.9]} />
        <meshStandardMaterial
          color="#aeb4b9"
          roughness={0.85}
        />
      </mesh>

      {/* basement opening */}

      <mesh position={[0, -0.92, 2.02]}>
        <boxGeometry args={[3.8, 0.55, 0.06]} />
        <meshStandardMaterial color="#303840" />
      </mesh>


      {/* ================= MAIN FLOOR ================= */}

      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[5, 2.1, 3.8]} />
        <meshStandardMaterial
          color="#e8ebee"
          roughness={0.7}
        />
      </mesh>


      {/* ================= CUTAWAY FRONT ================= */}

      <mesh position={[0, 0.25, 1.94]}>
        <boxGeometry args={[5.02, 1.95, 0.08]} />
        <meshStandardMaterial
          color="#f6f7f8"
          roughness={0.65}
        />
      </mesh>


      {/* ================= ROOMS ================= */}

      <RoomFloor
        position={[-1.25, -0.78, 0.95]}
        color="#dce4eb"
      />

      <RoomFloor
        position={[1.25, -0.78, 0.95]}
        color="#e6ddd2"
      />

      <RoomFloor
        position={[-1.25, 0.05, 0.95]}
        color="#d8e8f7"
      />

      <RoomFloor
        position={[1.25, 0.05, 0.95]}
        color="#eee2d6"
      />


      {/* ================= INTERNAL WALLS ================= */}

      <mesh position={[0, 0.25, 0.05]}>
        <boxGeometry args={[0.09, 2, 3.7]} />
        <meshStandardMaterial color="#d2d6da" />
      </mesh>

      <mesh position={[0, -0.78, 0.05]}>
        <boxGeometry args={[0.09, 0.7, 3.7]} />
        <meshStandardMaterial color="#d2d6da" />
      </mesh>


      {/* ================= ROOF ================= */}

      <mesh
        position={[0, 1.72, 0]}
        rotation={[0, Math.PI / 4, 0]}
      >
        <coneGeometry args={[3.9, 1.65, 4]} />

        <meshStandardMaterial
          color="#626a72"
          roughness={0.78}
        />
      </mesh>


      {/* ================= WATERPROOF LAYERS ================= */}

      <WaterproofLayer
        visible={activeArea === "roof"}
        position={[0, 1.72, 0]}
        size={[4.9, 0.08, 4.9]}
      />

      <WaterproofLayer
        visible={activeArea === "terrace"}
        position={[0, 1.05, 0]}
        size={[4.8, 0.07, 3.6]}
      />

      <WaterproofLayer
        visible={activeArea === "basement"}
        position={[0, -1.33, 0]}
        size={[5.4, 0.08, 4.2]}
      />

      <WaterproofLayer
        visible={activeArea === "bathroom"}
        position={[1.25, 0.08, 1.05]}
        size={[1.8, 0.06, 1.5]}
      />

      <WaterproofLayer
        visible={activeArea === "wall"}
        position={[2.54, 0.25, 0]}
        size={[0.07, 2, 3]}
      />


      {/* ================= DOOR ================= */}

      <mesh position={[0, -0.05, 1.98]}>
        <boxGeometry args={[0.85, 1.45, 0.12]} />

        <meshStandardMaterial
          color="#303b45"
          roughness={0.55}
        />
      </mesh>


      {/* ================= WINDOWS ================= */}

      <Window position={[-1.45, 0.45, 1.99]} />
      <Window position={[1.45, 0.45, 1.99]} />


      {/* ================= HOTSPOTS ================= */}

      <Hotspot
        position={[0, 2.55, 0]}
        label="ROOF"
        active={activeArea === "roof"}
        onClick={() => setActiveArea("roof")}
      />

      <Hotspot
        position={[2.8, 1.05, 0]}
        label="TERRACE"
        active={activeArea === "terrace"}
        onClick={() => setActiveArea("terrace")}
      />

      <Hotspot
        position={[1.3, 0.25, 2.18]}
        label="BATHROOM"
        active={activeArea === "bathroom"}
        onClick={() => setActiveArea("bathroom")}
      />

      <Hotspot
        position={[3, 0.15, 0]}
        label="WALL"
        active={activeArea === "wall"}
        onClick={() => setActiveArea("wall")}
      />

      <Hotspot
        position={[0, -1.72, 2.1]}
        label="BASEMENT"
        active={activeArea === "basement"}
        onClick={() => setActiveArea("basement")}
      />


      {/* ================= MODE LABEL ================= */}

      <Html
  position={[0, 3.3, 0]}
  center
  zIndexRange={[20, 0]}
  style={{ pointerEvents: "none" }}
>
  <div className="house-mode-label">
    {constructionMode === "new"
      ? "NEW CONSTRUCTION"
      : "REPAIRING HOME"}
  </div>
</Html>

    </group>
  );
}


/* =========================================================
   ROOM FLOOR
========================================================= */

function RoomFloor({ position, color }) {
  return (
    <mesh position={position}>
      <boxGeometry args={[2.25, 0.06, 1.55]} />
      <meshStandardMaterial
        color={color}
        roughness={0.75}
      />
    </mesh>
  );
}


/* =========================================================
   WINDOW
========================================================= */

function Window({ position }) {
  return (
    <mesh position={position}>
      <boxGeometry args={[0.72, 0.72, 0.07]} />

      <meshStandardMaterial
        color="#8ecdf4"
        roughness={0.15}
        metalness={0.25}
      />
    </mesh>
  );
}


/* =========================================================
   WATERPROOF LAYER
========================================================= */

function WaterproofLayer({
  visible,
  position,
  size,
}) {
  const ref = useRef();

  useFrame((state) => {
    if (!ref.current || !visible) return;

    const pulse =
      1 + Math.sin(state.clock.elapsedTime * 3) * 0.025;

    ref.current.scale.x = pulse;
    ref.current.scale.z = pulse;
  });

  if (!visible) return null;

  return (
    <mesh
      ref={ref}
      position={position}
    >
      <boxGeometry args={size} />

      <meshStandardMaterial
        color="#1685ff"
        transparent
        opacity={0.72}
        roughness={0.25}
      />
    </mesh>
  );
}


/* =========================================================
   HOTSPOT
========================================================= */

function Hotspot({
  position,
  label,
  active,
  onClick,
}) {
  return (
    <Html
      position={position}
      center
      zIndexRange={[20, 0]}
      style={{ pointerEvents: "auto" }}
    >
      <button
        type="button"
        className={`house-hotspot ${
          active ? "active" : ""
        }`}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <span>
          <FaShieldAlt />
        </span>

        <b>{label}</b>
      </button>
    </Html>
  );
}


/* =========================================================
   RAIN
========================================================= */

function Rain() {
  const drops = useMemo(() => {
    return Array.from({ length: 90 }, (_, i) => ({
      x: ((i * 31) % 90) / 10 - 4.5,
      y: ((i * 17) % 55) / 10,
      z: ((i * 23) % 70) / 10 - 3.5,
    }));
  }, []);

  const refs = useRef([]);

  useFrame(() => {
    refs.current.forEach((drop) => {
      if (!drop) return;

      drop.position.y -= 0.045;

      if (drop.position.y < -2) {
        drop.position.y = 5;
      }
    });
  });

  return (
    <group>
      {drops.map((drop, index) => (
        <mesh
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          position={[
            drop.x,
            drop.y,
            drop.z,
          ]}
        >
          <cylinderGeometry
            args={[0.008, 0.008, 0.28, 5]}
          />

          <meshStandardMaterial
            color="#63b8ff"
            transparent
            opacity={0.65}
          />
        </mesh>
      ))}
    </group>
  );
}


/* =========================================================
   PRODUCT VISUAL
========================================================= */

function ProductVisual({ type }) {
  if (type === "roll") {
    return (
      <div className="fake-product roll-product">
        <div></div>
      </div>
    );
  }

  if (type === "bag") {
    return (
      <div className="fake-product bag-product">
        <strong>G</strong>
        <span>GROUT</span>
      </div>
    );
  }

  return (
    <div className="fake-product bucket-product">
      <div className="bucket-lid"></div>
      <strong>HOMGO</strong>
      <span>SHIELD</span>
    </div>
  );
}


/* =========================================================
   MAIN COMPONENT
========================================================= */

function WaterproofingConfigurator() {

  const [constructionMode, setConstructionMode] =
    useState("new");

  const [activeArea, setActiveArea] =
    useState("basement");

  const [grade, setGrade] =
    useState("gold");

  const [processStart, setProcessStart] =
    useState(0);

  const [productStart, setProductStart] =
    useState(0);


  const current = areas[activeArea];


  const visibleProcess =
    current.process.slice(
      processStart,
      processStart + 3
    );

  const visibleProducts =
    current.products.slice(
      productStart,
      productStart + 3
    );


  const nextProcess = () => {
    if (processStart + 3 < current.process.length) {
      setProcessStart(processStart + 1);
    }
  };


  const prevProcess = () => {
    if (processStart > 0) {
      setProcessStart(processStart - 1);
    }
  };


  const nextProducts = () => {
    if (productStart + 3 < current.products.length) {
      setProductStart(productStart + 1);
    }
  };


  const prevProducts = () => {
    if (productStart > 0) {
      setProductStart(productStart - 1);
    }
  };


  const selectArea = (area) => {
    setActiveArea(area);
    setProcessStart(0);
    setProductStart(0);
  };


  return (
    <section className="waterproof-configurator">

      {/* =================================================
          TOP TOGGLE
      ================================================= */}

      <div className="waterproof-topbar">

        <div className="construction-toggle">

          <button
            className={
              constructionMode === "new"
                ? "selected"
                : ""
            }
            onClick={() =>
              setConstructionMode("new")
            }
          >
            New Construction
          </button>

          <button
            className={
              constructionMode === "repair"
                ? "selected"
                : ""
            }
            onClick={() =>
              setConstructionMode("repair")
            }
          >
            Repairing Home
          </button>

        </div>

      </div>


      {/* =================================================
          MAIN GRID
      ================================================= */}

      <div className="waterproof-config-grid">


        {/* =================================================
            LEFT — 3D HOUSE
        ================================================= */}

        <div className="house-panel">

          <div className="house-panel-heading">
            <span>INTERACTIVE HOME</span>

            <h3>
              Choose the area that needs
              <strong> Waterproofing</strong>
            </h3>
          </div>


          <div className="house-canvas">
  <Canvas
    camera={{
      position: [7, 4.5, 8],
      fov: 42,
      near: 0.1,
      far: 100,
    }}
    dpr={[1, 1.5]}
    gl={{ antialias: true }}
  >
    <ResponsiveHouseCamera />

    <ambientLight intensity={1.4} />

    <directionalLight
      position={[6, 8, 6]}
      intensity={2.4}
    />

    <directionalLight
      position={[-5, 3, -4]}
      intensity={1}
    />

    <Environment preset="city" />

    <House
      activeArea={activeArea}
      setActiveArea={selectArea}
      constructionMode={constructionMode}
    />

    <Rain />

    <OrbitControls
      enablePan={false}
      minDistance={7}
      maxDistance={14}
      minPolarAngle={0.7}
      maxPolarAngle={1.5}
      autoRotate
      autoRotateSpeed={0.45}
    />
  </Canvas>

  <div className="house-control-note">
    Drag to rotate • Scroll to zoom
  </div>
</div>


          <p className="selection-note">
            <FaCheckCircle />
            You can select one area at a time
          </p>

        </div>


        {/* =================================================
            RIGHT — DETAILS
        ================================================= */}

        <div className="waterproof-details">


          {/* TITLE */}

          <div className="details-heading">

            <span>
              HOMGO WATERPROOFING
            </span>

            <h2>
              {current.title}
            </h2>

            <p>
              {current.description}
              <strong> Read More</strong>
            </p>

          </div>


          {/* GRADE */}

          <div className="grade-selector">

            <Grade
              value="gold"
              active={grade === "gold"}
              onClick={() => setGrade("gold")}
              label="Gold Grade"
              emoji="🥇"
            />

            <Grade
              value="silver"
              active={grade === "silver"}
              onClick={() => setGrade("silver")}
              label="Silver Grade"
              emoji="🥈"
            />

            <Grade
              value="normal"
              active={grade === "normal"}
              onClick={() => setGrade("normal")}
              label="Normal Grade"
              emoji="🥉"
            />

          </div>


          {/* PROCESS */}

          <div className="config-section">

            <div className="config-section-header">

              <h3>Process</h3>

              <div>

                <button onClick={prevProcess}>
                  <FaChevronLeft />
                </button>

                <button onClick={nextProcess}>
                  <FaChevronRight />
                </button>

              </div>

            </div>


            <div className="process-row">

              {visibleProcess.map(
                (item, index) => (

                  <div
                    className="process-card"
                    key={`${item.title}-${index}`}
                  >

                    <img
                      src={item.image}
                      alt={item.title}
                    />

                    <p>
                      {item.title}
                    </p>

                  </div>

                )
              )}

            </div>

          </div>


          {/* PRODUCTS */}

          <div className="config-section">

            <div className="config-section-header">

              <h3>Products</h3>

              <div>

                <button onClick={prevProducts}>
                  <FaChevronLeft />
                </button>

                <button onClick={nextProducts}>
                  <FaChevronRight />
                </button>

              </div>

            </div>


            <div className="product-row">

              {visibleProducts.map(
                (item, index) => (

                  <div
                    className="product-card"
                    key={`${item.name}-${index}`}
                  >

                    <ProductVisual
                      type={item.type}
                    />

                    <p>
                      {item.name}
                    </p>

                  </div>

                )
              )}

            </div>

          </div>


          {/* CTA */}

          <a
            href="/book-inspection"
            className="waterproof-book-btn"
          >
            Book Waterproofing Inspection
            <FaChevronRight />
          </a>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   GRADE
========================================================= */

function Grade({
  active,
  onClick,
  label,
  emoji,
}) {
  return (
    <button
      className={`grade-option ${
        active ? "active" : ""
      }`}
      onClick={onClick}
    >

      <span className="grade-radio">
        {active && <i></i>}
      </span>

      <span className="grade-emoji">
        {emoji}
      </span>

      <span>
        {label}
      </span>

    </button>
  );
}


export default WaterproofingConfigurator;