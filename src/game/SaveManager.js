/**
 * Persists player progression and settings in localStorage with corrupted-data safety.
 */

const STORAGE_KEY = "harpoon_theodolite_save_v1";

function createDefaultSave() {
  return {
    version: 1,
    unlockedLevels: [1, 2, 3],
    completedStages: {},
    totalScore: 0,
    settings: {
      soundEnabled: true,
      screenShake: true,
      showHudHints: true,
    },
  };
}

export class SaveManager {
  constructor(storageKey = STORAGE_KEY) {
    this.storageKey = storageKey;
    this.data = this.load();
  }

  load() {
    const defaults = createDefaultSave();
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return defaults;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaults;

      return {
        version: 1,
        unlockedLevels: Array.isArray(parsed.unlockedLevels)
          ? parsed.unlockedLevels.filter((id) => Number.isInteger(id) && id > 0)
          : defaults.unlockedLevels,
        completedStages:
          parsed.completedStages && typeof parsed.completedStages === "object"
            ? parsed.completedStages
            : {},
        totalScore: Number.isFinite(parsed.totalScore) ? Math.max(0, parsed.totalScore) : 0,
        settings: {
          ...defaults.settings,
          ...(parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {}),
        },
      };
    } catch (err) {
      console.warn("[SaveManager] Corrupted save data detected; resetting to defaults.", err);
      return defaults;
    }
  }

  save() {
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(this.data));
      return true;
    } catch (err) {
      console.warn("[SaveManager] Failed to persist save data.", err);
      return false;
    }
  }

  recordStageCompletion(levelId, { stars = 0, time = null, score = 0 } = {}) {
    const key = String(levelId);
    const prev = this.data.completedStages[key] || { stars: 0, bestTime: null, bestScore: 0 };

    const nextStars = Math.max(prev.stars, Math.min(3, Math.max(0, stars)));
    const nextBestTime =
      time !== null && Number.isFinite(time)
        ? prev.bestTime === null
          ? time
          : Math.min(prev.bestTime, time)
        : prev.bestTime;
    const nextBestScore = Math.max(prev.bestScore, Math.max(0, score));

    this.data.completedStages[key] = {
      stars: nextStars,
      bestTime: nextBestTime,
      bestScore: nextBestScore,
    };

    if (score > prev.bestScore) {
      this.data.totalScore += score - prev.bestScore;
    }

    const nextLevelId = levelId + 1;
    if (!this.data.unlockedLevels.includes(nextLevelId)) {
      this.data.unlockedLevels.push(nextLevelId);
    }

    this.save();
  }

  updateSettings(partialSettings) {
    this.data.settings = {
      ...this.data.settings,
      ...partialSettings,
    };
    this.save();
  }

  /**
   * Reset progression only when explicitly confirmed.
   */
  resetProgress(confirmed = false) {
    if (confirmed !== true) {
      return false;
    }
    const preservedSettings = { ...this.data.settings };
    this.data = createDefaultSave();
    this.data.settings = preservedSettings;
    this.save();
    return true;
  }

  /**
   * Hydrate a level catalog array with saved unlock, star, and bestTime values.
   */
  syncToLevels(levels) {
    for (const lvl of levels) {
      lvl.unlocked = this.data.unlockedLevels.includes(lvl.id);
      const record = this.data.completedStages[String(lvl.id)];
      if (record) {
        lvl.stars = record.stars ?? lvl.stars;
        lvl.bestTime = record.bestTime ?? lvl.bestTime;
      }
    }
  }
}
