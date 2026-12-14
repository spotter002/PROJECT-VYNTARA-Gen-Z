"use client";

const COLORS = ["#C6FF3D", "#FF3D9A", "#7B5CFF", "#F5F3EE", "#FFD23D"];

/** Bursts ~70 confetti pieces from a screen coordinate (defaults to centre). */
export function burstConfetti(x?: number, y?: number) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const originX = x ?? window.innerWidth / 2;
  const originY = y ?? window.innerHeight * 0.35;
  const count = 72;

  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement("span");
    particle.className = "vyn-confetti-particle";
    particle.style.background = COLORS[i % COLORS.length];
    particle.style.left = `${originX}px`;
    particle.style.top = `${originY}px`;
    particle.style.borderRadius = i % 4 === 0 ? "50%" : "2px";
    if (i % 3 === 0) particle.style.height = "8px";
    document.body.appendChild(particle);

    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const distance = 120 + Math.random() * 260;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 80;

    const animation = particle.animate(
      [
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 720 - 360}deg)`,
          opacity: 1,
          offset: 0.65,
        },
        {
          transform: `translate(${dx * 0.9}px, ${dy + 260}px) rotate(${Math.random() * 900}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 1300 + Math.random() * 900,
        easing: "cubic-bezier(.17,.67,.35,1)",
        fill: "forwards",
      }
    );
    animation.onfinish = () => particle.remove();
  }
}
