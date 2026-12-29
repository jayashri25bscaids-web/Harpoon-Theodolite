/**
 * Level catalog and progression state.
 */
export const LEVELS = [
  {
    id: 1,
    number: "01",
    name: "Aether Pier",
    difficulty: "Cadet",
    description: "Calibrate your harpoon and survey the first floating dock.",
    unlocked: true,
    stars: 3,
    bestTime: 42.6,
    seed: 11,
  },
  {
    id: 2,
    number: "02",
    name: "Brass Spire",
    difficulty: "Cadet",
    description: "Grapple across rotating clockworkpendulums.",
    unlocked: true,
    stars: 2,
    bestTime: 58.1,
    seed: 23,
  },
  {
    id: 3,
    number: "03",
    name: "Gale Bastion",
    difficulty: "Surveyor",
    description: "Ride updrafts and anchor to storm-swept pylons.",
    unlocked: true,
    stars: 0,
    bestTime: null,
    seed: 37,
  },
  {
    id: 4,
    number: "04",
    name: "Sunken Astrolabe",
    difficulty: "Surveyor",
    description: "Thread theodolite beams through shifting brass rings.",
    unlocked: false,
    stars: 0,
    bestTime: null,
    seed: 53,
  },
  {
    id: 5,
    number: "05",
    name: "Cinder Foundry",
    difficulty: "Master",
    description: "Navigate ember vents above the sky-forge.",
    unlocked: false,
    stars: 0,
    bestTime: null,
    seed: 71,
  },
  {
    id: 6,
    number: "06",
    name: "Crown of Aether",
    difficulty: "Master",
    description: "Ascend the high citadel and align the grand beacon.",
    unlocked: false,
    stars: 0,
    bestTime: null,
    seed: 89,
  },
];

export function formatTime(seconds) {
  if (seconds === null || seconds === undefined) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(1).padStart(4, "0");
  return `${String(mins).padStart(2, "0")}:${secs}`;
}
