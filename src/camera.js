import { $, clamp } from "./util";
import { colors, voices, pinched, zoneIndex } from "./music";
export function setupCamera(hit, wake) {
  const lens = $("lens"),
    video = $("video"),
    zones = colors.map((_, i) => [(1 + 2 * (i % 3)) / 6, i < 3 ? 0.26 : 0.74]);
  let stream = null,
    waiting = false,
    version = 0,
    model = null,
    held = false,
    prev = null,
    last = 0,
    lastFrame = -1,
    drag = -1,
    scheduled;
  const times = Array(6).fill(-Infinity),
    latch = Array(6).fill(false);
  const status = (text) => ($("camStatus").textContent = text);
  const nodes = zones.map((pos, i) => {
    const b = document.createElement("button");
    b.textContent = voices[i];
    b.style.setProperty("--color", colors[i]);
    $("zones").append(b);
    b.title = "Drag to move, or use arrow keys";
    const draw = () => {
      b.style.left = pos[0] * 100 + "%";
      b.style.top = pos[1] * 100 + "%";
    };
    draw();
    b.onpointerdown = (e) => {
      drag = i;
      b.setPointerCapture(e.pointerId);
      wake();
    };
    b.onpointermove = (e) => {
      if (drag !== i) return;
      const r = lens.getBoundingClientRect();
      pos[0] = clamp((e.clientX - r.left) / r.width, 0.1, 0.9);
      pos[1] = clamp((e.clientY - r.top) / r.height, 0.15, 0.85);
      draw();
    };
    b.onlostpointercapture = () => {
      drag = -1;
      prev = null;
    };
    b.onkeydown = (e) => {
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        pos[0] = clamp(
          pos[0] +
            (e.key === "ArrowLeft"
              ? -0.025
              : e.key === "ArrowRight"
                ? 0.025
                : 0),
          0.1,
          0.9,
        );
        pos[1] = clamp(
          pos[1] +
            (e.key === "ArrowUp" ? -0.025 : e.key === "ArrowDown" ? 0.025 : 0),
          0.15,
          0.85,
        );
        draw();
      }
    };
    b.onclick = (e) => {
      if (!e.detail || !stream) hit(i);
    };
    return b;
  });
  const scratch = document.createElement("canvas");
  scratch.width = 144;
  scratch.height = 96;
  const c = scratch.getContext("2d", { willReadFrequently: true });
  function trigger(i, t) {
    if (i >= 0 && drag < 0 && t - times[i] > 170) {
      times[i] = t;
      hit(i);
      nodes[i].animate(
        [{ opacity: 1, filter: "brightness(2)" }, { opacity: 0.86 }],
        { duration: 200 },
      );
    }
  }
  function motion(t) {
    c.save();
    c.translate(144, 0);
    c.scale(-1, 1);
    c.drawImage(video, 0, 0, 144, 96);
    c.restore();
    const pixels = c.getImageData(0, 0, 144, 96).data;
    if (prev && drag < 0)
      zones.forEach(([x, y], i) => {
        let changed = 0;
        for (let a = -8; a <= 8; a++)
          for (let b = -8; b <= 8; b++) {
            if (a * a + b * b > 64) continue;
            const k =
              (Math.floor(y * 96 + b) * 144 + Math.floor(x * 144 + a)) * 4;
            if (Math.abs(pixels[k + 1] - prev[k + 1]) > 28) changed++;
          }
        if (changed > 27 && !latch[i]) {
          trigger(i, t);
          latch[i] = true;
        }
        if (changed < 9) latch[i] = false;
      });
    prev = pixels;
  }
  function finger(t) {
    const h = model.detectForVideo(video, t).landmarks[0],
      cursor = $("finger");
    if (!h) {
      cursor.hidden = true;
      held = false;
      return;
    }
    const x = 1 - h[8].x,
      y = h[8].y;
    cursor.hidden = false;
    cursor.style.left = x * 100 + "%";
    cursor.style.top = y * 100 + "%";
    const next = pinched(h, held);
    if (next && !held) trigger(zoneIndex(zones, x, y, 1.5, 0.14), t);
    held = next;
  }
  function loop(t) {
    if (!stream) return;
    if (
      t - last >= 42 &&
      video.readyState >= 2 &&
      lastFrame !== video.currentTime
    ) {
      last = t;
      lastFrame = video.currentTime;
      try {
        if ($("sense").value === "pinch" && model) finger(t);
        else if ($("sense").value === "motion") motion(t);
      } catch {
        fallback();
      }
    }
    scheduled = requestAnimationFrame(loop);
  }
  function fallback() {
    model?.close();
    model = null;
    $("sense").value = "motion";
    $("finger").hidden = true;
    status(
      "Hand tracking unavailable. Move through a circle to play in motion mode.",
    );
  }
  async function mode() {
    const session = ++version;
    held = false;
    prev = null;
    $("finger").hidden = true;
    if (!stream) {
      status(
        "Turn on the camera to start. Pinch mode downloads a hand model from Google.",
      );
      return;
    }
    if ($("sense").value === "motion") {
      status(
        "Motion active. Hold the camera steady, then tap an object under a circle.",
      );
      return;
    }
    status("Loading hand tracking. Keep your hand in view…");
    try {
      if (!model) {
        const { HandLandmarker, FilesetResolver } =
          await import("@mediapipe/tasks-vision");
        const wasm = await FilesetResolver.forVisionTasks(
          import.meta.env.DEV
            ? "/node_modules/@mediapipe/tasks-vision/wasm"
            : new URL("wasm", document.baseURI).href,
        );
        const task = await HandLandmarker.createFromOptions(wasm, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          },
          runningMode: "VIDEO",
          numHands: 1,
        });
        if (session !== version) {
          task.close();
          return;
        }
        model = task;
      }
      status(
        "Pinch active. Move your index finger over a circle and touch thumb to finger. Release to repeat.",
      );
    } catch {
      if (session === version) fallback();
    }
  }
  function stop() {
    version++;
    waiting = false;
    cancelAnimationFrame(scheduled);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
    prev = null;
    held = false;
    model?.close();
    model = null;
    $("finger").hidden = true;
    $("enable").textContent = "Turn on camera";
    status("Camera off. Pinch mode downloads a hand model from Google.");
  }
  function switchMode(on) {
    $("camera").hidden = !on;
    $("pads").hidden = on;
    $("camBtn").setAttribute("aria-pressed", on);
    $("padsBtn").setAttribute("aria-pressed", !on);
    if (!on) stop();
  }
  $("camBtn").onclick = () => {
    wake();
    switchMode(true);
  };
  $("padsBtn").onclick = () => switchMode(false);
  $("enable").onclick = async () => {
    if (stream || waiting) {
      stop();
      return;
    }
    const id = ++version;
    wake();
    waiting = true;
    $("enable").textContent = "Cancel request";
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 960 },
          height: { ideal: 640 },
          facingMode: "user",
        },
        audio: false,
      });
      if (id !== version) {
        s.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = s;
      video.srcObject = s;
      await video.play();
      if (id !== version) return;
      waiting = false;
      $("enable").textContent = "Stop camera";
      s.getVideoTracks()[0].onended = () => {
        if (stream === s) stop();
      };
      mode();
      scheduled = requestAnimationFrame(loop);
    } catch {
      if (id === version) {
        stop();
        status(
          "Camera unavailable. Check browser permissions or switch to Sound pads. No camera is needed for the loop editor.",
        );
      }
    }
  };
  $("sense").onchange = () => {
    if (!waiting) mode();
  };
  addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
}
