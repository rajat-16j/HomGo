
import { useEffect, useRef, useState } from "react";
import "./OfflineGame.css";

export default function OfflineGame() {
  const canvasRef = useRef(null);

  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isNight, setIsNight] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const WIDTH = 900;
    const HEIGHT = 270;
    const GROUND = 220;
    const PAINTER_X = 125;

    const game = {
      frame: 0,
      score: 0,
      speed: 5,
      painterY: 0,
      velocity: 0,
      jumping: false,
      obstacles: [],
      particles: [],
      stars: [],
      lastSpawn: 0,
      over: false,
      running: true,
      animationId: null,
      night: false,
    };

    // ================= STARS =================

    for (let i = 0; i < 65; i++) {
      game.stars.push({
        x: Math.random() * WIDTH,
        y: Math.random() * 150,
        size: Math.random() * 2 + 1,
      });
    }

    // ================= RESET GAME =================

    function resetGame() {
      game.frame = 0;
      game.score = 0;
      game.speed = 5;
      game.painterY = 0;
      game.velocity = 0;
      game.jumping = false;
      game.obstacles = [];
      game.particles = [];
      game.lastSpawn = 0;
      game.over = false;
      game.night = false;

      setScore(0);
      setGameOver(false);
      setIsNight(false);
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

    // ================= PAINTER =================

    function drawPainter(x, y) {
      const running = Math.sin(game.frame * 0.25);

      ctx.save();
      ctx.translate(x, y);

      // Legs
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(-5, 25);
      ctx.lineTo(-10 + running * 8, 42);
      ctx.lineTo(-19 + running * 8, 47);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(5, 25);
      ctx.lineTo(12 - running * 8, 42);
      ctx.lineTo(20 - running * 8, 47);
      ctx.stroke();

      // Shoes
      ctx.fillStyle = "#111";
      ctx.fillRect(-24 + running * 8, 45, 14, 5);
      ctx.fillRect(14 - running * 8, 45, 14, 5);

      // Body
      ctx.fillStyle = "#111";
      ctx.fillRect(-12, -4, 24, 32);

      // Overalls
      ctx.fillStyle = "#fff";
      ctx.fillRect(-8, 5, 16, 15);
      ctx.fillRect(-9, -3, 4, 13);
      ctx.fillRect(5, -3, 4, 13);

      // Head
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(0, -17, 11, 0, Math.PI * 2);
      ctx.fill();

      // Face
      ctx.fillStyle = "#fff";
      ctx.fillRect(4, -19, 3, 3);

      // Cap
      ctx.fillStyle = "#111";
      ctx.fillRect(-12, -28, 24, 5);
      ctx.fillRect(-7, -33, 15, 6);

      // Arm
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 5;

      ctx.beginPath();
      ctx.moveTo(9, 2);
      ctx.lineTo(21, -5);
      ctx.stroke();

      // Paintbrush
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(21, -5);
      ctx.lineTo(42, -17);
      ctx.stroke();

      ctx.fillStyle = "#247BC1";
      ctx.fillRect(39, -21, 8, 8);

      ctx.restore();
    }

    // ================= GROUND OBSTACLES =================

    function drawGroundObstacle(item) {
      ctx.save();

      ctx.fillStyle = item.passed ? "#247BC1" : "#111";
      ctx.strokeStyle = item.passed ? "#247BC1" : "#111";

      if (item.type === "wall") {
        ctx.fillRect(item.x, GROUND - 50, 36, 50);

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(item.x, GROUND - 25);
        ctx.lineTo(item.x + 36, GROUND - 25);
        ctx.stroke();

      } else if (item.type === "bucket") {
        ctx.fillRect(item.x, GROUND - 30, 34, 30);

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;

        ctx.strokeRect(item.x + 3, GROUND - 27, 28, 23);

      } else {
        // Ladder
        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.moveTo(item.x, GROUND);
        ctx.lineTo(item.x + 12, GROUND - 65);

        ctx.moveTo(item.x + 30, GROUND);
        ctx.lineTo(item.x + 18, GROUND - 65);

        for (let i = 1; i < 5; i++) {
          ctx.moveTo(
            item.x + i * 3,
            GROUND - i * 13
          );

          ctx.lineTo(
            item.x + 10 + i * 3,
            GROUND - i * 13
          );
        }

        ctx.stroke();
      }

      ctx.restore();
    }

    // ================= FLYING OBSTACLES =================

    function drawFlyingObstacle(item) {
      ctx.save();

      const color = item.passed ? "#247BC1" : "#111";

      ctx.fillStyle = color;
      ctx.strokeStyle = color;

      if (item.type === "flyingBucket") {
        // Flying paint bucket
        ctx.fillRect(item.x, item.y, 30, 24);

        ctx.lineWidth = 2;
        ctx.strokeStyle = item.passed ? "#fff" : "#fff";

        ctx.beginPath();
        ctx.arc(
          item.x + 15,
          item.y,
          10,
          Math.PI,
          0
        );
        ctx.stroke();

        ctx.fillStyle = item.passed ? "#fff" : "#fff";
        ctx.fillRect(item.x + 9, item.y + 8, 12, 3);

      } else {
        // Flying paintbrush
        ctx.translate(item.x + 18, item.y + 12);
        ctx.rotate(-0.5);

        ctx.strokeStyle = color;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();

        // Brush tip
        ctx.fillStyle = "#247BC1";

        ctx.beginPath();
        ctx.moveTo(18, -5);
        ctx.lineTo(29, 0);
        ctx.lineTo(18, 5);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    // ================= PAINT PARTICLES =================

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
      game.particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        ctx.fillStyle = "#247BC1";
        ctx.fillRect(p.x, p.y, 4, 4);
      });

      game.particles = game.particles.filter(
        p => p.life > 0
      );
    }

    // ================= COLLISION =================

    function checkCollision(item, painterTop) {
      const painterLeft = PAINTER_X - 15;
      const painterRight = PAINTER_X + 22;
      const painterBottom = painterTop + 47;

      let obstacleLeft = item.x;
      let obstacleRight;
      let obstacleTop;
      let obstacleBottom;

      if (item.type === "wall") {
        obstacleRight = item.x + 36;
        obstacleTop = GROUND - 50;
        obstacleBottom = GROUND;

      } else if (item.type === "bucket") {
        obstacleRight = item.x + 34;
        obstacleTop = GROUND - 30;
        obstacleBottom = GROUND;

      } else if (item.type === "ladder") {
        obstacleRight = item.x + 30;
        obstacleTop = GROUND - 65;
        obstacleBottom = GROUND;

      } else if (item.type === "flyingBucket") {
        obstacleRight = item.x + 30;
        obstacleTop = item.y;
        obstacleBottom = item.y + 24;

      } else {
        obstacleRight = item.x + 35;
        obstacleTop = item.y - 5;
        obstacleBottom = item.y + 25;
      }

      const horizontal =
        painterRight > obstacleLeft &&
        painterLeft < obstacleRight;

      const vertical =
        painterBottom > obstacleTop &&
        painterTop < obstacleBottom;

      return horizontal && vertical;
    }

    // ================= GAME OVER =================

    function endGame() {
      if (game.over) return;

      game.over = true;
      setGameOver(true);
    }

    function drawGameOver() {
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.textAlign = "center";

      ctx.fillStyle = "#111";
      ctx.font = "bold 34px Arial";
      ctx.fillText("GAME OVER", 450, 105);

      ctx.font = "bold 18px Arial";
      ctx.fillText(
        `FINAL SCORE: ${game.score}`,
        450,
        145
      );

      ctx.fillStyle = "#247BC1";
      ctx.font = "bold 15px Arial";
      ctx.fillText(
        "PRESS SPACE OR CLICK TO RESTART",
        450,
        185
      );
    }

    // ================= DAY / NIGHT BACKGROUND =================

    function drawBackground() {
      game.night = game.score >= 800;

      setIsNight(previous =>
        previous === game.night ? previous : game.night
      );

      if (game.night) {
        // Night sky
        ctx.fillStyle = "#101B2B";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        // Stars
        ctx.fillStyle = "#fff";

        game.stars.forEach((star) => {
          ctx.fillRect(
            star.x,
            star.y,
            star.size,
            star.size
          );
        });

        // Moon
        ctx.fillStyle = "#fff";

        ctx.beginPath();
        ctx.arc(790, 65, 23, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#101B2B";

        ctx.beginPath();
        ctx.arc(800, 55, 21, 0, Math.PI * 2);
        ctx.fill();

        // HomGo watermark
        ctx.fillStyle = "#26364B";
        ctx.font = "bold 65px Arial";
        ctx.textAlign = "center";
        ctx.fillText("HomGo", 450, 125);

      } else {
        // Day sky
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.fillStyle = "#ededed";
        ctx.font = "bold 65px Arial";
        ctx.textAlign = "center";
        ctx.fillText("HomGo", 450, 125);
      }
    }

    // ================= GROUND =================

    function drawGround() {
      ctx.strokeStyle = game.night ? "#fff" : "#111";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(0, GROUND);
      ctx.lineTo(WIDTH, GROUND);
      ctx.stroke();

      ctx.fillStyle = game.night ? "#fff" : "#111";

      for (let i = 0; i < WIDTH; i += 35) {
        const offset = (game.frame * game.speed) % 35;

        ctx.fillRect(
          i - offset,
          GROUND + 12,
          12,
          2
        );
      }
    }

    // ================= SPAWN OBSTACLES =================

    function spawnObstacle() {
      // Ground obstacles are more common
      const isFlying = Math.random() < 0.35;

      if (isFlying) {
        const type = Math.random() < 0.5
          ? "flyingBucket"
          : "flyingBrush";

        game.obstacles.push({
          x: WIDTH + 20,
          y: type === "flyingBucket" ? 170 : 165,
          type,
          passed: false,
          scored: false,
        });

      } else {
        const types = ["wall", "bucket", "ladder"];

        game.obstacles.push({
          x: WIDTH + 20,
          type: types[Math.floor(Math.random() * types.length)],
          passed: false,
          scored: false,
        });
      }
    }

    // ================= MAIN GAME LOOP =================

    function draw() {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      // Background changes at score 800
      drawBackground();

      // Score
      ctx.fillStyle = game.night ? "#fff" : "#111";
      ctx.font = "bold 16px monospace";
      ctx.textAlign = "right";

      ctx.fillText(
        `SCORE: ${game.score}`,
        870,
        25
      );

      // Speed indicator
      ctx.font = "12px monospace";
      ctx.fillText(
        `SPEED: ${game.speed.toFixed(1)}`,
        870,
        45
      );

      // Ground
      drawGround();

      // Painter physics
      game.painterY += game.velocity;
      game.velocity += 0.65;

      if (game.painterY >= 0) {
        game.painterY = 0;
        game.velocity = 0;
        game.jumping = false;
      }

      const painterTop =
        GROUND - 48 + game.painterY;

      // Spawn interval decreases as speed increases
      const spawnInterval = Math.max(
        48,
        105 - (game.speed - 5) * 8
      );

      if (
        game.frame - game.lastSpawn > spawnInterval
      ) {
        spawnObstacle();
        game.lastSpawn = game.frame;
      }

      // Move obstacles and detect collisions
      game.obstacles.forEach((item) => {
        item.x -= game.speed;

        if (
          !item.passed &&
          checkCollision(item, painterTop)
        ) {
          endGame();
        }

        // Successfully passed obstacle
        const obstacleWidth =
          item.type === "flyingBrush" ? 35 :
          item.type === "flyingBucket" ? 30 : 36;

        if (
          !item.scored &&
          item.x + obstacleWidth < PAINTER_X - 15
        ) {
          item.scored = true;
          item.passed = true;

          // Score
          game.score += 10;
          setScore(game.score);

          // Increase speed after every successful obstacle
          game.speed = Math.min(
            game.speed + 0.35,
            13
          );

          createPaintSplash(
            PAINTER_X,
            GROUND - 25
          );
        }

        // Draw correct obstacle
        if (
          item.type === "flyingBucket" ||
          item.type === "flyingBrush"
        ) {
          drawFlyingObstacle(item);
        } else {
          drawGroundObstacle(item);
        }
      });

      // Remove old obstacles
      game.obstacles = game.obstacles.filter(
        item => item.x > -100
      );

      // Particles
      drawParticles();

      // Painter
      drawPainter(PAINTER_X, painterTop);

      // Game over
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

      if (!game.over) {
        game.animationId =
          requestAnimationFrame(animate);
      }
    }

    // ================= INPUT =================

    function handleKeyDown(e) {
      if (
        e.code === "Space" ||
        e.code === "ArrowUp"
      ) {
        e.preventDefault();

        if (!e.repeat) {
          jump();
        }
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    // Start animation
    game.animationId =
      requestAnimationFrame(animate);

    return () => {
      game.running = false;

      cancelAnimationFrame(game.animationId);

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };

  }, []);

  // ================= CLICK ANYWHERE =================

  function handleScreenClick(e) {
    if (e.button !== 0) return;

    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        code: "Space",
        bubbles: true,
      })
    );
  }

  return (
    <main
      className={`homgo-offline ${isNight ? "homgo-night" : "homgo-day"}`}
      onPointerDown={handleScreenClick}
    >
      <section className="homgo-game-container">

        <canvas
          ref={canvasRef}
          width="900"
          height="270"
          aria-label="HomGo painter jumping game"
        />

        <p className="homgo-game-controls">
          SPACE / ↑ / CLICK ANYWHERE TO JUMP
        </p>

      </section>

      <section className="homgo-offline-message">

        <h2>YOU ARE OFFLINE</h2>

        <p>
          Help our painter jump over the obstacles!
        </p>

        <div className="homgo-score-display">
          SCORE: {score}
        </div>

        {isNight && (
          <span className="homgo-night-label">
            NIGHT MODE
          </span>
        )}

        {gameOver ? (
          <span className="homgo-game-over">
            Game Over! Click anywhere or press SPACE to restart.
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
