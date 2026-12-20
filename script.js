
(() => {
  "use strict";

  const canvas = document.getElementById("flowerCanvas");
  const ctx = canvas.getContext("2d");

  const welcome = document.getElementById("welcome");
  const girlName = document.getElementById("girlName");
  const loveCard = document.getElementById("loveCard");
  const hint = document.getElementById("bottomCaption");

  const startButton = document.getElementById("startButton");
  const replayButton = document.getElementById("replayButton");

  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  let particles = [];
  let stars = [];

  let progress = 0;
  let animationStarted = false;
  let animationFrame = null;

  const random = (min, max) =>
    min + Math.random() * (max - min);

  const clamp = (value, min, max) =>
    Math.max(min, Math.min(max, value));

  const colors = {
    pink: "#f5a2c4",
    lightPink: "#ffd8e7",
    white: "#fff0e6",
    gold: "#f5dda1",
    green: "#aab99b"
  };

  // Create a glowing particle.
  function addParticle(x, y, color, type = "flower") {
    particles.push({
      x,
      y,
      color,
      type,

      size: random(0.65, 1.35),
      phase: random(0, Math.PI * 2),

      targetX: x,
      targetY: y,

      startX: 0,
      startY: 0
    });
  }

  // Draw a flower using multiple dotted petal layers.
  function createRose(centerX, centerY, radius, phase) {
    const layers = 5;

    for (let layer = 0; layer < layers; layer++) {
      const scale = 1 - layer * 0.145;

      const count = 6;

      for (let angleIndex = 0; angleIndex < count; angleIndex++) {
        const angle =
          (angleIndex / count) * Math.PI * 2 +
          phase +
          layer * 0.22;

        for (let step = 0; step < 110; step++) {
          const t = (step / 110) * Math.PI * 2;

          const petalShape =
            0.69 + 0.31 * Math.cos(5 * t);

          const r =
            radius *
            scale *
            petalShape;

          const x =
            centerX +
            Math.cos(angle + t) * r;

          const y =
            centerY +
            Math.sin(angle + t) * r * 0.82;

          const color =
            layer % 2 === 0
              ? "pink"
              : "white";

          addParticle(x, y, color);
        }
      }
    }

    // Glowing center.
    for (let ring = 1; ring <= 4; ring++) {
      const r = ring * radius * 0.055;

      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;

        addParticle(
          centerX + Math.cos(a) * r,
          centerY + Math.sin(a) * r,
          "gold"
        );
      }
    }

    // Tiny center sparkle.
    for (let i = 0; i < 18; i++) {
      addParticle(
        centerX + random(-3, 3),
        centerY + random(-3, 3),
        "white"
      );
    }
  }

  // Create the complete bouquet.
  function createBouquet() {
    particles = [];

    const cx = width / 2;
    const bouquetY = height * 0.405;

    const scale = Math.min(
      width / 390,
      height / 760,
      1.1
    );

    // Seven roses arranged as a real bouquet.
    const roses = [
      { x: -0.22, y: -0.10, size: 35 },
      { x: -0.07, y: -0.20, size: 37 },
      { x:  0.13, y: -0.17, size: 35 },
      { x:  0.27, y: -0.04, size: 32 },
      { x: -0.27, y:  0.09, size: 32 },
      { x: -0.07, y:  0.07, size: 38 },
      { x:  0.17, y:  0.10, size: 34 }
    ];

    roses.forEach((rose, index) => {
      const x =
        cx + rose.x * width * 0.72;

      const y =
        bouquetY + rose.y * height * 0.53;

      createRose(
        x,
        y,
        rose.size * scale,
        index * 0.37
      );
    });

    // Leaves and stems.
    for (let i = 0; i < 180; i++) {
      const t = random(0, 1);

      const x =
        cx + random(-42, 42) * scale;

      const y =
        bouquetY + (35 + t * 125) * scale;

      addParticle(x, y, "green", "stem");
    }

    // Dotted wrapper cone.
    for (let row = 0; row < 78; row++) {
      const t = row / 77;

      for (let col = 0; col < 32; col++) {
        const u = col / 31;

        const spread =
          (22 + 105 * t) * scale;

        const x =
          cx + (u - 0.5) * spread;

        const y =
          bouquetY + (105 + t * 130) * scale;

        addParticle(x, y, "gold", "wrapper");
      }
    }

    // Golden bow loops.
    for (const side of [-1, 1]) {
      for (
        let angle = 0;
        angle < Math.PI * 2;
        angle += 0.025
      ) {
        const x =
          cx +
          side *
          (15 + 38 * Math.sin(angle)) *
          scale;

        const y =
          bouquetY +
          125 * scale +
          Math.cos(angle) * 17 * scale;

        addParticle(x, y, "gold", "bow");
      }
    }

    // Ribbon tails.
    for (const side of [-1, 1]) {
      for (let t = 0; t <= 1; t += 0.008) {
        const x =
          cx +
          side *
          (8 + 36 * t + 10 * Math.sin(t * 4)) *
          scale;

        const y =
          bouquetY +
          (143 + 72 * t) * scale;

        addParticle(x, y, "gold", "bow");
      }
    }

    // Every particle starts in a narrow funnel.
    particles.forEach(particle => {
      const dx = particle.targetX - cx;
      const dy = particle.targetY - bouquetY;

      particle.startX =
        cx + dx * 0.18;

      particle.startY =
        bouquetY + dy * 0.63;
    });
  }

  // Create the background stars.
  function createStars() {
    stars = [];

    const total = Math.floor(
      (width * height) / 5200
    );

    for (let i = 0; i < total; i++) {
      stars.push({
        x: random(0, width),
        y: random(0, height),

        size: random(0.4, 1.5),
        phase: random(0, 7),
        speed: random(0.7, 2)
      });
    }
  }

  // Resize canvas correctly on mobile and desktop.
  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;

    pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    ctx.setTransform(
      pixelRatio,
      0,
      0,
      pixelRatio,
      0,
      0
    );

    createStars();
    createBouquet();
  }

  // Draw background stars.
  function drawStars(time) {
    stars.forEach(star => {
      const opacity =
        0.25 +
        0.65 *
        (
          0.5 +
          0.5 *
          Math.sin(time * star.speed + star.phase)
        );

      ctx.globalAlpha = opacity;
      ctx.fillStyle = "#ffffff";

      ctx.beginPath();

      ctx.arc(
        star.x,
        star.y,
        star.size,
        0,
        Math.PI * 2
      );

      ctx.fill();
    });

    ctx.globalAlpha = 1;
  }

  // Draw small decorative sparkles.
  function drawSparkles(time) {
    const cx = width / 2;
    const cy = height * 0.405;

    for (let i = 0; i < 9; i++) {
      const angle =
        time * 0.35 +
        i * Math.PI * 2 / 9;

      const x =
        cx +
        Math.cos(angle) *
        Math.min(width * 0.36, 140);

      const y =
        cy +
        Math.sin(angle) *
        Math.min(height * 0.15, 110);

      ctx.save();

      ctx.translate(x, y);
      ctx.rotate(angle);

      ctx.strokeStyle = "#ffe6c4";
      ctx.lineWidth = 1;

      ctx.globalAlpha = 0.65;

      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);

      ctx.moveTo(0, -4);
      ctx.lineTo(0, 4);

      ctx.stroke();

      ctx.restore();
    }
  }

  // Render all particles.
  function drawParticles(time) {
    const ease =
      1 - Math.pow(1 - progress, 3);

    particles.forEach(particle => {
      let delay = 0;

      if (particle.type === "flower") {
        delay = 0.12;
      }

      if (particle.type === "bow") {
        delay = 0.42;
      }

      const localProgress = clamp(
        (ease - delay) / (1 - delay),
        0,
        1
      );

      const x =
        particle.startX +
        (
          particle.targetX -
          particle.startX
        ) * localProgress;

      const y =
        particle.startY +
        (
          particle.targetY -
          particle.startY
        ) * localProgress;

      const movementX =
        Math.sin(time * 1.4 + particle.phase) *
        0.85;

      const movementY =
        Math.cos(time * 1.2 + particle.phase) *
        0.85;

      const twinkle =
        0.7 +
        0.3 *
        Math.sin(time * 2 + particle.phase);

      const color =
        colors[particle.color];

      ctx.globalAlpha = twinkle;

      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 3;

      ctx.beginPath();

      ctx.arc(
        x + movementX,
        y + movementY,
        particle.size,
        0,
        Math.PI * 2
      );

      ctx.fill();
    });

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  // Main animation loop.
  function animate() {
    const time = performance.now() / 1000;

    ctx.clearRect(0, 0, width, height);

    drawStars(time);

    drawParticles(time);

    if (progress > 0.35) {
      drawSparkles(time);
    }

    animationFrame = requestAnimationFrame(animate);
  }

  // Start the flower animation.
  function startExperience() {
    if (animationStarted) return;

    animationStarted = true;

    welcome.classList.add("hide");

    hint.style.opacity = "0";

    progress = 0;

    const startTime = performance.now();
    const duration = 4200;

    function bloom(currentTime) {
      progress = clamp(
        (currentTime - startTime) / duration,
        0,
        1
      );

      if (progress < 1) {
        requestAnimationFrame(bloom);
      }
    }

    requestAnimationFrame(bloom);

    // Her name appears after the bouquet forms.
    setTimeout(() => {
      girlName.classList.add("show");
    }, 3300);

    // The message appears separately.
    setTimeout(() => {
      loveCard.classList.add("show");
    }, 5100);
  }

  // Reset the complete experience.
  function replayExperience() {
    loveCard.classList.remove("show");
    girlName.classList.remove("show");

    animationStarted = false;
    progress = 0;

    setTimeout(() => {
      welcome.classList.remove("hide");
      hint.style.opacity = "0.7";
    }, 650);
  }

  startButton.addEventListener(
    "click",
    startExperience
  );

  replayButton.addEventListener(
    "click",
    replayExperience
  );

  window.addEventListener(
    "resize",
    resizeCanvas
  );

  // Initialize.
  resizeCanvas();

  animationFrame = requestAnimationFrame(animate);

})();
