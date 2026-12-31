const test = require("node:test");
const assert = require("node:assert/strict");
const WebSocket = require("ws");
const {transport} = require("./frame-transport.cjs");
const {orderedFrames} = require("./frame-source.cjs");

const info = {width:16, height:8};
function mockPage(bad=false) {
    let client;
    return {
        async evaluate(fn,arg) {
            if (arg.url) {
                const url = new URL(arg.url);
                assert.equal(url.hostname,"127.0.0.1");
                client = new WebSocket(url);
                await require("node:events").once(client,"open");
                return;
            }
            const image = Buffer.alloc(64);
            image.writeUInt32BE(0x89504e47);
            image.writeUInt32BE(info.width,16);
            image.writeUInt32BE(info.height,20);
            image.write("IEND",56);
            image[32]=Math.round(arg*60);
            client.send(bad ? image.subarray(0,31) : image);
        }
    };
}

test("binary channel keeps page order and repeats only the requested tail",async t=>{
    const pages=[mockPage(),mockPage()];
    const channel=await transport(pages,info,60,"binary");
    t.after(()=>channel.close());
    const received=[];
    for await (const frame of orderedFrames(pages,7,4,60,channel.read)) received.push(frame[32]);
    assert.deepEqual(received,[0,1,2,3,4,4,4]);
});

test("truncated images stop export",async t=>{
    const page=mockPage(true);
    const channel=await transport([page],info,60,"binary");
    t.after(()=>channel.close());
    await assert.rejects(channel.read(page,0),/PNG/);
});

test("auto falls back when browser connection is blocked, forced mode rejects",async()=>{
    const pages=[{evaluate:async()=>{throw Error("blocked")}}];
    const channel=await transport(pages,info,60);
    assert.equal(channel.read,undefined);
    channel.close();
    await assert.rejects(transport(pages,info,60,"binary"),/blocked/);
});
