"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type UseZoomPanOptions = {
  minZoom?: number;
  maxZoom?: number;
  zoomStep?: number;
};

const RESET_TRANSITION = "transform 0.2s ease-out";

export function useZoomPan(options?: UseZoomPanOptions) {
  const minZoom = options?.minZoom ?? 1;
  const maxZoom = options?.maxZoom ?? 4;
  const zoomStep = options?.zoomStep ?? 0.15;

  const containerNodeRef = useRef<HTMLDivElement | null>(null);
  const contentNodeRef = useRef<HTMLDivElement | null>(null);
  const [containerMounted, setContainerMounted] = useState(false);
  const [contentMounted, setContentMounted] = useState(false);
  const containerRef = useCallback((node: HTMLDivElement | null) => {
    containerNodeRef.current = node;
    setContainerMounted(node !== null);
  }, []);
  const contentRef = useCallback((node: HTMLDivElement | null) => {
    contentNodeRef.current = node;
    setContentMounted(node !== null);
  }, []);
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);

  const [panMode, setPanModeState] = useState(false);
  const panModeRef = useRef(false);
  useEffect(() => {
    panModeRef.current = panMode;
  }, [panMode]);
  const togglePanMode = useCallback(() => setPanModeState((prev) => !prev), []);

  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const panningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const zoomLockedRef = useRef(false);

  const prefersReducedMotion = useCallback(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  const applyTransform = useCallback(() => {
    const content = contentNodeRef.current;
    if (!content) return;
    const { x, y } = panRef.current;
    content.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${zoomRef.current})`;
  }, []);

  const scheduleZoomStateSync = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      setZoom(zoomRef.current);
    });
  }, []);

  const setLockZoom = useCallback((locked: boolean) => {
    zoomLockedRef.current = locked;
  }, []);

  const reset = useCallback(() => {
    const content = contentNodeRef.current;
    const instant = prefersReducedMotion();
    if (content && !instant) content.style.transition = RESET_TRANSITION;
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    applyTransform();
    setZoom(1);
    setPanModeState(false); // về 1x thì tắt luôn chế độ Pan — không còn gì để pan
    if (content && !instant) {
      window.setTimeout(() => {
        content.style.transition = "";
      }, 200);
    }
  }, [applyTransform, prefersReducedMotion]);

  useEffect(() => {
    const container = containerNodeRef.current;
    if (!container) return;

    const hasFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!hasFinePointer) return; // v1: không hỗ trợ pinch-zoom/pan chạm

    const handleWheel = (e: WheelEvent) => {
      if (zoomLockedRef.current) return;
      e.preventDefault();

      const rect = container.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;

      const oldZoom = zoomRef.current;
      const direction = e.deltaY < 0 ? 1 : -1;
      const newZoom = Math.min(
        maxZoom,
        Math.max(minZoom, oldZoom * (1 + direction * zoomStep))
      );
      if (newZoom === oldZoom) return;

      const { x: panX, y: panY } = panRef.current;
      const nextPanX = cursorX - (cursorX - panX) * (newZoom / oldZoom);
      const nextPanY = cursorY - (cursorY - panY) * (newZoom / oldZoom);

      zoomRef.current = newZoom;
      if (newZoom === minZoom) {
        panRef.current = { x: 0, y: 0 };
        panModeRef.current = false;
        setPanModeState(false);
      } else {
        panRef.current = { x: nextPanX, y: nextPanY };
      }
      applyTransform();
      scheduleZoomStateSync();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!panModeRef.current || zoomRef.current <= minZoom) return;
      panningRef.current = true;
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: panRef.current.x,
        panY: panRef.current.y,
      };
      setIsPanning(true);
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("pointerdown", handlePointerDown);
    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [
    applyTransform,
    containerMounted,
    maxZoom,
    minZoom,
    scheduleZoomStateSync,
    zoomStep,
  ]);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!panningRef.current) return;
      const { x, y, panX, panY } = panStartRef.current;
      panRef.current = { x: panX + (e.clientX - x), y: panY + (e.clientY - y) };
      applyTransform();
    };
    const handleUp = () => {
      panningRef.current = false;
      setIsPanning(false);
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [applyTransform]);

  useEffect(() => {
    const content = contentNodeRef.current;
    if (!content) return;
    const handleDoubleClick = () => reset();
    content.addEventListener("dblclick", handleDoubleClick);
    return () => content.removeEventListener("dblclick", handleDoubleClick);
  }, [contentMounted, reset]);

  const zoomBy = useCallback(
    (factor: number) => {
      const oldZoom = zoomRef.current;
      const newZoom = Math.min(maxZoom, Math.max(minZoom, oldZoom * factor));
      if (newZoom === oldZoom) return;
      zoomRef.current = newZoom;
      if (newZoom === minZoom) {
        panRef.current = { x: 0, y: 0 };
        setPanModeState(false);
      }
      applyTransform();
      setZoom(newZoom);
    },
    [applyTransform, maxZoom, minZoom]
  );

  const zoomIn = useCallback(() => zoomBy(1 + zoomStep), [zoomBy, zoomStep]);
  const zoomOut = useCallback(() => zoomBy(1 - zoomStep), [zoomBy, zoomStep]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return {
    containerRef,
    contentRef,
    zoom,
    isPanning,
    panMode,
    togglePanMode,
    reset,
    zoomIn,
    zoomOut,
    setLockZoom,
  };
}
