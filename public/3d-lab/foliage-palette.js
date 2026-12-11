// Artistic palettes for the Japanese-style garden, not a Thai phenology forecast.
// Spring blossoms and the approved warm maple/ginkgo silhouette remain identifiable.
const palettes={
 spring:{maple:[0xca4934,.48],ginkgo:[0xe7bd40,.55],meadow:[0x82b34a,.30],woodland:[0x579442,.25]},
 summer:{maple:[0x578a39,.88],ginkgo:[0x91b94c,.88],meadow:[0x77a744,.30],woodland:[0x528940,.28]},
 rain:{maple:[0x397c39,.90],ginkgo:[0x609e43,.90],meadow:[0x4d983c,.45],woodland:[0x367b3c,.35]},
 autumn:{maple:[0xd34b2a,.78],ginkgo:[0xf4c541,.82],meadow:[0xa6ad61,.33],woodland:[0x8e994a,.25]},
 winter:{maple:[0xc64835,.62],ginkgo:[0xe8bb3f,.57],meadow:[0x81a64b,.25],woodland:[0x598348,.20]}
};
export function foliagePalette(kind,season){return palettes[season]?.[kind]??null}
