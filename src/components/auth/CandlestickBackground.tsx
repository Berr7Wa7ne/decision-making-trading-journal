import { useEffect, useRef } from "react";

export function CandlestickBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let offset = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    // Generate random candles once
    const candles: { x: number; o: number; h: number; l: number; c: number }[] = [];
    let price = 50;
    for (let i = 0; i < 80; i++) {
      const open = price;
      const change = (Math.random() - 0.48) * 8;
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * 4;
      const low = Math.min(open, close) - Math.random() * 4;
      candles.push({ x: i * 24, o: open, h: high, l: low, c: close });
      price = close;
    }

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 0.06;

      const scaleY = h / 100;
      const shiftX = (offset % (candles.length * 24));

      candles.forEach((c) => {
        const x = c.x - shiftX + w;
        if (x < -30 || x > w + 30) return;
        const bull = c.c > c.o;
        ctx.strokeStyle = bull ? "hsl(160, 84%, 39%)" : "hsl(0, 63%, 45%)";
        ctx.fillStyle = bull ? "hsl(160, 84%, 39%)" : "hsl(0, 63%, 45%)";

        // Wick
        ctx.beginPath();
        ctx.moveTo(x + 5, h - c.h * scaleY);
        ctx.lineTo(x + 5, h - c.l * scaleY);
        ctx.lineWidth = 1;
        ctx.stroke();

        // Body
        const top = Math.max(c.o, c.c) * scaleY;
        const bot = Math.min(c.o, c.c) * scaleY;
        const bodyH = Math.max(top - bot, 2);
        ctx.fillRect(x, h - top, 10, bodyH);
      });

      offset += 0.15;
      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity: 1 }}
    />
  );
}
