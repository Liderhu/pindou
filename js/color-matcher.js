/**
 * 颜色匹配模块
 * 使用 CIE LAB 色彩空间 (CIE76 ΔE) + 饱和度惩罚
 */
const ColorMatcher = (() => {
    // D65 白点
    const D65_X = 0.95047;
    const D65_Y = 1.0;
    const D65_Z = 1.08883;

    // sRGB gamma 转换
    function srgbToLinear(c) {
        c = c / 255;
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }

    // RGB -> XYZ (D65)
    function rgbToXyz(r, g, b) {
        const rl = srgbToLinear(r);
        const gl = srgbToLinear(g);
        const bl = srgbToLinear(b);
        return [
            0.4124564 * rl + 0.3575761 * gl + 0.1804375 * bl,
            0.2126729 * rl + 0.7151522 * gl + 0.0721750 * bl,
            0.0193339 * rl + 0.1191920 * gl + 0.9503041 * bl,
        ];
    }

    // XYZ -> LAB
    function xyzToLab(x, y, z) {
        const f = t => t > 0.008856 ? Math.cbrt(t) : (7.787 * t) + 16 / 116;
        const fx = f(x / D65_X);
        const fy = f(y / D65_Y);
        const fz = f(z / D65_Z);
        return [
            116 * fy - 16,
            500 * (fx - fy),
            200 * (fy - fz),
        ];
    }

    // RGB -> LAB
    function rgbToLab(r, g, b) {
        const [x, y, z] = rgbToXyz(r, g, b);
        return xyzToLab(x, y, z);
    }

    // RGB -> HSL (用于饱和度惩罚)
    function rgbToHsl(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        return [h * 360, s, l];
    }

    // 预计算色卡的 LAB 和 HSL 值
    let paletteLAB = null;

    function initPalette() {
        if (paletteLAB) return;
        paletteLAB = COLOR_TABLE.map(c => ({
            ...c,
            lab: rgbToLab(c.rgb[0], c.rgb[1], c.rgb[2]),
            hsl: rgbToHsl(c.rgb[0], c.rgb[1], c.rgb[2]),
        }));
    }

    // 加权颜色距离：CIE76 ΔE + 饱和度惩罚
    // 当原图颜色鲜艳但匹配结果偏灰时，加惩罚避免把亮色匹配成灰暗色
    function colorDistance(targetLab, targetSat, entry) {
        const dE = Math.sqrt(
            Math.pow(targetLab[0] - entry.lab[0], 2) +
            Math.pow(targetLab[1] - entry.lab[1], 2) +
            Math.pow(targetLab[2] - entry.lab[2], 2)
        );
        let satPenalty = 0;
        if (targetSat > 0.7 && entry.hsl[1] < 0.5) {
            satPenalty = (targetSat - entry.hsl[1]) * 50;
        }
        return dE + satPenalty;
    }

    // 找到最接近的色号
    function findNearest(r, g, b) {
        initPalette();
        const targetLab = rgbToLab(r, g, b);
        const targetHsl = rgbToHsl(r, g, b);
        let minDist = Infinity;
        let nearest = null;
        for (const entry of paletteLAB) {
            const dist = colorDistance(targetLab, targetHsl[1], entry);
            if (dist < minDist) {
                minDist = dist;
                nearest = entry;
            }
        }
        return nearest;
    }

    // 批量匹配像素数组 [r,g,b,a, r,g,b,a, ...]
    function matchPixels(pixels, width, height) {
        initPalette();
        const result = new Array(width * height);
        for (let i = 0; i < width * height; i++) {
            const offset = i * 4;
            const r = pixels[offset];
            const g = pixels[offset + 1];
            const b = pixels[offset + 2];
            const a = pixels[offset + 3];
            if (a < 128) {
                result[i] = null; // 透明
            } else {
                result[i] = findNearest(r, g, b);
            }
        }
        return result;
    }

    return { rgbToLab, findNearest, matchPixels, initPalette };
})();
