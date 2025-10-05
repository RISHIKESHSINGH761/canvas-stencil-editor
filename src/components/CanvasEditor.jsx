import React, { useEffect, useRef, useCallback } from "react";
import { fabric } from "fabric";
import { useSelector, useDispatch } from "react-redux";
import { setTransform } from "../store/imageSlice";

export default function CanvasEditor({ width = 700, height = 500 }) {
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const imgObjectRef = useRef(null);
  const stencilRef = useRef(null);
  const frameObjectsRef = useRef([]);

  const dispatch = useDispatch();
  const imageSrc = useSelector((s) => s.image.src);
  const transform = useSelector((s) => s.image.transform);
  const selectedFrame = useSelector((s) => s.image.selectedFrame);

  useEffect(() => {
    const canvas = new fabric.Canvas("stencil-canvas", {
      width,
      height,
      selection: false,
      preserveObjectStacking: true,
      allowTouchScrolling: true,
    });
    fabricRef.current = canvas;

    canvas.setBackgroundColor("#f7f7f7", canvas.renderAll.bind(canvas));

    return () => {
      canvas.dispose();
    };
  }, [width, height]);

  function constrainImageToStencil(img, stencil) {
    if (!img || !stencil) return;

    const imgRect = img.getBoundingRect(true);
    const stencilRect = stencil.getBoundingRect(true);

    let dx = 0, dy = 0;

    if (imgRect.left > stencilRect.left) {
      dx = stencilRect.left - imgRect.left;
    } else if (imgRect.left + imgRect.width < stencilRect.left + stencilRect.width) {
      dx = stencilRect.left + stencilRect.width - (imgRect.left + imgRect.width);
    }

    if (imgRect.top > stencilRect.top) {
      dy = stencilRect.top - imgRect.top;
    } else if (imgRect.top + imgRect.height < stencilRect.top + stencilRect.height) {
      dy = stencilRect.top + stencilRect.height - (imgRect.top + imgRect.height);
    }

    if (dx !== 0 || dy !== 0) {
      img.left += dx;
      img.top += dy;
      img.setCoords();
    }
  }

  const createDecorativeElements = useCallback((frameW, frameH, left, top, frame) => {
    const decorations = [];
    
    if (frame.decorationType === 'floral') {
      const cornerSize = 40;
      const positions = [
        { left: left - 30, top: top - 30 },
        { left: left + frameW - 10, top: top - 30 },
        { left: left - 30, top: top + frameH - 10 },
        { left: left + frameW - 10, top: top + frameH - 10 },
      ];

      positions.forEach(pos => {
        const flower = new fabric.Circle({
          left: pos.left,
          top: pos.top,
          radius: cornerSize / 2,
          fill: frame.decorationColor || '#FFD700',
          opacity: 0.8,
          selectable: false,
          evented: false,
        });
        decorations.push(flower);

        for (let i = 0; i < 5; i++) {
          const angle = (Math.PI * 2 * i) / 5;
          const petal = new fabric.Circle({
            left: pos.left + Math.cos(angle) * 15,
            top: pos.top + Math.sin(angle) * 15,
            radius: 12,
            fill: frame.decorationColor || '#FFD700',
            opacity: 0.6,
            selectable: false,
            evented: false,
          });
          decorations.push(petal);
        }
      });
    } else if (frame.decorationType === 'ornamental') {
      const cornerPositions = [
        { left: left - 25, top: top - 25, rotation: 0 },
        { left: left + frameW + 25, top: top - 25, rotation: 90 },
        { left: left - 25, top: top + frameH + 25, rotation: 270 },
        { left: left + frameW + 25, top: top + frameH + 25, rotation: 180 },
      ];

      cornerPositions.forEach(pos => {
        const ornament = new fabric.Rect({
          left: pos.left,
          top: pos.top,
          width: 50,
          height: 50,
          fill: 'transparent',
          stroke: frame.decorationColor || '#D4AF37',
          strokeWidth: 3,
          angle: pos.rotation,
          selectable: false,
          evented: false,
          rx: 10,
          ry: 10,
        });
        decorations.push(ornament);

        const innerOrnament = new fabric.Circle({
          left: pos.left + 12.5,
          top: pos.top + 12.5,
          radius: 8,
          fill: frame.decorationColor || '#D4AF37',
          selectable: false,
          evented: false,
        });
        decorations.push(innerOrnament);
      });
    } else if (frame.decorationType === 'minimal') {
      // Minimal corner accents
      const accentSize = 30;
      const corners = [
        { left: left - 15, top: top - 15 },
        { left: left + frameW - 15, top: top - 15 },
        { left: left - 15, top: top + frameH - 15 },
        { left: left + frameW - 15, top: top + frameH - 15 },
      ];

      corners.forEach(corner => {
        const accent = new fabric.Line([0, 0, accentSize, 0], {
          left: corner.left,
          top: corner.top,
          stroke: frame.decorationColor || '#4A90E2',
          strokeWidth: 2,
          selectable: false,
          evented: false,
        });
        decorations.push(accent);

        const accent2 = new fabric.Line([0, 0, 0, accentSize], {
          left: corner.left,
          top: corner.top,
          stroke: frame.decorationColor || '#4A90E2',
          strokeWidth: 2,
          selectable: false,
          evented: false,
        });
        decorations.push(accent2);
      });
    }

    return decorations;
  }, []);

  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    frameObjectsRef.current.forEach((obj) => {
      try {
        canvas.remove(obj);
      } catch (e) {}
    });
    frameObjectsRef.current = [];

    const frameW = Math.min(width - 100, 500);
    const frameH = Math.min(height - 100, 400);
    const left = (width - frameW) / 2;
    const top = (height - frameH) / 2;

    const borderW = selectedFrame.borderWidth || 20;

    const outerFrame = new fabric.Rect({
      left: left - borderW,
      top: top - borderW,
      width: frameW + borderW * 2,
      height: frameH + borderW * 2,
      rx: selectedFrame.rx,
      ry: selectedFrame.ry,
      fill: selectedFrame.borderColor,
      selectable: false,
      evented: false,
      shadow: new fabric.Shadow({
        color: selectedFrame.shadowColor,
        blur: 20,
        offsetX: 3,
        offsetY: 3,
      }),
    });

    const innerFrame = new fabric.Rect({
      left: left - borderW / 2,
      top: top - borderW / 2,
      width: frameW + borderW,
      height: frameH + borderW,
      rx: (selectedFrame.rx || 0) * 0.8,
      ry: (selectedFrame.ry || 0) * 0.8,
      fill: "transparent",
      stroke: selectedFrame.innerBorder,
      strokeWidth: borderW / 2,
      selectable: false,
      evented: false,
    });

    const stencil = new fabric.Rect({
      left,
      top,
      width: frameW,
      height: frameH,
      rx: (selectedFrame.rx || 0) * 0.6,
      ry: (selectedFrame.ry || 0) * 0.6,
      selectable: false,
      evented: false,
      fill: "#ffffff",
      stroke: "#e0e0e0",
      strokeWidth: 1,
    });

    const decorations = createDecorativeElements(frameW, frameH, left, top, selectedFrame);

    stencilRef.current = stencil;
    frameObjectsRef.current = [outerFrame, innerFrame, stencil, ...decorations];

    canvas.add(outerFrame);
    canvas.add(stencil);
    canvas.add(innerFrame);
    decorations.forEach(dec => canvas.add(dec));

    if (imgObjectRef.current) {
      const clipRect = new fabric.Rect({
        left: stencil.left,
        top: stencil.top,
        width: stencil.width,
        height: stencil.height,
        rx: stencil.rx,
        ry: stencil.ry,
        absolutePositioned: true,
      });
      imgObjectRef.current.clipPath = clipRect;

      const img = imgObjectRef.current;
      const scale = Math.max(stencil.width / img.width, stencil.height / img.height);
      img.set({
        left: stencil.left,
        top: stencil.top,
        scaleX: scale,
        scaleY: scale,
      });
      img.setCoords();

      try {
        canvas.moveTo(outerFrame, 0);
        canvas.moveTo(stencil, 1);
        canvas.moveTo(img, 2);
        canvas.moveTo(innerFrame, 3);
        decorations.forEach((dec, idx) => canvas.moveTo(dec, 4 + idx));
      } catch (e) {
        canvas.sendToBack(outerFrame);
        canvas.sendToBack(stencil);
        canvas.bringToFront(img);
        canvas.bringToFront(innerFrame);
        decorations.forEach(dec => canvas.bringToFront(dec));
      }
    }

    canvas.requestRenderAll();
  }, [selectedFrame, width, height, createDecorativeElements]);

  // Load image when imageSrc changes
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const stencil = stencilRef.current;

    if (imgObjectRef.current) {
      try {
        canvas.remove(imgObjectRef.current);
      } catch (e) {}
      imgObjectRef.current = null;
    }

    if (!imageSrc || !stencil) {
      canvas.requestRenderAll();
      return;
    }

    fabric.Image.fromURL(
      imageSrc,
      (img) => {
        const sW = stencil.width;
        const sH = stencil.height;
        const scale = Math.max(sW / img.width, sH / img.height);

        img.set({
          left: stencil.left,
          top: stencil.top,
          originX: "left",
          originY: "top",
          scaleX: scale,
          scaleY: scale,
          hasBorders: false,
          cornerStyle: "circle",
          transparentCorners: false,
        });

        const clipRect = new fabric.Rect({
          left: stencil.left,
          top: stencil.top,
          width: stencil.width,
          height: stencil.height,
          rx: stencil.rx,
          ry: stencil.ry,
          absolutePositioned: true,
        });

        img.clipPath = clipRect;

        img.setControlsVisibility({
          mt: false,
          mb: false,
          ml: false,
          mr: false,
        });

        imgObjectRef.current = img;
        canvas.add(img);

        canvas.off("object:moving");
        canvas.off("object:scaling");
        canvas.off("object:modified");

        const outerFrame = frameObjectsRef.current[0];
        const innerFrame = frameObjectsRef.current[1];
        const decorations = frameObjectsRef.current.slice(3);
        
        try {
          if (outerFrame) canvas.moveTo(outerFrame, 0);
          if (stencil) canvas.moveTo(stencil, 1);
          canvas.moveTo(img, 2);
          if (innerFrame) canvas.moveTo(innerFrame, 3);
          decorations.forEach((dec, idx) => canvas.moveTo(dec, 4 + idx));
        } catch (e) {
          if (stencil) canvas.sendToBack(stencil);
          if (outerFrame) canvas.sendToBack(outerFrame);
          canvas.bringToFront(img);
          if (innerFrame) canvas.bringToFront(innerFrame);
          decorations.forEach(dec => canvas.bringToFront(dec));
        }

        img.set({
          selectable: true,
          evented: true,
        });

        canvas.on("object:moving", (e) => {
          if (e.target === img) {
            constrainImageToStencil(img, stencil);
            canvas.requestRenderAll();
          }
        });

        canvas.on("object:scaling", (e) => {
          if (e.target === img) {
            const minScale = Math.max(stencil.width / img.width, stencil.height / img.height) * 0.9;
            if (img.scaleX < minScale) {
              img.scaleX = img.scaleY = minScale;
            }
            constrainImageToStencil(img, stencil);
            canvas.requestRenderAll();
          }
        });

        canvas.on("object:modified", (e) => {
          if (e.target === img) {
            dispatch(
              setTransform({
                left: img.left,
                top: img.top,
                scaleX: img.scaleX,
                scaleY: img.scaleY,
                angle: img.angle || 0,
              })
            );
          }
        });

        dispatch(
          setTransform({
            left: img.left,
            top: img.top,
            scaleX: img.scaleX,
            scaleY: img.scaleY,
            angle: img.angle || 0,
          })
        );

        canvas.requestRenderAll();
      },
      { crossOrigin: "anonymous" }
    );
  }, [imageSrc, dispatch]);

  return (
    <div
      style={{
        border: "1px solid #e0e0e0",
        padding: "16px",
        backgroundColor: "#ffffff",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
    >
      <canvas id="stencil-canvas" ref={canvasRef} />
      <div
        style={{
          marginTop: "12px",
          fontSize: "13px",
          color: "#666",
          textAlign: "center",
        }}
      >
        <strong>Controls:</strong> Drag to move • Use corner handles to zoom • Click Reset to restore
      </div>
    </div>
  );
}