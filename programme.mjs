import { buildEpisode } from './episodes.mjs';
import { featureCases } from './feature-cases.mjs';

export function buildProgrammeCase(seed) {
  const premiere = seed < featureCases.length;
  const continuing = seed - featureCases.length;
  const special = continuing >= 71 && (continuing - 71) % 20 === 0;
  if (premiere || special) {
    const featureIndex = premiere ? seed : Math.floor((continuing - 71) / 20) % featureCases.length;
    const feature = featureCases[featureIndex];
    return { ...feature, ...feature.clueBoard, seed, featureIndex, topic: 'Feature mystery' };
  }

  const specials = Math.max(0, Math.floor((continuing - 71) / 20) + 1);
  return { ...buildEpisode(continuing - specials), seed };
}
