import { useEffect, useRef } from "react";

/**
 * Narrative market story background for auth screens.
 * 4-phase loop: Consolidation → Liquidity Sweep → Reversal Impulse → Target & Fade
 */
export function CandlestickBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let dpr = window.devicePixelRatio || 1;

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Colors
    const GREEN = "rgba(16, 185, 129, ";   // emerald-500
    const RED = "rgba(239, 68, 68, ";      // red-500
    const WHITE = "rgba(255, 255, 255, ";

    // Timeline: total ~9s at 60fps = ~540 frames
    const PHASE_1_END = 120;  // consolidation: 2s
    const PHASE_2_END = 210;  // sweep: 1.5s
    const PHASE_3_END = 390;  // impulse: 3s
    const PHASE_4_END = 480;  // target + fade: 1.5s
    const FADE_OUT_END = 540; // fade fully: 1s
    const TOTAL = FADE_OUT_END;

    let frame = 0;

    interface Candle {
      x: number;
      open: number;
      close: number;
      high: number;
      low: number;
      bull: boolean;
    }

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      const t = frame % TOTAL;

      // Global opacity: atmospheric at 15%, fading at end
      let globalAlpha = 0.15;
      if (t > PHASE_4_END) {
        globalAlpha = 0.15 * (1 - (t - PHASE_4_END) / (FADE_OUT_END - PHASE_4_END));
      }
      if (globalAlpha <= 0) { frame++; animationId = requestAnimationFrame(draw); return; }

      // Layout
      const candleW = Math.max(8, w * 0.012);
      const gap = candleW * 1.8;
      const centerX = w * 0.5;
      const centerY = h * 0.5;

      // Price range mapping
      const rangeTop = centerY - h * 0.08;
      const rangeBot = centerY + h * 0.08;
      const priceToY = (p: number) => centerY + (50 - p) * (h * 0.004);

      // Consolidation candles (price ~48-52)
      const consolidationCandles: Candle[] = [];
      const numConsol = 10;
      const consolStartX = centerX - (numConsol * gap) / 2;

      for (let i = 0; i < numConsol; i++) {
        const bull = i % 2 === 0;
        const open = 49 + Math.sin(i * 1.3) * 1.2;
        const close = open + (bull ? 0.8 : -0.8);
        const high = Math.max(open, close) + 0.4;
        const low = Math.min(open, close) - 0.4;
        consolidationCandles.push({
          x: consolStartX + i * gap,
          open, close, high, low, bull,
        });
      }

      // Sweep candle
      const sweepX = consolStartX + numConsol * gap;
      const sweepCandle: Candle = {
        x: sweepX,
        open: 49, close: 49.5,
        high: 50, low: 44,
        bull: true,
      };

      // Impulse candles
      const impulseCandles: Candle[] = [];
      for (let i = 0; i < 5; i++) {
        const open = 49.5 + i * 2;
        const close = open + 1.8;
        impulseCandles.push({
          x: sweepX + (i + 1) * gap,
          open, close,
          high: close + 0.3,
          low: open - 0.2,
          bull: true,
        });
      }

      const targetY = priceToY(60);

      // Draw helper
      const drawCandle = (c: Candle, alpha: number) => {
        const a = alpha * globalAlpha;
        const color = c.bull ? GREEN : RED;
        // Wick
        ctx.strokeStyle = color + a + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(c.x + candleW / 2, priceToY(c.high));
        ctx.lineTo(c.x + candleW / 2, priceToY(c.low));
        ctx.stroke();
        // Body
        const top = priceToY(Math.max(c.open, c.close));
        const bot = priceToY(Math.min(c.open, c.close));
        ctx.fillStyle = color + a + ")";
        ctx.fillRect(c.x, top, candleW, Math.max(bot - top, 2));
      };

      // Dotted line helper
      const drawDottedLine = (y: number, alpha: number) => {
        ctx.strokeStyle = WHITE + (alpha * globalAlpha) + ")";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(consolStartX - gap, y);
        ctx.lineTo(sweepX + 6 * gap + gap, y);
        ctx.stroke();
        ctx.setLineDash([]);
      };

      // === PHASE 1: Consolidation ===
      if (t >= 0) {
        const progress = Math.min(t / PHASE_1_END, 1);
        const visibleCount = Math.floor(progress * numConsol);

        // Range lines
        drawDottedLine(priceToY(51.5), 0.5);
        drawDottedLine(priceToY(47.5), 0.5);

        for (let i = 0; i <= visibleCount && i < numConsol; i++) {
          const candleProgress = i < visibleCount ? 1 : (progress * numConsol - i);
          drawCandle(consolidationCandles[i], Math.min(candleProgress, 1));
        }
      }

      // === PHASE 2: Liquidity Sweep ===
      if (t >= PHASE_1_END && t < PHASE_3_END) {
        // All consolidation candles visible
        consolidationCandles.forEach((c) => drawCandle(c, 1));
        drawDottedLine(priceToY(51.5), 0.5);

        const sweepProgress = Math.min((t - PHASE_1_END) / (PHASE_2_END - PHASE_1_END), 1);

        // Bottom line flashes when wick reaches it
        const flashAlpha = sweepProgress > 0.4 && sweepProgress < 0.7 ? 1 : 0.5;
        drawDottedLine(priceToY(47.5), flashAlpha);

        // Animate sweep candle wick extending down
        const animatedSweep = { ...sweepCandle };
        animatedSweep.low = 49 - sweepProgress * 5;
        if (sweepProgress > 0.6) {
          animatedSweep.close = 49.5;
        }
        drawCandle(animatedSweep, Math.min(sweepProgress * 2, 1));
      }

      // === PHASE 3: Reversal Impulse ===
      if (t >= PHASE_2_END && t < PHASE_4_END) {
        consolidationCandles.forEach((c) => drawCandle(c, 1));
        drawDottedLine(priceToY(51.5), 0.5);
        drawDottedLine(priceToY(47.5), 0.5);
        drawCandle(sweepCandle, 1);

        // Order block zone
        const obTop = priceToY(50);
        const obBot = priceToY(44);
        ctx.fillStyle = GREEN + (0.08 * globalAlpha) + ")";
        ctx.fillRect(sweepX - candleW, obTop, candleW * 3, obBot - obTop);

        const impulseProgress = (t - PHASE_2_END) / (PHASE_3_END - PHASE_2_END);
        const visibleImpulse = Math.floor(impulseProgress * 5);

        for (let i = 0; i <= visibleImpulse && i < 5; i++) {
          const cp = i < visibleImpulse ? 1 : (impulseProgress * 5 - i);
          drawCandle(impulseCandles[i], Math.min(cp, 1));
        }
      }

      // === PHASE 4: Target Reached ===
      if (t >= PHASE_3_END && t <= PHASE_4_END) {
        consolidationCandles.forEach((c) => drawCandle(c, 1));
        drawDottedLine(priceToY(51.5), 0.5);
        drawDottedLine(priceToY(47.5), 0.5);
        drawCandle(sweepCandle, 1);

        // OB zone
        const obTop = priceToY(50);
        const obBot = priceToY(44);
        ctx.fillStyle = GREEN + (0.08 * globalAlpha) + ")";
        ctx.fillRect(sweepX - candleW, obTop, candleW * 3, obBot - obTop);

        impulseCandles.forEach((c) => drawCandle(c, 1));

        // Target line at top
        const targetProgress = (t - PHASE_3_END) / (PHASE_4_END - PHASE_3_END);
        drawDottedLine(targetY, targetProgress * 0.8);
      }

      frame++;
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
