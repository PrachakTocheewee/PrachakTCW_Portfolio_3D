// Artistic palettes for the Japanese-style garden, not a Thai phenology forecast.
// Spring blossoms and the approved warm maple/ginkgo silhouette remain identifiable.
const palettes={
 spring:{maple:[0x8eaa57,.65],ginkgo:[0xb8cc65,.65],meadow:[0x91b05a,.27],woodland:[0x809e57,.22]},
 summer:{maple:[0x628940,.65],ginkgo:[0x8daf50,.65],meadow:[0x789744,.28],woodland:[0x608e46,.23]},
 rain:{maple:[0x427537,.72],ginkgo:[0x619440,.72],meadow:[0x548840,.45],woodland:[0x417442,.35]},
 autumn:{maple:[0xc15a2b,.78],ginkgo:[0xe1bf4b,.82],meadow:[0xb2a66c,.33],woodland:[0x9a8b47,.25]},
 winter:{maple:[0x9e462c,.62],ginkgo:[0xc5b661,.57],meadow:[0x8a9664,.25],woodland:[0x687a52,.20]}
};
export function foliagePalette(kind,season){return palettes[season]?.[kind]??null}
