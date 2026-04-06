export function canvasToFile(canvas: HTMLCanvasElement, fileName = 'image.png', mimeType = 'image/png') {
    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (blob) {
                const file = new File([blob], fileName, { type: mimeType });
                resolve(file);
            } else {
                reject(new Error('Failed to create blob from canvas'));
            }
        }, mimeType);
    });
}