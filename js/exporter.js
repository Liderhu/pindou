/**
 * 导出模块
 * 支持 PNG、CSV、JSON 导出
 */
const Exporter = (() => {
    // 下载辅助函数
    function download(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    // 导出 PNG（高清版）
    function exportPng(matchedGrid, width, height) {
        const cellSize = 30;
        const canvas = GridRenderer.renderHighRes(matchedGrid, width, height, cellSize);
        canvas.toBlob(blob => {
            download(blob, `拼豆图纸_${width}x${height}.png`);
        }, 'image/png');
    }

    // 导出 CSV 购物清单
    function exportCsv(matchedGrid) {
        const stats = Legend.getStats(matchedGrid);
        const rows = [['色号', '颜色名称', 'HEX', '数量', '占比']];
        stats.forEach(s => {
            rows.push([s.code, s.name, s.hex, String(s.count), s.pct + '%']);
        });
        const csv = '﻿' + rows.map(r => r.join(',')).join('\n');
        download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), '拼豆购物清单.csv');
    }

    // 导出 JSON
    function exportJson(matchedGrid, width, height) {
        const grid = matchedGrid.map(entry => entry ? entry.code : null);
        const stats = Legend.getStats(matchedGrid);
        const data = {
            version: 1,
            width,
            height,
            grid,
            colorStats: stats,
        };
        const json = JSON.stringify(data, null, 2);
        download(new Blob([json], { type: 'application/json' }), `拼豆图纸_${width}x${height}.json`);
    }

    return { exportPng, exportCsv, exportJson };
})();
