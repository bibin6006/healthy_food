import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

/**
 * Seamless high-DPI HTML Canvas renderer for 1600x900 ImageBitmap / Image sequences.
 * - Landscape/laptop: full-bleed cover framing.
 * - Portrait/mobile: clean subject-centered framing with soft studio gradient blending
 *   (no edge pixel stretching, so falling vegetables always keep their exact crisp shape).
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

    // Warm studio cyclorama background matching the 1600x900 WebP studio frames
    const bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
    bgGrad.addColorStop(0, '#c8c8c0');
    bgGrad.addColorStop(0.5, '#d1d1c9');
    bgGrad.addColorStop(1, '#dadad2');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, ch);

    // On landscape/square screens use true cover.
    // On portrait mobile, zoom cleanly to frame the central meal box (~78% of 1600px width)
    // while keeping full aspect ratio (zero distortion or stretching).
    const scale =
      viewRatio >= 1.0
        ? Math.max(cw / iw, ch / ih)
        : Math.min(Math.max(cw / iw, ch / ih), Math.max(cw / (iw * 0.78), (ch * 0.62) / ih));

    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = viewRatio >= 1.0 ? (ch - dh) * 0.5 : (ch - dh) * 0.5;

    // Draw main crisp frame with exact 16:9 proportions
    ctx.drawImage(frame, dx, dy, dw, dh);

    // Soft top & bottom gradient feather on portrait mobile so falling ingredients
    // enter cleanly without any hard edge or stretched streaks
    if (viewRatio < 1.0 && dy > 2) {
      const featherTop = Math.min(dh * 0.16, 64 * dpr);
      const topG = ctx.createLinearGradient(0, dy, 0, dy + featherTop);
      topG.addColorStop(0, '#cacac2');
      topG.addColorStop(1, 'rgba(202,202,194,0)');
      ctx.fillStyle = topG;
      ctx.fillRect(0, dy - 1, cw, featherTop + 2);

      const featherBot = Math.min(dh * 0.16, 64 * dpr);
      const botStart = dy + dh - featherBot;
      const botG = ctx.createLinearGradient(0, botStart, 0, dy + dh);
      botG.addColorStop(0, 'rgba(216,216,208,0)');
      botG.addColorStop(1, '#d8d8d0');
      ctx.fillStyle = botG;
      ctx.fillRect(0, botStart, cw, featherBot + 2);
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
