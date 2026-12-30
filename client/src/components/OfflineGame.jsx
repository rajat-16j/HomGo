
import { useEffect, useRef, useState } from "react";
import "./OfflineGame.css";

export default function OfflineGame() {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const WIDTH = 900;
    const HEIGHT = 270;
    const GROUND = 220;
    const ROAD_LANE_Y = GROUND + 28;
    const PAINTER_X = 125;

    const game = {
      frame: 0,
      score: 0,
      speed: 5,
      painterY: 0,
      velocity: 0,
      jumping: false,
      slidingFrames: 0,
      obstacles: [],
      particles: [],
      stars: [],
      clouds: [],
      lastSpawn: 0,
      over: false,
      running: true,
      animationId: null,
      night: false,
      phase: 0,
    };

    // ================= SCENE ELEMENTS =================

    for (let i = 0; i < 85; i++) {
      game.stars.push({
        x: Math.random() * WIDTH,
        y: Math.random() * 160,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.6 + 0.3,
      });
    }

    for (let i = 0; i < 8; i++) {
      game.clouds.push({
        x: Math.random() * WIDTH,
        y: 35 + Math.random() * 65,
        size: 25 + Math.random() * 35,
        speed: 0.15 + Math.random() * 0.2,
      });
    }

    // ================= COLORS =================

    function hexToRgb(hex) {
      const value = hex.replace("#", "");

      return {
        r: parseInt(value.substring(0, 2), 16),
        g: parseInt(value.substring(2, 4), 16),
        b: parseInt(value.substring(4, 6), 16),
      };
    }

    function mixColor(start, end, amount) {
      const a = hexToRgb(start);
      const b = hexToRgb(end);
      const t = Math.max(0, Math.min(1, amount));

      const r = Math.round(a.r + (b.r - a.r) * t);
      const g = Math.round(a.g + (b.g - a.g) * t);
      const blue = Math.round(a.b + (b.b - a.b) * t);

      return `rgb(${r}, ${g}, ${blue})`;
    }

    function smoothStep(value) {
      const t = Math.max(0, Math.min(1, value));
      return t * t * (3 - 2 * t);
    }

    function getPhase() {
      return (game.score % 1600) / 1600;
    }

    function updateTheme() {
      game.phase = getPhase();
      game.night = game.phase >= 0.62;
    }

    // ================= RESET =================

    function resetGame() {
      game.frame = 0;
      game.score = 0;
      game.speed = 5;
      game.painterY = 0;
      game.velocity = 0;
      game.jumping = false;
      game.slidingFrames = 0;
      game.obstacles = [];
      game.particles = [];
      game.lastSpawn = 0;
      game.over = false;
      game.night = false;
      game.phase = 0;

      setScore(0);
      setGameOver(false);
    }

    // ================= JUMP =================

    function jump() {
      if (game.over) {
        resetGame();
        cancelAnimationFrame(game.animationId);
        game.animationId = requestAnimationFrame(animate);
        return;
      }

      if (!game.jumping) {
        game.velocity = -12;
        game.jumping = true;
      }
    }

    function slide() {
      if (game.over) {
        resetGame();
        cancelAnimationFrame(game.animationId);
        game.animationId = requestAnimationFrame(animate);
        return;
      }
      // Give the player enough time to pass the full width of the barrier.
      // Starting a slide also brings the painter down from a jump immediately.
      game.jumping = false;
      game.painterY = 0;
      game.velocity = 0;
      game.slidingFrames = 72;
    }

    // ================= CLOUDS =================

    function drawCloud(x, y, size, opacity) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = "#ffffff";

      ctx.beginPath();
      ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
      ctx.arc(
        x + size * 0.4,
        y - size * 0.2,
        size * 0.55,
        0,
        Math.PI * 2
      );
      ctx.arc(
        x + size * 0.85,
        y,
        size * 0.4,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.restore();
    }

    // ================= BACKGROUND =================

    function drawBackground() {
      const p = game.phase;

      const stages = [
        { at: 0, top: "#ed8b78", bottom: "#ffe0ae" },
        { at: 0.12, top: "#65b5ed", bottom: "#dff4ff" },
        { at: 0.38, top: "#e77c58", bottom: "#ffc18c" },
        { at: 0.62, top: "#182b50", bottom: "#53617d" },
        { at: 1, top: "#182b50", bottom: "#53617d" },
      ];

      let first = stages[0];
      let second = stages[1];

      for (let i = 0; i < stages.length - 1; i++) {
        if (p >= stages[i].at && p <= stages[i + 1].at) {
          first = stages[i];
          second = stages[i + 1];
          break;
        }
      }

      const amount = smoothStep(
        (p - first.at) / (second.at - first.at)
      );

      const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      sky.addColorStop(
        0,
        mixColor(first.top, second.top, amount)
      );
      sky.addColorStop(
        1,
        mixColor(first.bottom, second.bottom, amount)
      );

      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Sun
      if (p < 0.62) {
        const sunProgress = p / 0.62;
        const sunX = 80 + sunProgress * 740;
        const sunY =
          145 - Math.sin(sunProgress * Math.PI) * 100;

        const glow = ctx.createRadialGradient(
          sunX, sunY, 5,
          sunX, sunY, 85
        );

        glow.addColorStop(0, "rgba(255,238,180,0.9)");
        glow.addColorStop(0.35, "rgba(255,195,115,0.35)");
        glow.addColorStop(1, "rgba(255,170,90,0)");

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 85, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff1bc";
        ctx.beginPath();
        ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stars
      const starOpacity = smoothStep((p - 0.52) / 0.10);

      if (starOpacity > 0) {
        game.stars.forEach((star) => {
          ctx.globalAlpha = star.alpha * starOpacity;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(
            star.x,
            star.y,
            star.size,
            star.size
          );
        });

        ctx.globalAlpha = 1;
      }

      // Moon
      if (p >= 0.52) {
        const moonOpacity = smoothStep((p - 0.52) / 0.10);

        ctx.save();
        ctx.globalAlpha = moonOpacity;
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 20;
        ctx.fillStyle = "#f2f3eb";

        ctx.beginPath();
        ctx.arc(790, 65, 23, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#c9d2df";

        ctx.beginPath();
        ctx.arc(782, 58, 4, 0, Math.PI * 2);
        ctx.arc(799, 72, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // Clouds
      game.clouds.forEach((cloud) => {
        cloud.x -= cloud.speed;

        if (cloud.x < -100) {
          cloud.x = WIDTH + 100;
        }

        drawCloud(
          cloud.x,
          cloud.y,
          cloud.size,
          p > 0.68 ? 0.12 : 0.65
        );
      });

      // Distant mountain ranges for a more natural landscape.
      const nightScene = p >= 0.62;
      ctx.fillStyle = nightScene ? "#34465d" : "#9aa9a0";
      ctx.beginPath();
      ctx.moveTo(0, 176);
      ctx.lineTo(95, 92);
      ctx.lineTo(158, 151);
      ctx.lineTo(250, 76);
      ctx.lineTo(330, 154);
      ctx.lineTo(430, 88);
      ctx.lineTo(525, 157);
      ctx.lineTo(630, 83);
      ctx.lineTo(720, 150);
      ctx.lineTo(810, 94);
      ctx.lineTo(900, 164);
      ctx.lineTo(900, 220);
      ctx.lineTo(0, 220);
      ctx.closePath();
      ctx.fill();

      // Sunlit mountain faces / snow and rock highlights.
      ctx.fillStyle = nightScene ? "rgba(175,190,205,0.12)" : "rgba(238,239,224,0.42)";
      ctx.beginPath();
      ctx.moveTo(95, 92);
      ctx.lineTo(122, 126);
      ctx.lineTo(145, 115);
      ctx.lineTo(158, 151);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(250, 76);
      ctx.lineTo(286, 119);
      ctx.lineTo(309, 111);
      ctx.lineTo(330, 154);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(630, 83);
      ctx.lineTo(668, 125);
      ctx.lineTo(694, 114);
      ctx.lineTo(720, 150);
      ctx.closePath();
      ctx.fill();

      // Hills
      ctx.fillStyle = p >= 0.62 ? "#25384e" : "#789184";

      ctx.beginPath();
      ctx.moveTo(0, 188);
      ctx.quadraticCurveTo(150, 110, 310, 185);
      ctx.quadraticCurveTo(470, 125, 630, 185);
      ctx.quadraticCurveTo(780, 115, 900, 185);
      ctx.lineTo(900, HEIGHT);
      ctx.lineTo(0, HEIGHT);
      ctx.fill();

      // Natural-looking trees with trunks, layered foliage and small shrubs.
      for (let i = 0; i < 12; i++) {
        const x = i * 85 + 20;
        const y = 190 + (i % 3) * 4;
        const treeColor = p >= 0.62 ? "#203b3c" : (i % 2 ? "#3e7056" : "#527d5c");

        ctx.fillStyle = p >= 0.62 ? "#263b3c" : "#65533d";
        ctx.fillRect(x, y - 25, 5, 29);

        ctx.fillStyle = treeColor;
        ctx.beginPath();
        ctx.ellipse(x + 1, y - 35, 10, 17, -0.18, 0, Math.PI * 2);
        ctx.ellipse(x - 7, y - 28, 9, 13, 0.35, 0, Math.PI * 2);
        ctx.ellipse(x + 9, y - 27, 9, 13, -0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p >= 0.62 ? "rgba(20,35,38,0.35)" : "rgba(30,70,45,0.22)";
        ctx.beginPath();
        ctx.ellipse(x + 2, y - 39, 5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 20; i++) {
        const bx = (i * 53 + 17) % WIDTH;
        const by = 197 + (i % 4) * 3;
        ctx.fillStyle = p >= 0.62 ? "#203b3c" : "#547a55";
        ctx.beginPath();
        ctx.ellipse(bx, by, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      drawHouse(p);

      // HomGo watermark
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "bold 108px Arial";
      ctx.fillStyle = p >= 0.62
        ? "rgba(255,255,255,0.07)"
        : "rgba(30,55,80,0.09)";

      ctx.fillText("HomGo", 450, 140);
      ctx.restore();
    }

    // ================= HOUSE =================

    function drawHouse(p) {
      const night = p >= 0.62;

      ctx.save();

      ctx.fillStyle = night ? "#26364b" : "#e2e1db";
      ctx.fillRect(650, 132, 200, 88);

      ctx.fillStyle = night ? "#18283e" : "#777d83";
      ctx.fillRect(630, 125, 230, 9);

      ctx.fillStyle = night ? "#34445a" : "#f4f0e8";
      ctx.fillRect(690, 100, 125, 32);

      ctx.fillStyle = night ? "#ffd58a" : "#91b9d0";
      ctx.fillRect(670, 153, 42, 40);
      ctx.fillRect(733, 153, 43, 40);
      ctx.fillRect(790, 153, 35, 40);

      ctx.strokeStyle = night ? "#e6e9ef" : "#ffffff";
      ctx.lineWidth = 3;
      ctx.strokeRect(670, 153, 42, 40);
      ctx.strokeRect(733, 153, 43, 40);
      ctx.strokeRect(790, 153, 35, 40);

      if (night) {
        ctx.fillStyle = "rgba(255,210,130,0.25)";
        ctx.fillRect(670, 153, 42, 40);
        ctx.fillRect(733, 153, 43, 40);
      }

      // Scaffolding
      ctx.strokeStyle = night ? "#a8b4c2" : "#6d747a";
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(590, 220);
      ctx.lineTo(590, 145);
      ctx.lineTo(655, 145);
      ctx.lineTo(655, 220);
      ctx.moveTo(580, 160);
      ctx.lineTo(665, 160);
      ctx.moveTo(580, 185);
      ctx.lineTo(665, 185);
      ctx.moveTo(590, 145);
      ctx.lineTo(655, 185);
      ctx.moveTo(655, 145);
      ctx.lineTo(590, 185);
      ctx.stroke();

      ctx.restore();
    }

    // ================= GROUND =================

    function drawGround() {
      const road = ctx.createLinearGradient(
        0, GROUND, 0, HEIGHT
      );

      road.addColorStop(
        0,
        game.night ? "#344052" : "#a6a39c"
      );
      road.addColorStop(
        1,
        game.night ? "#17202c" : "#66635e"
      );

      ctx.fillStyle = road;
      ctx.fillRect(0, GROUND, WIDTH, HEIGHT - GROUND);

      ctx.strokeStyle = game.night ? "#d9e1ec" : "#555555";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(0, GROUND);
      ctx.lineTo(WIDTH, GROUND);
      ctx.stroke();

      ctx.fillStyle = game.night ? "#d9e1ec" : "#ffffff";

      for (let i = 0; i < WIDTH; i += 45) {
        const offset = (game.frame * game.speed) % 45;

        ctx.fillRect(
          i - offset,
          GROUND + 28,
          20,
          2
        );
      }
    }

    // ================= REALISTIC RUNNING PAINTER =================

    function drawPainter(x, y) {
      // Running speed is linked to game speed.
      // Starts slowly and accelerates as obstacles become faster.
      const runRate = 0.13 + (game.speed - 5) * 0.035;
      const t = game.frame * runRate;

      const isSliding = game.slidingFrames > 0 && !game.jumping;
      const slideProgress = isSliding
        ? Math.min(1, (72 - game.slidingFrames) / 10, game.slidingFrames / 10)
        : 0;

      // Running gait changes into a tucked, action-style slide pose.
      const legSwing = isSliding
        ? 0
        : Math.sin(t) * 19;
      const oppositeLeg = isSliding
        ? 0
        : Math.sin(t + Math.PI) * 19;

      const armSwing = isSliding ? -0.25 : Math.sin(t + Math.PI) * 0.75;
      const oppositeArm = isSliding ? 0.2 : Math.sin(t) * 0.65;

      const bodyBounce = Math.abs(Math.sin(t)) * (
        2.2 + (game.speed - 5) * 0.18
      );

      const shirt = "#55a7e8";
      const shirtShadow = "#2679bd";
      const pants = "#f4f4ef";
      const skin = "#bd805e";
      const hair = "#29231f";
      const shoe = "#292d32";

      ctx.save();
      if (isSliding) {
        // Keep the head and chest upright. Only a small forward lean comes
        // from the torso; the legs extend forward to create the sliding pose.
        ctx.translate(x + 2, y + 8);
        ctx.rotate(0.10);
      } else if (game.over) {
        ctx.translate(x + 12, y + 18);
        ctx.rotate(0.95);
        ctx.scale(1.08, 1.08);
      } else {
        ctx.translate(x, y - bodyBounce);
        ctx.rotate(-0.035 + Math.sin(t) * 0.025);
        ctx.scale(1.12, 1.12);
      }

      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(0, 51, 28, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Back leg: tucked and bent during the slide, rather than swinging.
      const backKneeX = isSliding ? 10 : -8 + oppositeLeg * 0.55;
      const backKneeY = isSliding ? 37 : 35 - Math.max(0, oppositeLeg) * 0.25;
      const backFootX = isSliding ? 31 : -12 + oppositeLeg;
      const backFootY = isSliding ? 43 : 48 - Math.max(0, oppositeLeg) * 0.35;

      ctx.strokeStyle = "#d9d9d3";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.moveTo(-5, 23);
      ctx.lineTo(backKneeX, backKneeY);
      ctx.lineTo(backFootX, backFootY);
      ctx.stroke();

      // Back shoe
      ctx.fillStyle = shoe;
      ctx.beginPath();
      ctx.ellipse(
        backFootX - 5,
        backFootY + 2,
        12,
        5,
        -0.15,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Front leg: extend the shin and shoe forward, close to the ground.
      const frontKneeX = isSliding ? 27 : 8 + legSwing * 0.55;
      const frontKneeY = isSliding ? 34 : 35 - Math.max(0, legSwing) * 0.25;
      const frontFootX = isSliding ? 61 : 12 + legSwing;
      const frontFootY = isSliding ? 43 : 48 - Math.max(0, legSwing) * 0.35;

      ctx.strokeStyle = pants;
      ctx.lineWidth = 12;

      ctx.beginPath();
      ctx.moveTo(5, 23);
      ctx.lineTo(frontKneeX, frontKneeY);
      ctx.lineTo(frontFootX, frontFootY);
      ctx.stroke();

      // Trouser folds
      ctx.strokeStyle = "#d2d4d5";
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.moveTo(frontKneeX - 3, frontKneeY);
      ctx.lineTo(frontKneeX + 3, frontKneeY + 3);
      ctx.stroke();

      // Front shoe
      ctx.fillStyle = shoe;
      ctx.beginPath();
      ctx.ellipse(
        frontFootX + 5,
        frontFootY + 2,
        13,
        5,
        0.1,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Shoe sole
      ctx.strokeStyle = "#111820";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(frontFootX - 5, frontFootY + 6);
      ctx.lineTo(frontFootX + 15, frontFootY + 6);
      ctx.stroke();

      // Keep the slide legs exactly as they are. Only rotate the upper body
      // slightly backward around the hips to create a controlled low slide.
      if (isSliding) {
        ctx.save();
        ctx.translate(0, 23);
        ctx.rotate(-0.18);
        ctx.translate(0, -23);
      }

      // Neck
      ctx.fillStyle = skin;
      ctx.fillRect(-5, -14, 10, 12);

      // T-shirt shadow
      ctx.fillStyle = shirtShadow;
      ctx.beginPath();
      ctx.roundRect(-15, -9, 30, 37, 7);
      ctx.fill();

      // Blue T-shirt
      const shirtGradient = ctx.createLinearGradient(
        -15, -10, 15, 28
      );

      shirtGradient.addColorStop(0, "#80c4f3");
      shirtGradient.addColorStop(0.5, shirt);
      shirtGradient.addColorStop(1, "#2679bd");

      ctx.fillStyle = shirtGradient;
      ctx.beginPath();
      ctx.roundRect(-13, -10, 26, 37, 6);
      ctx.fill();

      // Shirt collar
      ctx.strokeStyle = "#d7ecfa";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(0, -9, 6, 0.15, Math.PI - 0.15);
      ctx.stroke();

      // Clear, centered HomGo chest logo with a light outline for contrast.
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 6.2px Arial";
      ctx.lineJoin = "round";
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "rgba(8,48,86,0.85)";
      ctx.strokeText("HomGo", 0, 5);
      ctx.fillStyle = "#ffffff";
      ctx.fillText("HomGo", 0, 5);

      // Small blue underline makes the brand mark distinct on the shirt.
      ctx.strokeStyle = "#bfe5ff";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-9, 11);
      ctx.lineTo(9, 11);
      ctx.stroke();
      ctx.restore();

      // Shirt sleeves
      ctx.fillStyle = "#2679bd";
      ctx.fillRect(-15, -4, 5, 10);
      ctx.fillRect(10, -4, 5, 10);

      // Tool belt
      ctx.fillStyle = "#80502e";
      ctx.fillRect(-14, 23, 28, 5);

      // Tool pouch
      ctx.fillStyle = "#a66c3d";
      ctx.beginPath();
      ctx.roundRect(-16, 20, 9, 12, 2);
      ctx.fill();

      ctx.fillStyle = "#247BC1";
      ctx.fillRect(-14, 22, 5, 5);

      // Head
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(0, -23, 12, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ear
      ctx.beginPath();
      ctx.arc(-11, -22, 3, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, -29, 12, Math.PI, Math.PI * 2);
      ctx.fill();

      // Beard
      ctx.beginPath();
      ctx.moveTo(-8, -19);
      ctx.quadraticCurveTo(-12, -5, 0, -7);
      ctx.quadraticCurveTo(12, -5, 8, -19);
      ctx.quadraticCurveTo(0, -12, -8, -19);
      ctx.fill();

      // Eye
      ctx.fillStyle = "#171717";
      ctx.beginPath();
      ctx.arc(5, -25, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Nose
      ctx.strokeStyle = "#945e48";
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(8, -23);
      ctx.lineTo(11, -21);
      ctx.stroke();

      // Painter cap
      ctx.fillStyle = "#f4f4ef";
      ctx.beginPath();
      ctx.ellipse(0, -36, 13, 6, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.fillRect(-12, -38, 24, 5);

      ctx.fillStyle = "#d2d6dc";
      ctx.fillRect(-5, -41, 10, 2);

      // Brush-holding arm: shoulder and elbow
      const elbowX = isSliding ? 23 : 19 + armSwing * 5;
      const elbowY = isSliding ? -11 : -3 + armSwing * 4;

      ctx.strokeStyle = shirt;
      ctx.lineWidth = 9;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(11, -3);
      ctx.lineTo(elbowX, elbowY);
      ctx.stroke();

      // Forearm
      ctx.strokeStyle = skin;
      ctx.lineWidth = 7;

      ctx.beginPath();
      ctx.moveTo(elbowX, elbowY);
      ctx.lineTo(
        isSliding ? 35 : 29,
        isSliding ? -19 : -15 + armSwing * 4
      );
      ctx.stroke();

      // Hand
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(
        isSliding ? 35 : 29,
        isSliding ? -19 : -15 + armSwing * 4,
        4, 0, Math.PI * 2
      );
      ctx.fill();

      // Paintbrush
      ctx.save();
      ctx.translate(
        isSliding ? 35 : 29,
        isSliding ? -19 : -15 + armSwing * 4
      );
      ctx.rotate(-0.45 + armSwing * 0.3);

      ctx.strokeStyle = "#85532e";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(24, -12);
      ctx.stroke();

      // Ferrule
      ctx.fillStyle = "#c3c9d0";
      ctx.fillRect(20, -17, 8, 9);

      // Blue bristles
      ctx.fillStyle = "#247BC1";

      ctx.beginPath();
      ctx.moveTo(25, -18);
      ctx.lineTo(38, -23);
      ctx.lineTo(38, -10);
      ctx.lineTo(26, -10);
      ctx.closePath();
      ctx.fill();

      // Paint drop
      ctx.fillStyle = "#247BC1";
      ctx.beginPath();
      ctx.arc(37, -7, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Other arm moving naturally behind body
      ctx.strokeStyle = shirtShadow;
      ctx.lineWidth = 8;

      ctx.beginPath();
      ctx.moveTo(-10, -3);
      ctx.lineTo(
        isSliding ? -20 : -19 + oppositeArm * 8,
        isSliding ? 3 : 9 + oppositeArm * 5
      );
      ctx.stroke();

      ctx.strokeStyle = skin;
      ctx.lineWidth = 6;

      ctx.beginPath();
      ctx.moveTo(-19 + oppositeArm * 8, 9 + oppositeArm * 5);
      ctx.lineTo(
        isSliding ? -30 : -22 + oppositeArm * 12,
        isSliding ? 10 : 18 + oppositeArm * 5
      );
      ctx.stroke();

      if (isSliding) ctx.restore();
      ctx.restore();
    }

    // ================= BUCKET =================

    function drawBucket(x, y, scale = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.beginPath();
      ctx.ellipse(17, 35, 21, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      const metal = ctx.createLinearGradient(0, 0, 35, 0);
      metal.addColorStop(0, "#9da5ad");
      metal.addColorStop(0.5, "#f5f5f2");
      metal.addColorStop(1, "#8b939d");

      ctx.fillStyle = metal;
      ctx.beginPath();
      ctx.roundRect(0, 2, 35, 32, 4);
      ctx.fill();

      ctx.fillStyle = "#247BC1";
      ctx.fillRect(0, 2, 35, 6);

      ctx.strokeStyle = "#727b86";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(17, 4, 20, Math.PI, 0);
      ctx.stroke();

      ctx.fillStyle = "#247BC1";
      ctx.font = "bold 7px Arial";
      ctx.textAlign = "center";
      ctx.fillText("HomGo", 17, 22);

      ctx.restore();
    }

    // ================= GROUND OBSTACLES =================

    function drawGroundObstacle(item) {
      ctx.save();

      if (item.type === "bucket") {
        drawBucket(item.x, ROAD_LANE_Y - 34, 1);

      } else if (item.type === "wall") {
        ctx.fillStyle = "#d8c8a9";
        ctx.beginPath();
        ctx.roundRect(item.x, ROAD_LANE_Y - 40, 42, 40, 8);
        ctx.fill();

        ctx.fillStyle = "#8c7659";
        ctx.font = "bold 7px Arial";
        ctx.textAlign = "center";
        ctx.fillText("WALL PUTTY", item.x + 21, ROAD_LANE_Y - 20);

        ctx.fillStyle = "#247BC1";
        ctx.fillRect(item.x + 5, ROAD_LANE_Y - 12, 32, 3);

      } else {
        ctx.strokeStyle = "#a9b2bd";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";

        ctx.beginPath();

        ctx.moveTo(item.x, ROAD_LANE_Y);
        ctx.lineTo(item.x + 12, ROAD_LANE_Y - 65);

        ctx.moveTo(item.x + 30, ROAD_LANE_Y);
        ctx.lineTo(item.x + 18, ROAD_LANE_Y - 65);

        for (let i = 1; i < 5; i++) {
          ctx.moveTo(item.x + i * 3, ROAD_LANE_Y - i * 13);
          ctx.lineTo(item.x + 10 + i * 3, ROAD_LANE_Y - i * 13);
        }

        ctx.stroke();
      }

      ctx.restore();
    }

    function drawSlideObstacle(item) {
      ctx.save();

      // Raised overhead barrier: enough clearance for the painter to slide underneath.
      const beamY = ROAD_LANE_Y - 91;
      const beamHeight = 17;

      // Strong side supports.
      const postGradient = ctx.createLinearGradient(item.x, 0, item.x + 9, 0);
      postGradient.addColorStop(0, "#303b46");
      postGradient.addColorStop(0.5, "#aeb8c2");
      postGradient.addColorStop(1, "#45515e");
      ctx.fillStyle = postGradient;
      ctx.fillRect(item.x + 5, beamY + beamHeight, 8, ROAD_LANE_Y - (beamY + beamHeight));
      ctx.fillRect(item.x + 59, beamY + beamHeight, 8, ROAD_LANE_Y - (beamY + beamHeight));

      // Hazard-striped top beam.
      ctx.fillStyle = "#303b46";
      ctx.fillRect(item.x, beamY, 72, beamHeight);
      ctx.save();
      ctx.beginPath();
      ctx.rect(item.x + 2, beamY + 2, 68, beamHeight - 4);
      ctx.clip();
      ctx.fillStyle = "#f6bd35";
      for (let stripe = -18; stripe < 90; stripe += 20) {
        ctx.beginPath();
        ctx.moveTo(item.x + stripe, beamY + beamHeight - 2);
        ctx.lineTo(item.x + stripe + 10, beamY + 2);
        ctx.lineTo(item.x + stripe + 17, beamY + 2);
        ctx.lineTo(item.x + stripe + 7, beamY + beamHeight - 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Metal feet and HomGo blue marker.
      ctx.fillStyle = "#252f39";
      ctx.fillRect(item.x, ROAD_LANE_Y - 5, 18, 5);
      ctx.fillRect(item.x + 54, ROAD_LANE_Y - 5, 18, 5);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 6px Arial";
      ctx.textAlign = "center";
      ctx.fillText("SLIDE", item.x + 36, beamY + 12);

      ctx.restore();
    }

    // ================= FLYING OBSTACLES =================

    function drawFlyingObstacle(item) {
      ctx.save();

      if (item.type === "flyingBucket") {
        drawBucket(item.x, item.y, 0.85);

      } else {
        ctx.translate(item.x + 18, item.y + 12);
        ctx.rotate(-0.5);

        // Handle
        ctx.strokeStyle = "#a3aab3";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(15, 0);
        ctx.lineTo(15, 12);
        ctx.stroke();

        // Roller
        const roller = ctx.createLinearGradient(0, -7, 0, 7);
        roller.addColorStop(0, "#f4a22c");
        roller.addColorStop(0.5, "#ffd16b");
        roller.addColorStop(1, "#d77a18");

        ctx.fillStyle = roller;
        ctx.beginPath();
        ctx.roundRect(-20, -7, 22, 14, 5);
        ctx.fill();

        ctx.fillStyle = "#247BC1";
        ctx.beginPath();
        ctx.arc(-15, 10, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // ================= PARTICLES =================

    function createPaintSplash(x, y) {
      for (let i = 0; i < 14; i++) {
        game.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 5,
          vy: (Math.random() - 0.5) * 5,
          life: 22,
        });
      }
    }

    function drawParticles() {
      game.particles.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life--;

        ctx.fillStyle = "#247BC1";
        ctx.globalAlpha = Math.max(0, particle.life / 22);

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;

      game.particles = game.particles.filter(
        (particle) => particle.life > 0
      );
    }

    // ================= COLLISION =================

    function checkCollision(item, painterTop) {
      let playerLeft = PAINTER_X - 25;
      let playerRight = PAINTER_X + 50;
      let playerTop = painterTop - 33;
      let playerBottom = painterTop + 50;

      if (item.type === "slide") {
        const isSliding = game.slidingFrames > 0;
        // The barrier is cleared while sliding; collision applies only if the
        // player reaches its horizontal span without activating the slide.
        const overlapsBarrier =
          PAINTER_X + 34 > item.x &&
          PAINTER_X - 30 < item.x + 72;
        return overlapsBarrier && !isSliding;
      }

      let obstacleLeft = item.x;
      let obstacleRight;
      let obstacleTop;
      let obstacleBottom;

      if (item.type === "flyingBucket") {
        obstacleRight = item.x + 30;
        obstacleTop = item.y - 8;
        obstacleBottom = item.y + 35;

      } else if (item.type === "flyingBrush") {
        obstacleLeft = item.x - 5;
        obstacleRight = item.x + 48;
        obstacleTop = item.y - 5;
        obstacleBottom = item.y + 30;

      } else {
        playerLeft = PAINTER_X - 15;
        playerRight = PAINTER_X + 22;
        playerTop = painterTop;
        playerBottom = painterTop + 47;

        if (item.type === "wall") {
          obstacleTop = ROAD_LANE_Y - 40;
          obstacleBottom = ROAD_LANE_Y;
          obstacleRight = item.x + 42;

        } else if (item.type === "bucket") {
          obstacleTop = ROAD_LANE_Y - 34;
          obstacleBottom = ROAD_LANE_Y;
          obstacleRight = item.x + 35;

        } else {
          obstacleTop = ROAD_LANE_Y - 65;
          obstacleBottom = ROAD_LANE_Y;
          obstacleRight = item.x + 30;
        }
      }

      return (
        playerRight > obstacleLeft &&
        playerLeft < obstacleRight &&
        playerBottom > obstacleTop &&
        playerTop < obstacleBottom
      );
    }

    // ================= GAME OVER =================

    function endGame() {
      if (game.over) return;

      game.over = true;
      setGameOver(true);
    }

    function drawGameOver() {
      // Keep the painter visible in a tilted fall pose after a collision.
      drawPainter(PAINTER_X, ROAD_LANE_Y - 48);

      ctx.fillStyle = "rgba(10,18,30,0.68)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 38px Arial";
      ctx.fillText("GAME OVER", 450, 105);

      ctx.font = "bold 19px Arial";
      ctx.fillText(`FINAL SCORE: ${game.score}`, 450, 145);

      ctx.fillStyle = "#55aaff";
      ctx.font = "bold 15px Arial";
      ctx.fillText(
        "PRESS SPACE OR CLICK TO RESTART",
        450,
        185
      );
    }

    // ================= HUD =================

    function drawHUD() {
      ctx.save();

      ctx.fillStyle = game.night ? "#ffffff" : "#172331";
      ctx.textAlign = "right";

      ctx.font = "bold 16px Arial";
      ctx.fillText(`SCORE: ${game.score}`, 870, 25);

      ctx.font = "12px Arial";
      ctx.fillText(`SPEED: ${game.speed.toFixed(1)}`, 870, 44);

      ctx.textAlign = "left";
      ctx.font = "bold 13px Arial";

      let label = "SUNRISE";

      if (game.phase >= 0.12 && game.phase < 0.38) label = "DAY";
      if (game.phase >= 0.38 && game.phase < 0.62) label = "SUNSET";
      if (game.phase >= 0.62) label = "NIGHT";

      ctx.fillText(label, 25, 25);

      ctx.restore();
    }

    // ================= SPAWN OBSTACLES =================

    function spawnObstacle() {
      const roll = Math.random();
      const isSlide = roll >= 0.62 && roll < 0.84;
      const isFlying = roll < 0.35;

      if (isSlide) {
        game.obstacles.push({
          x: WIDTH + 20,
          type: "slide",
          passed: false,
          scored: false,
        });
      } else if (isFlying) {
        const type = Math.random() < 0.5
          ? "flyingBucket"
          : "flyingBrush";

        game.obstacles.push({
          x: WIDTH + 20,
          y: type === "flyingBucket" ? 20 : 25,
          type,
          passed: false,
          scored: false,
        });

      } else {
        const types = ["wall", "bucket", "ladder"];

        game.obstacles.push({
          x: WIDTH + 20,
          type: types[
            Math.floor(Math.random() * types.length)
          ],
          passed: false,
          scored: false,
        });
      }
    }

    // ================= MAIN GAME LOOP =================

    function draw() {
      if (game.over) {
        drawGameOver();
        return;
      }

      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      updateTheme();
      drawBackground();
      drawGround();
      drawHUD();

      // Slide timer. 72 frames gives enough clearance even at high speed.
      if (game.slidingFrames > 0) game.slidingFrames--;

      // Painter physics
      game.painterY += game.velocity;
      game.velocity += 0.65;

      if (game.painterY >= 0) {
        game.painterY = 0;
        game.velocity = 0;
        game.jumping = false;
      }

      const painterTop = ROAD_LANE_Y - 48 + game.painterY;

      // Obstacles spawn faster as game speed increases
      const spawnInterval = Math.max(
        48,
        105 - (game.speed - 5) * 8
      );

      if (game.frame - game.lastSpawn > spawnInterval) {
        spawnObstacle();
        game.lastSpawn = game.frame;
      }

      // Move and check obstacles
      game.obstacles.forEach((item) => {
        if (game.over) return;

        item.x -= game.speed;

        // Check collision with every obstacle,
        // including flying obstacles during jumps.
        if (checkCollision(item, painterTop)) {
          endGame();
          return;
        }

        const obstacleWidth =
          item.type === "flyingBrush" ? 48 :
          item.type === "flyingBucket" ? 30 :
          item.type === "bucket" ? 35 :
          item.type === "wall" ? 42 :
          item.type === "slide" ? 72 : 30;

        // Score when obstacle passes
        if (
          !item.scored &&
          item.x + obstacleWidth < PAINTER_X - 15
        ) {
          item.scored = true;
          item.passed = true;

          game.score += 10;
          setScore(game.score);

          // Increase speed after every obstacle
          game.speed = Math.min(
            game.speed + 0.35,
            13
          );

          createPaintSplash(PAINTER_X, ROAD_LANE_Y - 25);
        }

        if (item.type === "flyingBucket" || item.type === "flyingBrush") {
          drawFlyingObstacle(item);
        } else if (item.type === "slide") {
          drawSlideObstacle(item);
        } else {
          drawGroundObstacle(item);
        }
      });

      game.obstacles = game.obstacles.filter(
        (item) => item.x > -100
      );

      drawParticles();

      // Painter animation uses the current game speed
      drawPainter(PAINTER_X, painterTop);

      if (game.over) {
        drawGameOver();
        return;
      }

      game.frame++;
    }

    // ================= ANIMATION =================

    function animate() {
      if (!game.running) return;

      draw();

      if (!game.over && game.running) {
        game.animationId = requestAnimationFrame(animate);
      }
    }

    // ================= KEYBOARD =================

    function handleKeyDown(e) {
      if (e.code === "ArrowDown") {
        e.preventDefault();
        if (!e.repeat) slide();
        return;
      }

      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (!e.repeat) jump();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    game.animationId = requestAnimationFrame(animate);

    return () => {
      game.running = false;
      cancelAnimationFrame(game.animationId);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // ================= POINTER / TOUCH CONTROLS =================

  const pointerStartRef = useRef(null);

  // Pointer events cover touch, pen and mouse. Capture the pointer so a swipe
  // still completes even if the finger moves outside the canvas/container.
  function handlePointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (_) {
      // Pointer capture is not available in a few older embedded browsers.
    }
  }

  function handlePointerUp(e) {
    e.preventDefault();
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const deltaY = e.clientY - start.y;
    const deltaX = e.clientX - start.x;
    const verticalSwipe = Math.abs(deltaY) > Math.abs(deltaX) * 1.15;

    // Swipe up = jump. Swipe down = slide. A short tap = jump/restart.
    if (verticalSwipe && deltaY <= -24) {
      window.dispatchEvent(new KeyboardEvent("keydown", {
        code: "ArrowUp",
        bubbles: true,
      }));
    } else if (verticalSwipe && deltaY >= 24) {
      window.dispatchEvent(new KeyboardEvent("keydown", {
        code: "ArrowDown",
        bubbles: true,
      }));
    } else if (Math.abs(deltaY) < 14 && Math.abs(deltaX) < 14) {
      window.dispatchEvent(new KeyboardEvent("keydown", {
        code: "Space",
        bubbles: true,
      }));
    }
  }

  function handlePointerCancel() {
    pointerStartRef.current = null;
  }

  const isNight = (score % 1600) >= 992;

  return (
    <main
      className={`homgo-offline ${
        isNight ? "homgo-night" : "homgo-day"
      }`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      style={{ touchAction: "none" }}
    >
      <section className="homgo-game-container">
        <canvas
          ref={canvasRef}
          width="900"
          height="270"
          aria-label="HomGo painter offline running game"
        />

        <p className="homgo-game-controls">
          SPACE / ↑ / TAP OR SWIPE UP: JUMP  •  ↓ / SWIPE DOWN: SLIDE
        </p>
      </section>

      <section className="homgo-offline-message">
        <h2>YOU ARE OFFLINE</h2>

        <p>
          Jump over obstacles and slide under the low barriers!
        </p>

        <div className="homgo-score-display">
          SCORE: {score}
        </div>

        <span className="homgo-theme-label">
          {isNight ? "NIGHT MODE" : "DAY MODE"}
        </span>

        {gameOver ? (
          <span className="homgo-game-over">
            Game Over! Tap, press SPACE or swipe to restart.
          </span>
        ) : (
          <span>
            Waiting for connection...
          </span>
        )}
      </section>
    </main>
  );
}