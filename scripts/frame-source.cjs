"use strict";

async function capture(seconds) {
    await window.renderFrame(seconds);
    return window.__canvas.toDataURL("image/png").split(",")[1];
}

// One in-flight image per page. A slow frame blocks output, never reorders it.
// Attach rejection handlers immediately even while a different page is awaited.
async function readPNG(page,time) {
    return Buffer.from(await page.evaluate(capture,time),"base64");
}

async function* orderedFrames(pages, count, lastFrame, fps, read=readPNG) {
    const total = Math.min(count, lastFrame + 1);
    const queue = [];
    const schedule = i => {
        const page = pages[i % pages.length];
        queue.push(read(page, i / fps)
            .then(data => ({data}), error => ({error})));
    };
    for (let i = 0; i < Math.min(total, pages.length); i++) schedule(i);
    let image;
    for (let i = 0; i < total; i++) {
        const result = await queue.shift();
        if ("error" in result) throw result.error;
        if (i + pages.length < total) schedule(i + pages.length);
        image = result.data;
        yield image;
    }
    // Audio extending past the animation uses the exact final image.
    for (let i = total; i < count; i++) yield image;
}

module.exports = {orderedFrames};
