/** One heartbeat (P, Q, R, S and T waves) as x/y offsets. x runs from 0 to 1, y is a share of the R height. */
const BEAT: [number, number][] = [
  [0.0, 0], [0.18, 0], [0.24, 0.1], [0.3, 0.13], [0.36, 0.08], [0.41, 0], [0.46, 0], [0.485, -0.09], [0.52, 1], [0.555, -0.24], [0.585, 0], [0.66, 0.02], [0.73, 0.17], [0.79, 0.2], [0.85, 0.12], [0.91, 0], [1, 0],
];
/** Where the tall R peak sits inside a beat. */
export const R_AT = 0.52;

/** Draws a strip with one beat per value. Each value (0 to 1) sets how tall that beat is. */
export function ecgPath(heights: number[], beatWidth: number, baseline: number, amplitude: number) {
  return heights
    .flatMap((h, i) => BEAT.map(([x, y]) => `${((i + x) * beatWidth).toFixed(1)},${(baseline - y * amplitude * (Math.abs(y) > 0.5 ? h : 0.75)).toFixed(1)}`))
    .reduce((d, p, i) => d + (i ? ` L${p}` : `M${p}`), "");
}

/** Each department has its own waveform, drawn in a 240 x 64 box. */
export const WAVEFORMS: Record<string, string> = {
  // three heartbeats
  cardiology: ecgPath([0.95, 0.95, 0.95], 80, 46, 40),
  // an EEG burst: quick, uneven brain waves
  neurology: "M0,34 L10,30 L16,38 L24,26 L31,41 L38,22 L46,44 L52,29 L60,37 L68,12 L74,54 L81,8 L89,57 L96,14 L103,49 L111,24 L118,41 L126,28 L134,38 L142,30 L150,36 L160,20 L167,45 L175,26 L184,39 L194,31 L206,36 L218,32 L230,35 L240,34",
  // a growth curve with its two reference lines
  pediatrics: "M0,58 C40,56 60,48 92,38 S160,18 240,12 M0,62 C50,61 78,55 112,47 S180,31 240,26 M0,52 C36,49 54,40 84,28 S150,8 240,3",
  // layers of skin
  dermatology: "M0,16 C20,6 40,6 60,16 S100,26 120,16 S160,6 180,16 S220,26 240,16 M0,34 C20,26 40,26 60,34 S100,42 120,34 S160,26 180,34 S220,42 240,34 M0,52 C20,46 40,46 60,52 S100,58 120,52 S160,46 180,52 S220,58 240,52",
  // the angles of a joint bending
  orthopedics: "M0,54 L44,54 L70,16 L96,16 L122,54 L150,54 L172,28 L194,28 L214,54 L240,54",
  // a fever chart coming down to normal
  "general-medicine": "M0,50 L20,48 L38,22 L54,30 L70,8 L88,24 L104,14 L122,34 L140,28 L158,42 L178,38 L198,46 L218,45 L240,46",
};
export const DEFAULT_WAVE = "M0,32 C20,8 40,8 60,32 S100,56 120,32 S160,8 180,32 S220,56 240,32";
