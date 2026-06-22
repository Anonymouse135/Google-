/**
 * PixelDrop — Color Converter Utility
 * All color format conversions: RGBA → HEX, RGB, HSL, HSV
 */

const ColorConverter = (() => {
  function rgbaToHex(r, g, b, a = 255) {
    const toHex = (v) => v.toString(16).padStart(2, '0').toUpperCase();
    const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    return a < 255 ? hex + toHex(a) : hex;
  }

  function rgbaToRgb(r, g, b) {
    return `${r}, ${g}, ${b}`;
  }

  function rgbaToRgbaStr(r, g, b, a = 255) {
    const alpha = (a / 255).toFixed(2);
    return `${r}, ${g}, ${b}, ${alpha}`;
  }

  function rgbaToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    let h, s;
    const l = (max + min) / 2;

    if (max === min) {
      h = 0;
      s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6; break;
        case gn: h = ((bn - rn) / d + 2) / 6; break;
        case bn: h = ((rn - gn) / d + 4) / 6; break;
      }
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  }

  function rgbaToHslStr(r, g, b) {
    const { h, s, l } = rgbaToHsl(r, g, b);
    return `${h}°, ${s}%, ${l}%`;
  }

  function rgbaToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    const s = max === 0 ? 0 : d / max;
    const v = max;

    if (max !== min) {
      switch (max) {
        case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6; break;
        case gn: h = ((bn - rn) / d + 2) / 6; break;
        case bn: h = ((rn - gn) / d + 4) / 6; break;
      }
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      v: Math.round(v * 100)
    };
  }

  function rgbaToHsvStr(r, g, b) {
    const { h, s, v } = rgbaToHsv(r, g, b);
    return `${h}°, ${s}%, ${v}%`;
  }

  function getAllFormats(r, g, b, a = 255) {
    return {
      hex: rgbaToHex(r, g, b, a),
      rgb: rgbaToRgb(r, g, b),
      rgba: rgbaToRgbaStr(r, g, b, a),
      hsl: rgbaToHslStr(r, g, b),
      hsv: rgbaToHsvStr(r, g, b),
      raw: { r, g, b, a }
    };
  }

  function getLuminance(r, g, b) {
    const toLinear = (c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  }

  function getContrastColor(r, g, b) {
    return getLuminance(r, g, b) > 0.179 ? '#000000' : '#FFFFFF';
  }

  return {
    rgbaToHex,
    rgbaToRgb,
    rgbaToRgbaStr,
    rgbaToHsl,
    rgbaToHslStr,
    rgbaToHsv,
    rgbaToHsvStr,
    getAllFormats,
    getLuminance,
    getContrastColor
  };
})();

if (typeof module !== 'undefined') module.exports = ColorConverter;
