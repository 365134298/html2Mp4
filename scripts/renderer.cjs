const fs = require("node:fs");
const path = require("node:path");
const { spawn, spawnSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const { pipeline } = require("node:stream/promises");
const { chromium } = require("playwright-core");

const { orderedFrames } = require("./frame-source.cjs");
const { transport } = require("./frame-transport.cjs");

const root = path.resolve(__dirname, "..");
const cfg = JSON.parse(fs.readFileSync(
    path.join(root, "config.json"), "utf8"
).replace(/^\uFEFF/, ""));

const {values: {preview,workers:workerOverride}, positionals} = require("node:util").parseArgs({
    allowPositionals:true, options:{preview:{type:"boolean"},workers:{type:"string"}}
});
const animations = path.join(root, "animations");
const output = path.join(root, "output");
const music = path.join(root, "music");

const ffmpeg = spawnSync(
    "ffmpeg", ["-version"], {stdio:"ignore"}
).status === 0
    ? "ffmpeg"
    : require("@ffmpeg-installer/ffmpeg").path;

function findBrowser() {
    const candidates = [
        cfg.browserPath,
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
        "C:/Program Files/Google/Chrome/Application/chrome.exe",
        path.join(
            process.env.LOCALAPPDATA || "",
            "Google/Chrome/Application/chrome.exe"
        )
    ];

    const result = candidates.find(
        p => p && fs.existsSync(p)
    );

    if (!result) {
        throw Error("未找到Edge或Chrome浏览器");
    }

    return result;
}

function findMusic(name) {
    const files = fs.readdirSync(music)
        .filter(f => /\.(mp3|wav|flac|m4a|aac)$/i.test(f));

    const file = files.find(
        f => path.parse(f).name === name
    ) || files.find(
        f => path.parse(f).name === "background"
    );

    return file ? path.join(music, file) : null;
}

// Keep procedural textures identical across the independent rendering pages.
function seedArtwork(seed) {
    Math.random = () => {
        seed = (seed + 0x6D2B79F5) >>> 0;
        let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
        x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
        return ((x ^ x >>> 14) >>> 0) / 4294967296;
    };
}

async function openPage(browser,file,pages,errors) {
    const page = await browser.newPage({
        viewport: {
            width: cfg.width,
            height: cfg.height
        },
        deviceScaleFactor: 1
    });

    pages.push(page);
    if (cfg.artworkSeed != null) await page.addInitScript(seedArtwork, cfg.artworkSeed);
    page.on("pageerror", e => errors.push(e.message));


    await page.goto(
        pathToFileURL(path.join(animations, file)).href,
        {waitUntil:"load"}
    );

    return page.evaluate(async () => {
        await document.fonts.ready;
        await window.filmReady;

        const canvas =
            document.getElementById("film") ||
            document.querySelector("canvas");

        if (!canvas) {
            throw Error("没有找到Canvas");
        }

        window.__canvas = canvas;

        const seekable = typeof window.seekTo==="function" || typeof window.renderFrame==="function";
        if (typeof window.seekTo === "function") {
            window.renderFrame = t => window.seekTo(t);
        } else if (typeof window.renderFrame !== "function") {
            if (
                typeof draw !== "function" ||
                typeof t !== "number"
            ) {
                throw Error("HTML缺少renderFrame接口");
            }

            window.renderFrame = seconds => {
                if (typeof run !== "undefined") run = false;
                if (typeof playing !== "undefined") playing = false;
                t = seconds;
                draw();
            };
        }

        return {
            seekable,
            width: canvas.width,
            height: canvas.height,
            duration: Number(window.videoDuration || document.querySelector("#meter[type=range]")?.max || 0)
        };
    });
}

async function render(browser, file) {
    const name = path.parse(file).name;

    const pages = [], errors = [];
    let source;
    try {
        const info = await openPage(browser,file,pages,errors);

        if (errors.length) {
            throw Error(errors.join("\n"));
        }

        if (
            info.width * cfg.height !==
            info.height * cfg.width
        ) {
            throw Error("画布和输出视频宽高比不一致");
        }

        const duration = preview
            ? Math.min(cfg.previewSeconds, info.duration || cfg.duration)
            : info.duration || cfg.duration;

        const count = Math.round(cfg.fps * duration);

        if (!Number.isFinite(count) || count < 1) {
            throw Error("时长或帧率配置错误");
        }

        const suffix = preview ? "-preview" : "";

        let target = path.join(
            output, name + suffix + ".mp4"
        );

        if (fs.existsSync(target)) {
            target = path.join(
                output,
                `${name}${suffix}-${Date.now()}.mp4`
            );
        }

        const temp = target.replace(
            /\.mp4$/, ".rendering.mp4"
        );

        const bgm = findMusic(name);

        const fps = cfg.fps;
        const lastFrame = count-1;
        const workers = Number(workerOverride ?? (info.seekable ? cfg.workers : 1) ?? 1);
        if (!Number.isInteger(workers) || workers < 1 || workers > 8)
            throw Error("workers 应为 1 到 8");
        const extra = Math.min(workers,count,lastFrame+1)-1;
        if (extra > 0) {
            const results = await Promise.allSettled(Array.from({length:extra},
                () => openPage(browser,file,pages,errors)));
            for (const result of results) {
                if (result.status==="rejected") throw result.reason;
                const other=result.value;
                if (other.width!==info.width || other.height!==info.height)
                    throw Error("并行画布规格不一致");
            }
        }
        source = await transport(pages,info,fps,process.env.HTML2MP4_TRANSPORT);
        const args = [
            "-hide_banner",
            "-loglevel", "error",
            "-y",
            ...source.args,
            "-i", "pipe:0"
        ];

        if (bgm) {
            args.push("-stream_loop", "-1", "-i", bgm);
        }

        args.push("-map", "0:v:0");

        if (bgm) args.push("-map", "1:a:0");

        args.push(
            "-vf", `scale=${cfg.width}:${cfg.height}:flags=lanczos,format=yuv420p`,
            "-c:v", "libx264",
            "-crf", String(cfg.crf),
            "-preset", cfg.preset,
            "-pix_fmt", "yuv420p",
            "-r", String(cfg.fps),
            "-g", String(cfg.fps * 2),
            "-t", String(count / cfg.fps)
        );

        if (bgm) {
            const fade = Math.min(1.5, duration / 3);

            args.push(
                "-c:a", "aac",
                "-b:a", cfg.audioBitrate,
                "-ar", "48000",
                "-af",
                `volume=${cfg.volume},afade=t=in:st=0:d=0.4,afade=t=out:st=${duration-fade}:d=${fade}`
            );
        } else {
            args.push("-an");
        }

        args.push("-movflags", "+faststart", temp);

        console.log("\n正在渲染：" + file);
        console.log(`${cfg.width}×${cfg.height} ${cfg.fps}FPS`);
        console.log(source.name+"，并行页面数 " + pages.length);
        console.log(`共${count}帧`);

        const ff = spawn(ffmpeg, args, {
            windowsHide: true,
            stdio: ["pipe", "ignore", "pipe"]
        });

        let log = "";
        ff.stderr.on("data", d => {
            log = (log + d).slice(-8000);
        });

        const finished = new Promise(resolve => {
            ff.on("error", e => {
                log += e.message;
                resolve(-1);
            });

            ff.on("close", resolve);
        });

        const start = Date.now();

        async function* frames() {
            let i = 0;
            for await (const image of orderedFrames(pages,count,lastFrame,fps,source.read)) {
                if (errors.length) {
                    throw Error(errors.join("\n"));
                }

                yield image;

                if (i % 15 === 0 || i === count - 1) {
                    const elapsed =
                        (Date.now() - start) / 1000;

                    const rate =
                        (i + 1) / Math.max(elapsed, .01);

                    const remain =
                        Math.ceil((count - i - 1) / rate);

                    process.stdout.write(
                        `\r进度 ${((i+1)/count*100).toFixed(1)}%` +
                        ` | ${i+1}/${count}` +
                        ` | ${rate.toFixed(1)}帧/秒` +
                        ` | 剩余${remain}秒    `
                    );
                }
                i++;
            }
        }

        try {
            await pipeline(frames(), ff.stdin);

            const code = await finished;

            if (code !== 0) {
                throw Error(log || "FFmpeg编码失败");
            }
        } catch (e) {
            ff.kill();
            throw Error(log || e.message);
        }

        console.log("\n校验视频帧数……");

        const check = spawnSync(ffmpeg, [
            "-hide_banner", "-nostats", "-xerror",
            "-progress", "pipe:1",
            "-i", temp,
            "-map", "0:v:0",
            ...(bgm ? ["-map","0:a:0"] : ["-an"]),
            "-vsync", "0",
            "-f", "null", "-"
        ], {
            encoding: "utf8",
            maxBuffer: 16777216
        });

        const matches = [
            ...(check.stdout || "").matchAll(/^frame=(\d+)/gm)
        ];

        const actual = Number(matches.at(-1)?.[1]);

        if (check.status !== 0 || actual !== count) {
            console.error(check.stderr?.slice(-1200));
            throw Error(
                `视频校验失败，预期${count}帧，实际${actual}帧`
            );
        }

        const lines = check.stderr.split("Output #0")[0];
        const video = lines.split("\n").find(s=>s.includes("Video: h264")) || "";
        const seconds = lines.match(/Duration: (\d+):(\d+):([\d.]+)/);
        const measured = seconds && (+seconds[1]*3600 + +seconds[2]*60 + +seconds[3]);
        if(!video.includes(cfg.width+"x"+cfg.height) ||
            Number(video.match(/([\d.]+) fps/)?.[1])!==cfg.fps ||
            !measured || Math.abs(measured-count/cfg.fps)>.12 ||
            (bgm && !lines.includes("Audio: aac"))) throw Error("音视频规格异常 "+lines);
        fs.renameSync(temp, target);

        console.log("导出完成：" + target);
    } finally {
        source?.close();
        await Promise.all(pages.map(p=>p.close()));
    }
}

async function main() {
    const target = positionals[0];
    const files = fs.readdirSync(animations)
        .filter(f=>!target || f===target)
        .filter(f => /\.html?$/i.test(f))
        .sort();

    if (!files.length) {
        throw Error("未找到指定的动画文件");
    }

    const browser = await chromium.launch({
        executablePath: findBrowser(),
        headless: true,
        args: [
            "--disable-background-timer-throttling",
            "--disable-renderer-backgrounding",
            "--mute-audio"
        ]
    });

    let failed = 0;

    try {
        for (const file of files) {
            try {
                await render(browser, file);
            } catch (e) {
                console.error("\n" + file + "：" + e.message);
                failed++;
            }
        }
    } finally {
        await browser.close();
    }

    if (failed) process.exitCode = 1;
}

main().catch(e => {
    console.error(e);
    process.exitCode = 1;
});
