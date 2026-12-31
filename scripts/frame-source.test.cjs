const test = require("node:test");
const assert = require("node:assert/strict");
const {orderedFrames} = require("./frame-source.cjs");

function mockPages(n, failAt) {
    const calls = [];
    const pages = Array.from({length:n}, (_,id) => ({
        async evaluate(fn, time) {
            const frame = Math.round(time*60);
            assert.equal(id, frame%n);
            calls.push(frame);
            if (frame === failAt) throw Error("frame failed");
            if (!id) await new Promise(resolve=>setTimeout(resolve,8));
            return Buffer.from([frame]).toString("base64");
        }
    }));
    return {pages,calls};
}

test("out-of-order workers still send consecutive frames and hold the last image", async()=>{
    const {pages,calls}=mockPages(4);
    const out=[];
    for await (const image of orderedFrames(pages,10,6,60)) out.push(image[0]);
    assert.deepEqual(out,[0,1,2,3,4,5,6,6,6,6]);
    assert.deepEqual(calls,[0,1,2,3,4,5,6]);
});

test("preview never renders past requested frame count",async()=>{
    const {pages,calls}=mockPages(4);
    const out=[];
    for await (const image of orderedFrames(pages,2,100,60)) out.push(image[0]);
    assert.deepEqual(out,[0,1]);
    assert.deepEqual(calls,[0,1]);
});

test("a later page failing early stops the stream in order",async()=>{
    const {pages}=mockPages(4,2);
    const out=[];
    await assert.rejects(async()=>{
        for await (const image of orderedFrames(pages,8,7,60)) out.push(image[0]);
    },/frame failed/);
    assert.deepEqual(out,[0,1]);
});
