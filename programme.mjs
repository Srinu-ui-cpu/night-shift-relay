import { buildNewDispatch } from './new-dispatch.mjs';
import { featureCases } from './feature-cases.mjs';

export function buildProgrammeCase(seed) {
  if (seed < featureCases.length) {
    const feature = featureCases[seed];
    return { ...feature, ...feature.clueBoard, seed, featureIndex: seed, topic: 'Feature mystery' };
  }
  return { ...buildNewDispatch(seed - featureCases.length), seed };
}
