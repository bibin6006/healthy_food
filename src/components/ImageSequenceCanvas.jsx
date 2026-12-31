import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

/**
 * Seamless high-DPI HTML Canvas renderer for 1600x900 ImageBitmap / Image sequences.
 * Uses native sharp frame fidelity with high-quality resampling and exact studio edge
 * blending so the animation reads as part of the website itself, never a video player.
 */
const ImageSequenceCanvas = forwardRef(function ImageSequenceCanvas(
  { getBestFrame, frameIndexRef, className = '', ariaLabel = 'FitFuel Nutrition meal box animation' },
  ref
) {
  const canvasRef = useRef(null);
  const lastDrawRef = useRef({ frame: null, w: 0, h: 0 });
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });

  const drawFrame = (index, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const frame = getBestFrame(index);
    if (!frame) return;

    const { w, h, dpr } = sizeRef.current;
    if (w === 0 || h === 0) return;

    if (
      !force &&
      lastDrawRef.current.frame === frame &&
      lastDrawRef.current.w === w &&
      lastDrawRef.current.h === h
    ) {
      return;
    }

    const iw = frame.width || frame.naturalWidth;
    const ih = frame.height || frame.naturalHeight;
    if (!iw || !ih) return;

    // Exact warm-stone cyclorama edge fill matching the 1080p PNG masters
    const grad = ctx.createLinearGradient(0, 0, w * dpr, h * dpr);
    grad.addColorStop(0, '#bcbcb3');
    grad.addColorStop(0.5, '#cdcdc5');
    grad.addColorStop(1, '#c6c6be');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w * dpr, h * dpr);

    const viewRatio = w / h;
    // Full-bleed edge-to-edge cover on all landscape & square screens; safe contain on tall portrait mobile
    const useCover = viewRatio >= 1.0;
    const scale = useCover
      ? Math.max((w * dpr) / iw, (h * dpr) / ih)
      : Math.min((w * dpr) / iw, (h * dpr) / ih);

    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (w * dpr - dw) * 0.5;
    const dy = (h * dpr - dh) * 0.5;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frame, dx, dy, dw, dh);

    // Soft top & bottom edge feather only when letterboxed on portrait screens
    if (!useCover && dy > 2) {
      const feather = Math.min(dh * 0.14, 72 * dpr);
      const topG = ctx.createLinearGradient(0, dy, 0, dy + feather);
      topG.addColorStop(0, '#c4c4bc');
      topG.addColorStop(1, 'rgba(196,196,188,0)');
      ctx.fillStyle = topG;
      ctx.fillRect(0, dy - 1, w * dpr, feather + 2);

      const botG = ctx.createLinearGradient(0, dy + dh - feather, 0, dy + dh);
      botG.addColorStop(0, 'rgba(200,200,192,0)');
      botG.addColorStop(1, '#c8c8c0');
      ctx.fillStyle = botG;
      ctx.fillRect(0, dy + dh - feather - 1, w * dpr, feather + 2);
    }

    lastDrawRef.current = { frame, w, h };
  };

  useImperativeHandle(ref, () => ({
    render: (idx, force = false) => drawFrame(idx, force),
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(rect.width));
      const ch = Math.max(1, Math.round(rect.height));

      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      sizeRef.current = { w: cw, h: ch, dpr };
      const currentIdx = frameIndexRef ? frameIndexRef.current : 0;
      drawFrame(currentIdx, true);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getBestFrame, frameIndexRef]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      className={`block w-full h-full ${className}`}
    />
  );
});

export default ImageSequenceCanvas;
