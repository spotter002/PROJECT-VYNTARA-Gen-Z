"use client";

/**
 * Flies a small product image from the clicked element to the cart icon
 * using the Web Animations API (a curved arc via mid-point keyframe).
 */
export function flyToCart(source: HTMLElement | null, imageSrc?: string) {
  if (typeof window === "undefined" || !imageSrc) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const target = document.getElementById("cart-icon");
  if (!target || !source) return;

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();

  const startX = from.left + from.width / 2 - 28;
  const startY = from.top + from.height / 2 - 28;
  const endX = to.left + to.width / 2 - 12;
  const endY = to.top + to.height / 2 - 12;
  const midX = (startX + endX) / 2 + (startY < endY ? 120 : -120);
  const midY = Math.min(startY, endY) - 140;

  const img = document.createElement("img");
  img.src = imageSrc;
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.style.cssText = `position:fixed;left:${startX}px;top:${startY}px;width:56px;height:56px;object-fit:cover;border-radius:14px;z-index:150;pointer-events:none;box-shadow:0 10px 30px rgba(0,0,0,.35);border:2px solid #C6FF3D;`;
  document.body.appendChild(img);

  const animation = img.animate(
    [
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      {
        transform: `translate(${midX - startX}px, ${midY - startY}px) scale(.85) rotate(15deg)`,
        opacity: 1,
        offset: 0.55,
      },
      {
        transform: `translate(${endX - startX}px, ${endY - startY}px) scale(.2) rotate(35deg)`,
        opacity: 0.2,
      },
    ],
    { duration: 780, easing: "cubic-bezier(.5,0,.9,.4)", fill: "forwards" }
  );

  animation.onfinish = () => {
    img.remove();
    target.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.35)" },
        { transform: "scale(1)" },
      ],
      { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" }
    );
  };
}
