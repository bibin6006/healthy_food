import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

/**
 * Seamless high-DPI HTML Canvas renderer for 1600x900 ImageBitmap / Image sequences.
 * - Landscape/laptop: full-bleed cover framing.
 * - Portrait/mobile: smart subject-centered framing + pixel-exact top/bottom edge
 *   extension so there are ZERO blank bars or visible seams.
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

    const cw = w * dpr;
    const ch = h * dpr;
    const viewRatio = cw / ch;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // On landscape/square screens use true cover.
    // On portrait mobile, zoom cleanly to frame the central meal box (~68% of 1600px width)
    // so the meal box looks bold and sharp without clipping its sides.
    const scale =
      viewRatio >= 1.0
        ? Math.max(cw / iw, ch / ih)
        : Math.min(Math.max(cw / iw, ch / ih), Math.max(cw / (iw * 0.78), (ch * 0.60) / ih));

    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    // Slight vertical shift (48%) keeps the tray centered nicely between top pills and bottom card on mobile
    const dy = viewRatio >= 1.0 ? (ch - dh) * 0.5 : (ch - dh) * 0.48;

    // Seamless pixel-exact top & bottom studio backdrop extension (eliminates any horizontal seam)
    if (dy > 0) {
      const sx = Math.max(0, -dx / scale);
      const sw = Math.min(iw - sx, cw / scale);
      if (sw > 0) {
        ctx.drawImage(frame, sx, 0, sw, 4, 0, 0, cw, dy + 4);
      }
    }
    if (dy + dh < ch) {
      const sx = Math.max(0, -dx / scale);
      const sw = Math.min(iw - sx, cw / scale);
      const bottomY = Math.floor(dy + dh);
      if (sw > 0) {
        ctx.drawImage(frame, sx, ih - 4, sw, 4, 0, bottomY - 2, cw, ch - bottomY + 4);
      }
    }

    // Draw main crisp frame
    ctx.drawImage(frame, dx, dy, dw, dh);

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
