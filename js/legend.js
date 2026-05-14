/**
 * 色号图例模块
 * 统计每种色号的用量并渲染图例表格
 */
const Legend = (() => {
    // 统计色号用量
    function countColors(matchedGrid) {
        const counts = {};
        let total = 0;
        for (const entry of matchedGrid) {
            if (entry) {
                counts[entry.code] = (counts[entry.code] || 0) + 1;
                total++;
            }
        }
        return { counts, total };
    }

    // 渲染图例
    function render(matchedGrid, tbodyEl, summaryEl, searchQuery, sortBy) {
        const { counts, total } = countColors(matchedGrid);

        // 构建数据数组
        let items = Object.keys(counts).map(code => {
            const color = COLOR_MAP[code];
            return {
                code,
                name: color ? color.name : code,
                hex: color ? color.hex : '#000',
                rgb: color ? color.rgb : [0,0,0],
                count: counts[code],
                pct: ((counts[code] / total) * 100).toFixed(1),
            };
        });

        // 搜索过滤
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            items = items.filter(it =>
                it.code.toLowerCase().includes(q) ||
                it.name.toLowerCase().includes(q)
            );
        }

        // 排序
        switch (sortBy) {
            case 'count-desc':
                items.sort((a, b) => b.count - a.count);
                break;
            case 'count-asc':
                items.sort((a, b) => a.count - b.count);
                break;
            case 'code-asc':
                items.sort((a, b) => a.code.localeCompare(b.code));
                break;
            case 'hue':
                items.sort((a, b) => {
                    const hueA = rgbToHue(a.rgb);
                    const hueB = rgbToHue(b.rgb);
                    return hueA - hueB;
                });
                break;
        }

        // 渲染表格
        const maxCount = items.length > 0 ? Math.max(...items.map(i => i.count)) : 1;
        tbodyEl.innerHTML = items.map(it => `
            <tr>
                <td><span class="color-swatch" style="background:${it.hex}"></span></td>
                <td>${it.code}</td>
                <td>${it.name}</td>
                <td>${it.hex}</td>
                <td class="bar-cell">
                    <div class="bar-bg" style="width:${(it.count / maxCount * 100).toFixed(0)}%"></div>
                    <span class="bar-text">${it.count}</span>
                </td>
                <td>${it.pct}%</td>
            </tr>
        `).join('');

        // 汇总
        const colorTypes = Object.keys(counts).length;
        summaryEl.textContent = `共 ${colorTypes} 种颜色，${total} 颗豆子`;
    }

    // 获取 RGB 色相（用于排序）
    function rgbToHue(rgb) {
        const r = rgb[0] / 255;
        const g = rgb[1] / 255;
        const b = rgb[2] / 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const d = max - min;
        if (d === 0) return 0;
        let h;
        if (max === r) h = ((g - b) / d) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
        return h;
    }

    // 获取统计数据（供导出用）
    function getStats(matchedGrid) {
        const { counts, total } = countColors(matchedGrid);
        return Object.keys(counts).map(code => {
            const color = COLOR_MAP[code];
            return {
                code,
                name: color ? color.name : code,
                hex: color ? color.hex : '#000',
                count: counts[code],
                pct: ((counts[code] / total) * 100).toFixed(1),
            };
        }).sort((a, b) => b.count - a.count);
    }

    return { render, getStats };
})();
