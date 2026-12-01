// Anchor graphics to WORDS, not hard-coded seconds. If the cut changes, the plan
// re-resolves against the new transcript and every graphic moves with its words.

export type Word = { w: string; s: number; e: number };
export type Transcript = { fps: number; duration: number; words: Word[]; joints: number[] };

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9%$]/g, "");

export const makeTimeline = (t: Transcript) => {
  const words = t.words;
  const N = words.map((w) => norm(w.w));

  const find = (phrase: string, after = 0) => {
    const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      if (words[i].s < after - 0.01 || N[i] !== toks[0]) continue;
      let j = i;
      let k = 0;
      while (j < words.length && k < toks.length) {
        if (N[j] === "") { j++; continue; } // punctuation-only tokens
        if (N[j] !== toks[k]) break;
        j++; k++;
      }
      if (k === toks.length) return { s: words[i].s, e: words[j - 1].e, i, j };
    }
    throw new Error(`timeline: phrase not found: "${phrase}" (after ${after.toFixed(2)}s)`);
  };

  return {
    duration: t.duration,
    joints: t.joints,
    /** start time of the phrase (first match at/after `after`) */
    at: (phrase: string, after = 0) => find(phrase, after).s,
    /** end time of the phrase */
    end: (phrase: string, after = 0) => find(phrase, after).e,
    /** every word of the phrase with its own start time — for captions that land word by word */
    words: (phrase: string, after = 0) => {
      const m = find(phrase, after);
      return words.slice(m.i, m.j).filter((w) => norm(w.w) !== "").map((w) => ({ text: w.w.trim(), at: w.s }));
    },
  };
};

export type Timeline = ReturnType<typeof makeTimeline>;
