/**
 * 主入口 - 事件绑定与流程编排
 */
(() => {
    // DOM 元素
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const previewArea = document.getElementById('previewArea');
    const previewImg = document.getElementById('previewImg');
    const clearBtn = document.getElementById('clearBtn');
    const customWidth = document.getElementById('customWidth');
    const customHeight = document.getElementById('customHeight');
    const whiteBg = document.getElementById('whiteBg');
    const showCode = document.getElementById('showCode');
    const generateBtn = document.getElementById('generateBtn');
    const patternSection = document.getElementById('patternSection');
    const patternCanvas = document.getElementById('patternCanvas');
    const patternContainer = document.getElementById('patternContainer');
    const legendSection = document.getElementById('legendSection');
    const legendBody = document.getElementById('legendBody');
    const legendSummary = document.getElementById('legendSummary');
    const legendSearch = document.getElementById('legendSearch');
    const legendSort = document.getElementById('legendSort');
    const exportPngBtn = document.getElementById('exportPng');
    const exportCsvBtn = document.getElementById('exportCsv');
    const exportJsonBtn = document.getElementById('exportJson');
    const printBtn = document.getElementById('printBtn');
    const zoomIn = document.getElementById('zoomIn');
    const zoomOut = document.getElementById('zoomOut');
    const zoomFit = document.getElementById('zoomFit');
    const zoomLevel = document.getElementById('zoomLevel');

    // 状态
    let uploadedFile = null;
    let matchedGrid = null;
    let gridWidth = 29;
    let gridHeight = 29;
    let currentZoom = 1;

    // === 尺寸预设按钮 ===
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            customWidth.value = btn.dataset.w;
            customHeight.value = btn.dataset.h;
        });
    });

    // === 上传区域 ===
    uploadZone.addEventListener('click', () => fileInput.click());

    uploadZone.addEventListener('dragover', e => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });
    uploadZone.addEventListener('drop', e => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleFile(file);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files[0]) handleFile(fileInput.files[0]);
    });

    clearBtn.addEventListener('click', () => {
        uploadedFile = null;
        uploadZone.style.display = '';
        previewArea.style.display = 'none';
        fileInput.value = '';
        generateBtn.disabled = true;
    });

    function handleFile(file) {
        uploadedFile = file;
        const reader = new FileReader();
        reader.onload = e => {
            previewImg.src = e.target.result;
            uploadZone.style.display = 'none';
            previewArea.style.display = '';
            generateBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }

    // === 生成图纸 ===
    generateBtn.addEventListener('click', () => {
        if (!uploadedFile) return;

        gridWidth = parseInt(customWidth.value) || 29;
        gridHeight = parseInt(customHeight.value) || 29;
        gridWidth = Math.max(5, Math.min(300, gridWidth));
        gridHeight = Math.max(5, Math.min(300, gridHeight));
        customWidth.value = gridWidth;
        customHeight.value = gridHeight;

        generateBtn.disabled = true;
        generateBtn.textContent = '生成中...';

        ImageProcessor.processUpload(
            uploadedFile,
            gridWidth,
            gridHeight,
            whiteBg.checked,
            (pixels, w, h) => {
                matchedGrid = ColorMatcher.matchPixels(pixels, w, h);
                renderAll();
                generateBtn.disabled = false;
                generateBtn.textContent = '生成图纸';
            }
        );
    });

    // === 渲染全部 ===
    function renderAll() {
        if (!matchedGrid) return;

        // 渲染图纸
        patternSection.style.display = '';
        GridRenderer.render(patternCanvas, matchedGrid, gridWidth, gridHeight, showCode.checked);

        // 渲染图例
        legendSection.style.display = '';
        Legend.render(matchedGrid, legendBody, legendSummary, legendSearch.value, legendSort.value);

        // 重置缩放
        currentZoom = 1;
        applyZoom();

        // 滚动到图纸
        patternSection.scrollIntoView({ behavior: 'smooth' });
    }

    // 显示色号变更时重新渲染
    showCode.addEventListener('change', () => {
        if (matchedGrid) {
            GridRenderer.render(patternCanvas, matchedGrid, gridWidth, gridHeight, showCode.checked);
        }
    });

    // === 图例搜索和排序 ===
    legendSearch.addEventListener('input', () => {
        if (matchedGrid) {
            Legend.render(matchedGrid, legendBody, legendSummary, legendSearch.value, legendSort.value);
        }
    });
    legendSort.addEventListener('change', () => {
        if (matchedGrid) {
            Legend.render(matchedGrid, legendBody, legendSummary, legendSearch.value, legendSort.value);
        }
    });

    // === 导出按钮 ===
    exportPngBtn.addEventListener('click', () => {
        if (matchedGrid) Exporter.exportPng(matchedGrid, gridWidth, gridHeight);
    });
    exportCsvBtn.addEventListener('click', () => {
        if (matchedGrid) Exporter.exportCsv(matchedGrid);
    });
    exportJsonBtn.addEventListener('click', () => {
        if (matchedGrid) Exporter.exportJson(matchedGrid, gridWidth, gridHeight);
    });
    printBtn.addEventListener('click', () => window.print());

    // === 缩放控制 ===
    function applyZoom() {
        patternCanvas.style.transform = `scale(${currentZoom})`;
        zoomLevel.textContent = `${Math.round(currentZoom * 100)}%`;
    }

    zoomIn.addEventListener('click', () => {
        currentZoom = Math.min(5, currentZoom + 0.25);
        applyZoom();
    });
    zoomOut.addEventListener('click', () => {
        currentZoom = Math.max(0.25, currentZoom - 0.25);
        applyZoom();
    });
    zoomFit.addEventListener('click', () => {
        if (!patternCanvas.width) return;
        const containerW = patternContainer.clientWidth - 48;
        const canvasW = patternCanvas.width;
        currentZoom = Math.min(1, containerW / canvasW);
        applyZoom();
    });
})();
