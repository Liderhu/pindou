/**
 * 网格渲染模块
 * 使用 Canvas 渲染带坐标编号的拼豆图纸
 */
const GridRenderer = (() => {
    const MARGIN_LEFT = 45;
    const MARGIN_TOP = 30;

    // 根据网格大小自适应单元格尺寸
    function calcCellSize(width, height) {
        const max = Math.max(width, height);
        if (max <= 20) return 28;
        if (max <= 29) return 24;
        if (max <= 40) return 18;
        if (max <= 58) return 14;
        if (max <= 80) return 10;
        if (max <= 116) return 8;
        if (max <= 150) return 6;
        return 4;
    }

    // 获取适合格子大小的色号显示文本
    function getCodeText(code, cellSize) {
        if (cellSize >= 14) return code;           // "A1", "B12"
        if (cellSize >= 7) return code;            // 色号本身已经很短，直接显示
        return '';  // 太小不显示
    }

    // 渲染图纸
    function render(canvas, matchedGrid, width, height, showCode) {
        const cellSize = calcCellSize(width, height);
        const canvasW = MARGIN_LEFT + width * cellSize + 1;
        const canvasH = MARGIN_TOP + height * cellSize + 1;
        canvas.width = canvasW;
        canvas.height = canvasH;
        const ctx = canvas.getContext('2d');

        // 背景
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvasW, canvasH);

        // 行号（左侧）
        ctx.fillStyle = '#333';
        ctx.font = `${Math.max(8, Math.min(12, cellSize * 0.6))}px monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let row = 0; row < height; row++) {
            ctx.fillText(
                String(row + 1),
                MARGIN_LEFT - 5,
                MARGIN_TOP + row * cellSize + cellSize / 2
            );
        }

        // 列号（顶部）
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        for (let col = 0; col < width; col++) {
            ctx.fillText(
                String(col + 1),
                MARGIN_LEFT + col * cellSize + cellSize / 2,
                MARGIN_TOP - 4
            );
        }

        // 绘制格子
        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                const idx = row * width + col;
                const color = matchedGrid[idx];
                const x = MARGIN_LEFT + col * cellSize;
                const y = MARGIN_TOP + row * cellSize;

                if (color) {
                    ctx.fillStyle = color.hex;
                    ctx.fillRect(x, y, cellSize, cellSize);
                } else {
                    // 透明/无豆
                    ctx.fillStyle = '#F0F0F0';
                    ctx.fillRect(x, y, cellSize, cellSize);
                    ctx.strokeStyle = '#CCC';
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + cellSize, y + cellSize);
                    ctx.moveTo(x + cellSize, y);
                    ctx.lineTo(x, y + cellSize);
                    ctx.stroke();
                }

                // 网格线
                ctx.strokeStyle = '#E0E0E0';
                ctx.lineWidth = 0.5;
                ctx.strokeRect(x, y, cellSize, cellSize);

                // 色号文字 - 根据格子大小动态显示
                if (showCode && color) {
                    const text = getCodeText(color.code, cellSize);
                    if (text) {
                        const fontSize = Math.max(6, Math.min(10, cellSize * 0.45));
                        ctx.fillStyle = getContrastColor(color.rgb);
                        ctx.font = `${fontSize}px monospace`;
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(text, x + cellSize / 2, y + cellSize / 2);
                    }
                }
            }
        }
    }

    // 根据背景色亮度选择黑色或白色文字
    function getContrastColor(rgb) {
        const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
        return lum > 0.5 ? '#000000' : '#FFFFFF';
    }

    // 生成高清导出版本
    function renderHighRes(matchedGrid, width, height, cellSize) {
        const canvas = document.createElement('canvas');
        const mLeft = cellSize * 2;
        const mTop = cellSize * 1.5;
        canvas.width = mLeft + width * cellSize + 1;
        canvas.height = mTop + height * cellSize + 1;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 行号
        ctx.fillStyle = '#333';
        ctx.font = `${Math.max(8, Math.min(14, cellSize * 0.55))}px monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let row = 0; row < height; row++) {
            ctx.fillText(String(row + 1), mLeft - 6, mTop + row * cellSize + cellSize / 2);
        }

        // 列号
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        for (let col = 0; col < width; col++) {
            ctx.fillText(String(col + 1), mLeft + col * cellSize + cellSize / 2, mTop - 5);
        }

        // 格子
        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                const idx = row * width + col;
                const color = matchedGrid[idx];
                const x = mLeft + col * cellSize;
                const y = mTop + row * cellSize;

                if (color) {
                    ctx.fillStyle = color.hex;
                    ctx.fillRect(x, y, cellSize, cellSize);
                } else {
                    ctx.fillStyle = '#F0F0F0';
                    ctx.fillRect(x, y, cellSize, cellSize);
                    ctx.strokeStyle = '#CCC';
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + cellSize, y + cellSize);
                    ctx.moveTo(x + cellSize, y);
                    ctx.lineTo(x, y + cellSize);
                    ctx.stroke();
                }
                ctx.strokeStyle = '#E0E0E0';
                ctx.lineWidth = 0.5;
                ctx.strokeRect(x, y, cellSize, cellSize);

                // 导出版本也显示色号
                if (color) {
                    const text = getCodeText(color.code, cellSize);
                    if (text) {
                        ctx.fillStyle = getContrastColor(color.rgb);
                        ctx.font = `${Math.max(7, Math.min(12, cellSize * 0.45))}px monospace`;
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(text, x + cellSize / 2, y + cellSize / 2);
                    }
                }
            }
        }
        return canvas;
    }

    return { render, renderHighRes };
})();
