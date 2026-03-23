'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { hexToHsl, hslToHex, getColorRecommendations, type ColorRecommendation } from '@/lib/utils';
import { Plus, Trash2 } from 'lucide-react';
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
  const [lightness, setLightness] = useState(50);
  const [saturation, setSaturation] = useState(100);

  useEffect(() => {
    drawColorWheel();
  }, [lightness, saturation]);

  useEffect(() => {
    if (colors[0]) {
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

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, `hsl(${angle}, 0%, ${lightness}%)`);
      gradient.addColorStop(1, `hsl(${angle}, ${saturation}%, ${lightness}%)`);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  };

  const getColorFromPosition = (x: number, y: number): string => {
    const canvas = canvasRef.current;
    if (!canvas) return colors[0] || '#5135FF';

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > radius) return colors[selectedIndex] || '#5135FF';

    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    const selectedSaturation = (distance / radius) * saturation;

    return hslToHex({ h: angle, s: selectedSaturation, l: lightness });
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

    if (mode === 'free') {
      const newColors = [...colors];
      newColors[selectedIndex] = color;
      onChange(newColors);
    } else {
      const complementary = getColorRecommendations(color).find(r => r.type === 'complementary');
      if (complementary) {
        onChange(complementary.colors.slice(0, Math.min(2, colors.length)));
      }
    }
  }, [colors, mode, selectedIndex, onChange, saturation, lightness]);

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
    onChange(rec.colors.slice(0, Math.min(rec.colors.length, 8)));
  };

  const handleColorInputChange = (index: number, value: string) => {
    const newColors = [...colors];
    newColors[index] = value;
    onChange(newColors);
  };

  const addColor = () => {
    if (colors.length < 8) {
      const lastColor = colors[colors.length - 1] || '#5135FF';
      onChange([...colors, lastColor]);
    }
  };

  const removeColor = (index: number) => {
    if (colors.length > 2) {
      const newColors = colors.filter((_, i) => i !== index);
      onChange(newColors);
      if (selectedIndex >= newColors.length) {
        setSelectedIndex(newColors.length - 1);
      }
    }
  };

  const gradientPreview = colors.length > 0 
    ? `linear-gradient(135deg, ${colors.join(', ')})`
    : 'linear-gradient(135deg, #5135FF, #FF5828)';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <h3 className="font-display font-semibold text-lg">色彩选择器</h3>
          <span className="text-xs font-mono bg-muted px-2 py-1 rounded-md text-muted-foreground">
            {colors.length}/8
          </span>
        </div>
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

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">饱和度</span>
            <span className="text-sm font-mono text-muted-foreground">{saturation}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={saturation}
            onChange={(e) => setSaturation(Number(e.target.value))}
            className="w-full h-2 bg-gradient-to-r from-gray-300 to-red-500 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">明度</span>
            <span className="text-sm font-mono text-muted-foreground">{lightness}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={lightness}
            onChange={(e) => setLightness(Number(e.target.value))}
            className="w-full h-2 bg-gradient-to-r from-black via-gray-500 to-white rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      {mode === 'free' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">选择要修改的颜色：</span>
            {colors.length < 8 && (
              <Button
                variant="outline"
                size="sm"
                onClick={addColor}
                className="h-8 px-2"
              >
                <Plus className="w-4 h-4 mr-1" />
                添加颜色
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {colors.map((color, index) => (
              <div key={index} className="relative group">
                <button
                  onClick={() => setSelectedIndex(index)}
                  className={`w-full p-2 rounded-xl border-2 transition-all ${
                    selectedIndex === index ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-border/80'
                  }`}
                >
                  <div
                    className="w-full h-8 rounded-lg mb-2"
                    style={{ backgroundColor: color || '#000000' }}
                  />
                  <input
                    type="text"
                    value={(color || '#000000').toUpperCase()}
                    onChange={(e) => handleColorInputChange(index, e.target.value)}
                    className="w-full text-center font-mono text-xs bg-transparent border-none focus:outline-none"
                    onClick={(e) => e.stopPropagation()}
                  />
                </button>
                {colors.length > 2 && (
                  <button
                    onClick={() => removeColor(index)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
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
                  <span className="text-xs text-muted-foreground">{rec.colors.length}色</span>
                </div>
                <div className="flex gap-1">
                  {rec.colors.map((color, i) => (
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
          style={{ background: gradientPreview }}
        />
      </div>
    </div>
  );
}
