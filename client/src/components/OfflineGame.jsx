
import { useEffect, useRef, useState } from "react";
import "./OfflineGame.css";

export default function OfflineGame() {
  const canvasRef = useRef(null);

  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const ground = 220;
    const painterX = 125;

    const game = {
      frame: 0,
      score: 0,
      painterY: 0,
      velocity: 0,
      jumping: false,
      obstacles: [],
      particles: [],
      lastSpawn: 0,
      speed: 5,
      over: false,
      animationId: null,
      running: true,
    };

    // ================= RESET GAME =================

    function resetGame() {
      game.frame = 0;
      game.score = 0;
      game.painterY = 0;
      game.velocity = 0;
      game.jumping = false;
      game.obstacles = [];
      game.particles = [];
      game.lastSpawn = 0;
      game.speed = 5;
      game.over = false;

      setScore(0);
      setGameOver(false);
    }

    // ================= JUMP / RESTART =================

    function jump() {
      if (game.over) {
        resetGame();
        return;
      }

      if (!game.jumping) {
        game.velocity = -12;
        game.jumping = true;
      }
    }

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

    window.addEventListener("keydown", handleKeyDown);

    // ================= PAINTER CHARACTER =================

    function drawPainter(x, y) {
      const running = Math.sin(game.frame * 0.2);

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

      // Painter overalls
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

      // Painter cap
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

    // ================= OBSTACLES =================

    function drawObstacle(item) {
      ctx.save();

      const obstacleColor = item.passed
        ? "#247BC1"
        : "#111";

      ctx.fillStyle = obstacleColor;
      ctx.strokeStyle = obstacleColor;

      if (item.type === 0) {
        // Wall
        ctx.fillRect(item.x, ground - 50, 36, 50);

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(item.x, ground - 25);
        ctx.lineTo(item.x + 36, ground - 25);
        ctx.moveTo(item.x + 18, ground - 50);
        ctx.lineTo(item.x + 18, ground - 25);
        ctx.stroke();

      } else if (item.type === 1) {
        // Paint bucket
        ctx.fillRect(item.x, ground - 30, 34, 30);

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;

        ctx.strokeRect(
          item.x + 3,
          ground - 27,
          28,
          23
        );

      } else {
        // Ladder
        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.moveTo(item.x, ground);
        ctx.lineTo(item.x + 12, ground - 65);

        ctx.moveTo(item.x + 30, ground);
        ctx.lineTo(item.x + 18, ground - 65);

        for (let i = 1; i < 5; i++) {
          ctx.moveTo(
            item.x + i * 3,
            ground - i * 13
          );

          ctx.lineTo(
            item.x + 10 + i * 3,
            ground - i * 13
          );
        }

        ctx.stroke();
      }

      ctx.restore();
    }

    // ================= PAINT EFFECT =================

    function createPaintSplash(x, y) {
      for (let i = 0; i < 12; i++) {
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

    // ================= COLLISION DETECTION =================

    function checkCollision(item, painterTop) {
      const painterLeft = painterX - 15;
      const painterRight = painterX + 22;
      const painterBottom = painterTop + 47;

      let obstacleTop;
      let obstacleRight = item.x + 36;

      if (item.type === 0) {
        obstacleTop = ground - 50;

      } else if (item.type === 1) {
        obstacleTop = ground - 30;
        obstacleRight = item.x + 34;

      } else {
        obstacleTop = ground - 65;
      }

      const horizontalCollision =
        painterRight > item.x &&
        painterLeft < obstacleRight;

      const verticalCollision =
        painterBottom > obstacleTop &&
        painterTop < ground;

      return (
        horizontalCollision &&
        verticalCollision
      );
    }

    // ================= GAME OVER =================

    function endGame() {
      if (game.over) return;

      game.over = true;
      setGameOver(true);
    }

    function drawGameOver() {
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.fillRect(0, 0, 900, 270);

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
        "PRESS SPACE OR TAP TO RESTART",
        450,
        185
      );
    }

    // ================= MAIN GAME LOOP =================

    function draw() {
      ctx.clearRect(0, 0, 900, 270);

      // Background
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 900, 270);

      // HomGo watermark
      ctx.fillStyle = "#0088ff";
      ctx.font = "bold 65px Arial";
      ctx.textAlign = "center";
      ctx.fillText("HomGo", 450, 125);

      // Score
      ctx.fillStyle = "#111";
      ctx.font = "bold 16px monospace";
      ctx.textAlign = "right";

      ctx.fillText(
        `SCORE: ${game.score}`,
        870,
        25
      );

      // Ground
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(0, ground);
      ctx.lineTo(900, ground);
      ctx.stroke();

      // Ground movement
      ctx.fillStyle = "#111";

      for (let i = 0; i < 900; i += 35) {
        const offset =
          (game.frame * game.speed) % 35;

        ctx.fillRect(
          i - offset,
          ground + 12,
          12,
          2
        );
      }

      // Painter physics
      game.painterY += game.velocity;
      game.velocity += 0.65;

      if (game.painterY >= 0) {
        game.painterY = 0;
        game.velocity = 0;
        game.jumping = false;
      }

      const painterTop =
        ground - 48 + game.painterY;

      // Generate obstacles
      if (game.frame - game.lastSpawn > 105) {
        game.obstacles.push({
          x: 920,
          type: Math.floor(Math.random() * 3),
          passed: false,
          scored: false,
        });

        game.lastSpawn = game.frame;
      }

      // Move and check obstacles
      game.obstacles.forEach((item) => {
        item.x -= game.speed;

        // Collision check
        if (
          !item.passed &&
          checkCollision(item, painterTop)
        ) {
          endGame();
        }

        // Score after successful crossing
        if (
          !item.scored &&
          item.x + 36 < painterX - 15
        ) {
          item.scored = true;
          item.passed = true;

          game.score += 10;
          setScore(game.score);

          createPaintSplash(
            painterX,
            ground - 25
          );
        }

        drawObstacle(item);
      });

      // Remove obstacles outside canvas
      game.obstacles = game.obstacles.filter(
        item => item.x > -100
      );

      // Paint splash
      drawParticles();

      // Painter
      drawPainter(
        painterX,
        painterTop
      );

      // Game over screen
      if (game.over) {
        drawGameOver();
        return;
      }

      game.frame++;

      // Increase difficulty
      if (game.frame % 600 === 0) {
        game.speed = Math.min(
          game.speed + 0.4,
          9
        );
      }
    }

    // ================= ANIMATION LOOP =================

    function animate() {
      if (!game.running) return;

      draw();

      if (!game.over) {
        game.animationId =
          requestAnimationFrame(animate);
      }
    }

    // ================= START / RESTART LOOP =================

    function startGame() {
      if (game.over) {
        resetGame();
      }

      cancelAnimationFrame(game.animationId);

      game.animationId =
        requestAnimationFrame(animate);
    }

    // ================= INPUT HANDLER =================

    function handleInput(e) {
      if (
        e.code === "Space" ||
        e.code === "ArrowUp"
      ) {
        e.preventDefault();

        if (e.repeat) return;

        if (game.over) {
          startGame();
        } else {
          jump();
        }
      }
    }

    window.removeEventListener(
      "keydown",
      handleKeyDown
    );

    window.addEventListener(
      "keydown",
      handleInput
    );

    // Initial animation
    game.animationId =
      requestAnimationFrame(animate);

    return () => {
      game.running = false;

      cancelAnimationFrame(game.animationId);

      window.removeEventListener(
        "keydown",
        handleInput
      );
    };

  }, []);

  // ================= MOBILE TAP =================

  const handleTap = () => {
    const canvas = canvasRef.current;

    if (canvas) {
      canvas.focus();
    }

    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        code: "Space",
        bubbles: true,
      })
    );
  };

  return (
    <main className="homgo-offline">

      <section className="homgo-game-container">

        <canvas
          ref={canvasRef}
          width="900"
          height="270"
          onPointerDown={handleTap}
          tabIndex={0}
          aria-label="HomGo painter jumping game"
        />

        <p className="homgo-game-controls">
          SPACE / ↑ / TAP TO JUMP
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

        {gameOver ? (
          <span className="homgo-game-over">
            Game Over! Press SPACE or tap to play again.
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
