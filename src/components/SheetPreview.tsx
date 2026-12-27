import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export function SheetPreview({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const scalerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number>();

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const scaler = scalerRef.current;
    if (!stage || !scaler) return;

    const update = () => {
      const sheet = scaler.querySelector(".invoice-sheet") as HTMLElement | null;
      if (!sheet) return;
      const pane = stage.closest(".preview-pane") as HTMLElement | null;
      const available = Math.min(
        pane?.clientWidth ?? stage.clientWidth,
        stage.clientWidth || Number.POSITIVE_INFINITY,
        window.innerWidth,
      );
      const next = Math.min(1, Math.max(0.35, (available - 16) / sheet.offsetWidth));
      setScale(next);
      setHeight(sheet.offsetHeight * next);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    observer.observe(scaler);
    if (stage.parentElement) observer.observe(stage.parentElement);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [children]);

  return (
    <div className="sheet-stage" ref={stageRef} style={height ? { height } : undefined}>
      <div className="sheet-scaler" ref={scalerRef} style={{ transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
