'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { hexToHsl, hslToHex, getColorRecommendations, type ColorRecommendation } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ColorWheelPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

type SelectionMode = 'free' | 'recommended';

export function ColorWheelPicker({ colors, onChange }: ColorWheelPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<SelectionMode>('free');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recommendations, setRecommendations] = useState<ColorRecommendation[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [currentColor, setCurrentColor] = useState(colors[0] || '#5135FF');

  const color1 = colors[0] || '#5135FF';
  const color2 = colors[1] || '#FF5828';

  useEffect(() => {
    drawColorWheel();
  }, []);

  useEffect(() => {
    if (colors[0]) {
      setCurrentColor(colors[0]);
      setRecommendations(getColorRecommendations(colors[0]));
    }
  }, [colors]);

  const drawColorWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = (angle + 1) * Math.PI / 180;

      for (let s = 0; s <= 100; s += 2) {
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        const hslColor = `hsl(${angle}, ${s}%, 50%)`;
        gradient.addColorStop(0, `hsl(${angle}, ${s}%, 100%)`);
        gradient.addColorStop(1, hslColor);

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    }

    const whiteGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    whiteGradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    whiteGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = whiteGradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
  };

  const getColorFromPosition = (x: number, y: number): string => {
    const canvas = canvasRef.current;
    if (!canvas) return currentColor;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > radius) return currentColor;

    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    const saturation = (distance / radius) * 100;
    const lightness = 50;

    return hslToHex({ h: angle, s: saturation, l: lightness });
  };

  const handleWheelInteraction = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX: number, clientY: number;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);

    const color = getColorFromPosition(x, y);
    setCurrentColor(color);

    if (mode === 'free') {
      const newColors = [...colors];
      newColors[selectedIndex] = color;
      onChange(newColors);
    } else {
      const newColors = [color, ...getColorRecommendations(color).find(r => r.type === 'complementary')?.colors.slice(1) || []];
      onChange(newColors.slice(0, 2));
      setRecommendations(getColorRecommendations(color));
    }
  }, [colors, mode, selectedIndex, onChange]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    handleWheelInteraction(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      handleWheelInteraction(e);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    handleWheelInteraction(e);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      handleWheelInteraction(e);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const selectRecommendation = (rec: ColorRecommendation) => {
    onChange(rec.colors.slice(0, Math.max(2, rec.colors.length)));
  };

  const handleColorInputChange = (index: number, value: string) => {
    const newColors = [...colors];
    newColors[index] = value;
    onChange(newColors);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <h3 className="font-display font-semibold text-lg">色彩选择器</h3>
        <div className="flex bg-muted rounded-lg p-1">
          <button
            onClick={() => setMode('free')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
              mode === 'free' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            自由选择
          </button>
          <button
            onClick={() => setMode('recommended')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
              mode === 'recommended' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            推荐选择
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            className="w-64 h-64 sm:w-72 sm:h-72 rounded-full cursor-crosshair border-2 border-border shadow-lg"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          />
        </div>
      </div>

      {mode === 'free' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>选择要修改的颜色：</span>
          </div>
          <div className="flex gap-2">
            {[0, 1].map((index) => (
              <button
                key={index}
                onClick={() => setSelectedIndex(index)}
                className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                  selectedIndex === index ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-border/80'
                }`}
              >
                <div
                  className="w-full h-10 rounded-lg mb-2"
                  style={{ backgroundColor: colors[index] || '#000000' }}
                />
                <input
                  type="text"
                  value={(colors[index] || '#000000').toUpperCase()}
                  onChange={(e) => handleColorInputChange(index, e.target.value)}
                  className="w-full text-center font-mono text-sm bg-transparent border-none focus:outline-none"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'recommended' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>为您推荐的颜色组合：</span>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {recommendations.map((rec) => (
              <button
                key={rec.type}
                onClick={() => selectRecommendation(rec)}
                className="p-3 rounded-xl border border-border hover:border-primary/50 hover:bg-muted/50 transition-all text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{rec.name}</span>
                </div>
                <div className="flex gap-1">
                  {rec.colors.slice(0, 4).map((color, i) => (
                    <div
                      key={i}
                      className="flex-1 h-8 rounded-md"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-border">
        <div className="text-sm text-muted-foreground mb-2">当前渐变预览</div>
        <div
          className="w-full h-16 rounded-xl"
          style={{
            background: `linear-gradient(135deg, ${color1}, ${color2})`
          }}
        />
      </div>
    </div>
  );
}
