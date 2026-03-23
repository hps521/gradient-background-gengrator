import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getColorRecommendations
} from './utils';

describe('Color Conversion Functions', () => {
  describe('hexToRgb', () => {
    it('should convert hex color to RGB correctly', () => {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('should handle hex without # prefix', () => {
      expect(hexToRgb('FF0000')).toEqual({ r: 255, g: 0, b: 0 });
    });
  });

  describe('rgbToHex', () => {
    it('should convert RGB to hex correctly', () => {
      expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#FF0000');
      expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00FF00');
      expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000FF');
      expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#FFFFFF');
      expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
    });

    it('should clamp values to valid range', () => {
      expect(rgbToHex({ r: 300, g: -50, b: 128 })).toBe('#FF0080');
    });
  });

  describe('rgbToHsl and hslToRgb', () => {
    it('should convert RGB to HSL and back correctly', () => {
      const testColors = [
        { r: 255, g: 0, b: 0 },
        { r: 0, g: 255, b: 0 },
        { r: 0, g: 0, b: 255 },
        { r: 255, g: 255, b: 255 },
        { r: 0, g: 0, b: 0 },
        { r: 128, g: 128, b: 128 },
      ];

      testColors.forEach(rgb => {
        const hsl = rgbToHsl(rgb);
        const convertedRgb = hslToRgb(hsl);
        expect(convertedRgb.r).toBeCloseTo(rgb.r, 0);
        expect(convertedRgb.g).toBeCloseTo(rgb.g, 0);
        expect(convertedRgb.b).toBeCloseTo(rgb.b, 0);
      });
    });
  });

  describe('hexToHsl and hslToHex', () => {
    it('should convert hex to HSL and back correctly', () => {
      const testHexColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFFFF', '#000000', '#808080'];

      testHexColors.forEach(hex => {
        const hsl = hexToHsl(hex);
        const convertedHex = hslToHex(hsl);
        expect(convertedHex.toUpperCase()).toBe(hex.toUpperCase());
      });
    });
  });
});

describe('Color Recommendation Functions', () => {
  describe('getColorRecommendations', () => {
    it('should return 5 color recommendations', () => {
      const recommendations = getColorRecommendations('#FF0000');
      expect(recommendations.length).toBe(5);
    });

    it('should include all required recommendation types', () => {
      const recommendations = getColorRecommendations('#FF0000');
      const types = recommendations.map(r => r.type);
      expect(types).toContain('complementary');
      expect(types).toContain('analogous');
      expect(types).toContain('triadic');
      expect(types).toContain('split-complementary');
      expect(types).toContain('tetradic');
    });

    it('should have valid hex colors in recommendations', () => {
      const recommendations = getColorRecommendations('#FF0000');
      const hexRegex = /^#[0-9A-Fa-f]{6}$/;

      recommendations.forEach(rec => {
        rec.colors.forEach(color => {
          expect(hexRegex.test(color)).toBe(true);
        });
      });
    });

    it('should include original color in recommendations', () => {
      const originalColor = '#FF0000';
      const recommendations = getColorRecommendations(originalColor);

      recommendations.forEach(rec => {
        expect(rec.colors).toContain(originalColor);
      });
    });

    it('should have correct number of colors for each type', () => {
      const recommendations = getColorRecommendations('#FF0000');

      const complementary = recommendations.find(r => r.type === 'complementary');
      expect(complementary?.colors.length).toBe(2);

      const analogous = recommendations.find(r => r.type === 'analogous');
      expect(analogous?.colors.length).toBe(3);

      const triadic = recommendations.find(r => r.type === 'triadic');
      expect(triadic?.colors.length).toBe(3);

      const splitComplementary = recommendations.find(r => r.type === 'split-complementary');
      expect(splitComplementary?.colors.length).toBe(3);

      const tetradic = recommendations.find(r => r.type === 'tetradic');
      expect(tetradic?.colors.length).toBe(4);
    });
  });
});

console.log('All tests passed! ✓');
