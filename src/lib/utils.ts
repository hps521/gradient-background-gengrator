import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function colorToParam(color: string): string {
  if (color.startsWith('#')) {
    return 'hex_' + color.slice(1);
  }
  return color;
}

export function paramToColor(param: string): string {
  if (param.startsWith('hex_')) {
    return '#' + param.slice(4);
  }
  return param;
}

// RGB 接口
export interface RGB {
  r: number;
  g: number;
  b: number;
}

// HSL 接口
export interface HSL {
  h: number;
  s: number;
  l: number;
}

// HEX 转 RGB
export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

// RGB 转 HEX
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

// RGB 转 HSL
export function rgbToHsl(rgb: RGB): HSL {
  let { r, g, b } = rgb;
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h, s: s * 100, l: l * 100 };
}

// HSL 转 RGB
export function hslToRgb(hsl: HSL): RGB {
  let { h, s, l } = hsl;
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (60 <= h && h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (120 <= h && h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (180 <= h && h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (240 <= h && h < 300) {
    r = x;
    g = 0;
    b = c;
  } else if (300 <= h && h < 360) {
    r = c;
    g = 0;
    b = x;
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255)
  };
}

// HEX 转 HSL
export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

// HSL 转 HEX
export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

// 色彩推荐接口
export interface ColorRecommendation {
  type: 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic';
  name: string;
  colors: string[];
}

// 获取色彩推荐
export function getColorRecommendations(hex: string): ColorRecommendation[] {
  const hsl = hexToHsl(hex);
  const { h, s, l } = hsl;

  const recommendations: ColorRecommendation[] = [];

  // 互补色 - 180度
  const complementaryHue = (h + 180) % 360;
  recommendations.push({
    type: 'complementary',
    name: '互补色',
    colors: [hex, hslToHex({ h: complementaryHue, s, l })]
  });

  // 邻近色 - ±30度
  const analogousColors = [
    hslToHex({ h: (h - 30 + 360) % 360, s, l }),
    hex,
    hslToHex({ h: (h + 30) % 360, s, l })
  ];
  recommendations.push({
    type: 'analogous',
    name: '邻近色',
    colors: analogousColors
  });

  // 三元色 - 120度间隔
  const triadicColors = [
    hex,
    hslToHex({ h: (h + 120) % 360, s, l }),
    hslToHex({ h: (h + 240) % 360, s, l })
  ];
  recommendations.push({
    type: 'triadic',
    name: '三元色',
    colors: triadicColors
  });

  // 分裂互补 - 150度和210度
  const splitCompColors = [
    hex,
    hslToHex({ h: (h + 150) % 360, s, l }),
    hslToHex({ h: (h + 210) % 360, s, l })
  ];
  recommendations.push({
    type: 'split-complementary',
    name: '分裂互补',
    colors: splitCompColors
  });

  // 四元色 - 90度间隔
  const tetradicColors = [
    hex,
    hslToHex({ h: (h + 90) % 360, s, l }),
    hslToHex({ h: (h + 180) % 360, s, l }),
    hslToHex({ h: (h + 270) % 360, s, l })
  ];
  recommendations.push({
    type: 'tetradic',
    name: '四元色',
    colors: tetradicColors
  });

  return recommendations;
}
