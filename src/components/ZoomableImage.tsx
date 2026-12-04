
import React, { useRef, useState } from 'react';

interface ZoomableImageProps {
  src: string;
  alt?: string;
}

const ZoomableImage: React.FC<ZoomableImageProps> = ({
  src,
  alt = 'Image',
}) => {
  const [scale, setScale] = useState(1);

  const scaleRef = useRef(1);
  const initialScale = useRef(1);
  const initialDistance = useRef(0);

  const getDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;

    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      initialDistance.current = getDistance(e.touches);
      initialScale.current = scaleRef.current;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 2 || initialDistance.current === 0) {
      return;
    }

    const currentDistance = getDistance(e.touches);

    const newScale =
      initialScale.current *
      (currentDistance / initialDistance.current);

    const clampedScale = Math.min(4, Math.max(1, newScale));

    scaleRef.current = clampedScale;
    setScale(clampedScale);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      initialDistance.current = 0;
    }
  };

  const resetZoom = () => {
    scaleRef.current = 1;
    setScale(1);
  };

  return (
    <div
      className="zoom-container"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{
          transform: `scale(${scale})`,
        }}
      />

      <button onClick={resetZoom}>
        Reset zoom
      </button>

      <span>{scale.toFixed(1)}x</span>
    </div>
  );
};

export default ZoomableImage;