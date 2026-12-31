"use strict";
const {randomUUID} = require("node:crypto");
const {once} = require("node:events");

async function connect({url,width,height}) {
    const ctx = window.__canvas.getContext("2d");
    if (!ctx || ctx.getContextAttributes?.().colorSpace !== "srgb")
        throw Error("画布不是 sRGB 2D");
    const socket = new WebSocket(url);
    await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>{
            reject(Error("本地传输连接超时"));
            socket.close();
        },5000);
        socket.onopen=()=>{clearTimeout(timer);resolve()};
        socket.onerror=()=>{clearTimeout(timer);reject(Error("本地传输连接失败"))};
    });
    window.__sendFrame = async seconds => {
        await window.renderFrame(seconds);
        if (ctx.canvas.width!==width || ctx.canvas.height!==height)
            throw Error("导出途中画布尺寸改变");
        const blob=await new Promise(resolve=>ctx.canvas.toBlob(resolve,"image/png"));
        if (!blob) throw Error("PNG 编码失败");
        socket.send(blob);
    };
}

async function receive(socket,page,time,width,height) {
    if (socket.readyState!==1) throw Error("帧连接已断开");
    const abort = new AbortController();
    const timer = setTimeout(()=>abort.abort(),30000);
    const closed = ()=>abort.abort();
    socket.once("close",closed);
    try {
        const [[image,binary]] = await Promise.all([
            once(socket,"message",{signal:abort.signal}),
            page.evaluate(t=>window.__sendFrame(t),time)
        ]);
        if (!binary || image.length<45 || image.readUInt32BE(0)!==0x89504e47 ||
            image.readUInt32BE(16)!==width || image.readUInt32BE(20)!==height ||
            image.toString("ascii",image.length-8,image.length-4)!=="IEND")
            throw Error("PNG 帧不完整或尺寸不正确");
        return image;
    } finally {
        clearTimeout(timer);
        socket.off("close",closed);
        abort.abort();
    }
}

async function transport(pages,{width,height},fps,mode="auto") {
    if (!["auto","png","binary"].includes(mode)) throw Error("传输模式无效");
    const png = {name:"无损 PNG", args:["-f","image2pipe","-framerate",String(fps),
        "-vcodec","png"],close(){}};
    const bytes=width*height*4;
    if (mode==="png" || (mode==="auto" && bytes>33554432)) return png;
    let server;
    function close() {
        if (!server) return;
        for (const client of server.clients) client.terminate();
        server.close();
    }
    try {
        const {WebSocketServer}=require("ws");
        const sockets=new Map();
        const pending=new Map(pages.map(page=>["/"+randomUUID(),page]));
        // One loopback endpoint per export, with a single-use route per page.
        server=new WebSocketServer({host:"127.0.0.1",port:0,maxPayload:bytes+height*8+65536,
            perMessageDeflate:false,verifyClient:({req})=>pending.has(req.url)});
        server.on("connection",(socket,req)=>{
            sockets.set(pending.get(req.url),socket);
            pending.delete(req.url);
            socket.on("error",()=>socket.terminate());
        });
        await once(server,"listening");
        const base="ws://127.0.0.1:"+server.address().port;
        const results=await Promise.allSettled([...pending].map(([key,page])=>
            page.evaluate(connect,{url:base+key,width,height})));
        for (const r of results) if (r.status==="rejected") throw r.reason;
        if (sockets.size!==pages.length) throw Error("页面未连接");
        return {name:"PNG 二进制",args:png.args,
            read:(page,time)=>receive(sockets.get(page),page,time,width,height),close};
    } catch(e) {
        close();
        if (mode==="binary") throw e;
        console.warn("使用无损 PNG 回退："+e.message);
        return png;
    }
}
module.exports={transport};
