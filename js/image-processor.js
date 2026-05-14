/**
 * 图片处理模块
 * 负责图片上传、缩放、像素提取
 */
const ImageProcessor = (() => {
    // 逐步缩小图片以避免锯齿
    function resizeImage(img, targetW, targetH) {
        let canvas = document.createElement('canvas');
        let ctx = canvas.getContext('2d');
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(img, 0, 0);

        // 逐步缩小（每次不超过50%）
        while (w > targetW * 2 || h > targetH * 2) {
            const newW = Math.max(targetW, Math.ceil(w / 2));
            const newH = Math.max(targetH, Math.ceil(h / 2));
            const tmpCanvas = document.createElement('canvas');
            tmpCanvas.width = newW;
            tmpCanvas.height = newH;
            const tmpCtx = tmpCanvas.getContext('2d');
            tmpCtx.drawImage(canvas, 0, 0, newW, newH);
            canvas = tmpCanvas;
            w = newW;
            h = newH;
        }

        // 最终缩放
        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = targetW;
        finalCanvas.height = targetH;
        const finalCtx = finalCanvas.getContext('2d');
        finalCtx.imageSmoothingEnabled = true;
        finalCtx.imageSmoothingQuality = 'high';
        finalCtx.drawImage(canvas, 0, 0, targetW, targetH);
        return finalCanvas;
    }

    // 获取像素数据
    function getPixels(canvas) {
        const ctx = canvas.getContext('2d');
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    }

    // 处理上传的图片
    function processUpload(file, targetW, targetH, whiteBg, callback) {
        const reader = new FileReader();
        reader.onload = e => {
            const img = new Image();
            img.onload = () => {
                // 如果需要白色背景合成
                if (whiteBg) {
                    const tmpCanvas = document.createElement('canvas');
                    tmpCanvas.width = img.naturalWidth;
                    tmpCanvas.height = img.naturalHeight;
                    const tmpCtx = tmpCanvas.getContext('2d');
                    tmpCtx.fillStyle = '#FFFFFF';
                    tmpCtx.fillRect(0, 0, tmpCanvas.width, tmpCanvas.height);
                    tmpCtx.drawImage(img, 0, 0);
                    const img2 = new Image();
                    img2.onload = () => {
                        const resized = resizeImage(img2, targetW, targetH);
                        const pixels = getPixels(resized);
                        callback(pixels, targetW, targetH);
                    };
                    img2.src = tmpCanvas.toDataURL();
                } else {
                    const resized = resizeImage(img, targetW, targetH);
                    const pixels = getPixels(resized);
                    callback(pixels, targetW, targetH);
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    return { processUpload, resizeImage, getPixels };
})();
