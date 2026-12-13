import "./style.css";
import {
  createIcons,
  AudioLines,
  CircleHelp,
  Share2,
  Grid2x2,
  Video,
  Play,
  SkipBack,
  Volume2,
  Undo2,
  Eraser,
  Download,
} from "lucide";
import { $, modal, notice, download } from "./util";
import { setupCamera } from "./camera";
import { illustration } from "./objects";
import {
  make,
  voices,
  keys,
  colors,
  objects,
  patterns,
  synth,
  seconds,
  stepAt,
  rate,
  wav,
  encode,
  parse,
} from "./music";
createIcons({
  icons: {
    AudioLines,
    CircleHelp,
    Share2,
    Grid2x2,
    Video,
    Play,
    SkipBack,
    Volume2,
    Undo2,
    Eraser,
    Download,
  },
});
const shared = parse(location.hash.slice(1));
let grid = shared?.grid || make(0),
  kit = shared?.kit || 0,
  bpm = shared?.bpm || 104,
  recording = false,
  playing = false,
  step = 0,
  at = 0,
  queue = [],
  timer,
  gen = 0,
  ctx,
  bus,
  samples,
  buffers,
  current = -1;
const history = [],
  sources = new Set(),
  lights = Array(6).fill(null);
function wake() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    bus = ctx.createGain();
    bus.connect(ctx.destination);
    volume();
    sounds();
  }
  if (ctx.state === "suspended") ctx.resume();
}
function volume() {
  if (bus)
    bus.gain.setTargetAtTime(
      Number($("vol").value) / 160,
      ctx.currentTime,
      0.012,
    );
}
function sounds() {
  samples = voices.map((_, i) => synth(i, kit));
  if (ctx)
    buffers = samples.map((a) => {
      const b = ctx.createBuffer(1, a.length, rate);
      b.copyToChannel(a, 0);
      return b;
    });
}
function playSound(i, t) {
  const src = ctx.createBufferSource();
  src.buffer = buffers[i];
  src.connect(bus);
  sources.add(src);
  src.onended = () => {
    sources.delete(src);
    src.disconnect();
  };
  src.start(t);
}
function flash(i) {
  const pad = $("pad" + i);
  pad.classList.add("lit");
  clearTimeout(lights[i]);
  lights[i] = setTimeout(() => pad.classList.remove("lit"), 148);
}
function undoable() {
  history.push([...grid]);
  if (history.length > 60) history.shift();
}
function hit(i) {
  wake();
  playSound(i, ctx.currentTime);
  flash(i);
  if (recording) {
    const k = stepAt(ctx.currentTime, [...queue, { at, step }]);
    if (!(grid[i] & (1 << k))) {
      undoable();
      grid[i] |= 1 << k;
      sync();
    }
  }
}
function highlight(k) {
  current = k;
  document
    .querySelectorAll("[data-step]")
    .forEach((el) =>
      el.classList.toggle("playing", Number(el.dataset.step) === k),
    );
}
function schedule() {
  if (!playing) return;
  if (at < ctx.currentTime - 0.15) at = ctx.currentTime + 0.01;
  while (at < ctx.currentTime + 0.085) {
    const k = step,
      now = gen,
      notes = [];
    grid.forEach((mask, i) => {
      if (mask & (1 << k)) {
        playSound(i, at);
        notes.push(i);
      }
    });
    setTimeout(
      () => {
        if (playing && now === gen) {
          highlight(k);
          notes.forEach(flash);
        }
      },
      Math.max(0, (at - ctx.currentTime) * 1000),
    );
    queue.push({ step, at });
    if (queue.length > 5) queue.shift();
    step = (step + 1) % 16;
    at += seconds(bpm);
  }
}
function transport() {
  $("play").innerHTML = playing ? "Ⅱ &nbsp; Stop" : "▶ &nbsp; Play loop";
  $("record").setAttribute("aria-pressed", recording);
  $("record").lastChild.textContent = recording ? "Recording" : "Record";
  $("hint").textContent = recording
    ? "Recording · Play pads to add notes. Tap Recording to finish."
    : playing
      ? "Loop playing · Toggle squares to remix it live."
      : "Tap any square to add or remove a note.";
}
function start() {
  wake();
  if (playing) return;
  playing = true;
  step = 0;
  at = ctx.currentTime + 0.035;
  queue = [];
  schedule();
  timer = setInterval(schedule, 24);
  transport();
}
function stop() {
  gen++;
  playing = recording = false;
  clearInterval(timer);
  highlight(-1);
  for (const src of sources) src.stop();
  transport();
}
function sync() {
  $("tempo").value = bpm;
  $("bpm").textContent = bpm;
  $("kit").value = kit;
  $("undo").disabled = history.length === 0;
  $("preset").value = patterns.findIndex(
    (_, i) => make(i).join() === grid.join(),
  );
  document
    .querySelectorAll(".cell")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        !!(grid[+b.dataset.row] & (1 << +b.dataset.step)),
      ),
    );
}
function init() {
  $("preset").innerHTML =
    patterns
      .map(([name], i) => '<option value="' + i + '">' + name + "</option>")
      .join("") + '<option disabled value="-1">Custom loop</option>';
  $("grid").innerHTML =
    '<div class="lane numbers"><span></span>' +
    Array.from(
      { length: 16 },
      (_, k) => '<span data-step="' + k + '">' + (k + 1) + "</span>",
    ).join("") +
    "</div>";
  voices.forEach((v, i) => {
    const pad = document.createElement("button");
    pad.className = "pad";
    pad.id = "pad" + i;
    pad.style.setProperty("--color", colors[i]);
    pad.innerHTML =
      '<span class="row between"><small>' +
      objects[i] +
      "</small><kbd>" +
      keys[i] +
      "</kbd></span>" +
      illustration(i) +
      "<b>" +
      v +
      "</b>";
    pad.onpointerdown = (e) => {
      if (e.button === 0) hit(i);
    };
    pad.onclick = (e) => {
      if (e.detail === 0) hit(i);
    };
    $("pads").append(pad);
    const row = document.createElement("div");
    row.className = "lane";
    row.style.setProperty("--color", colors[i]);
    const label = document.createElement("button");
    label.innerHTML = "<i></i>" + v;
    label.className = "laneName";
    label.onclick = () => hit(i);
    row.append(label);
    for (let k = 0; k < 16; k++) {
      const b = document.createElement("button");
      b.className = "cell";
      b.dataset.row = i;
      b.dataset.step = k;
      b.setAttribute("aria-label", v + " step " + (k + 1));
      b.onclick = () => {
        undoable();
        grid[i] ^= 1 << k;
        if (!playing && grid[i] & (1 << k)) hit(i);
        sync();
      };
      row.append(b);
    }
    $("grid").append(row);
  });
  sync();
  sounds();
}
$("preset").onchange = () => {
  undoable();
  grid = make(+$("preset").value);
  sync();
};
$("kit").onchange = () => {
  kit = +$("kit").value;
  sounds();
  if (!playing) hit(4);
};
$("tempo").oninput = () => {
  bpm = +$("tempo").value;
  $("bpm").textContent = bpm;
};
$("vol").oninput = volume;
$("undo").onclick = () => {
  if (history.length) {
    grid = history.pop();
    sync();
  }
};
$("play").onclick = () => (playing ? stop() : start());
$("record").onclick = () => {
  recording = !recording;
  if (recording) start();
  transport();
};
$("rewind").onclick = () => {
  const r = recording;
  stop();
  recording = r;
  start();
};
$("clear").onclick = () => {
  undoable();
  grid = make(-1);
  sync();
  notice("Empty loop. Hit Record and tap a pad to start layering.");
};
$("wav").onclick = () => {
  if (!grid.some(Boolean)) return notice("Add a note before saving.");
  download(wav(grid, bpm, samples), "pocket-loop-" + bpm + ".wav", "audio/wav");
  notice("Four bars exported as WAV.");
};
$("share").onclick = async () => {
  const link = location.href.split("#")[0] + "#" + encode(bpm, kit, grid);
  try {
    await navigator.clipboard.writeText(link);
    notice("Link copied with your rhythm, kit and tempo.");
  } catch {
    modal(
      '<h2>Share your beat</h2><p>Copy this link. Only the notes, tempo and kit are shared.</p><input id="link" readonly aria-label="Beat link">',
    );
    $("link").value = link;
    $("link").select();
  }
};
$("help").onclick = () =>
  modal(
    "<h2>Your first beat</h2><ol><li>Tap the six objects, or play with A S D F G H. Play loop starts the preset. Each column lasts a sixteenth note.</li><li>Clear for a blank beat. Record adds your hits to the nearest step as the loop repeats. It never records microphone audio. Tap Recording again to stop adding notes.</li><li>Change a square to edit a hit, or undo. Save WAV renders four bars. Share copies the pattern, kit and tempo.</li><li>Camera mode is optional. Drag the six circles onto real objects. Motion fires on a visual change. For pinpoint control, select Finger pinch and touch your index finger to your thumb inside a circle.</li></ol><p>Good lighting and a steady camera help. Movement detection does not recognise physical contact or identify objects.</p>",
  );
addEventListener("keydown", (e) => {
  if (
    e.repeat ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    $("dialog").open ||
    ["INPUT", "SELECT"].includes(e.target.tagName)
  )
    return;
  const i = keys.indexOf(e.key.toUpperCase());
  if (i >= 0) {
    e.preventDefault();
    hit(i);
  }
  if (e.code === "Space" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    playing ? stop() : start();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
init();
setupCamera(hit, wake);
