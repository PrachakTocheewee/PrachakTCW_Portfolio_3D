# Approved F+B garden models
User-approved selection, 8 December 2026. The 2D repository is unchanged.
- Dandelion 01 — Rico Cilliers / Rob Tuytel, CC0, https://polyhaven.com/a/dandelion_01
- Fern 02 — Rico Cilliers / Rob Tuytel, CC0, https://polyhaven.com/a/fern_02
- Rock Moss Set 01 — Kless Gyzen, CC0, https://polyhaven.com/a/rock_moss_set_01
- Periwinkle Plant — Amal Kumar, CC0, https://polyhaven.com/a/periwinkle_plant
- Animated low-poly koi — FlanCasero, https://sketchfab.com/3d-models/animated-low-poly-koi-fish-65fc24a235f64bf3b4951c0111d0e4d4. Pending actual file and license validation, retain existing six-fish school.
Use node scripts/fetch-approved-models.mjs to acquire the four local 1k model bundles. The script checks hashes, sizes, dependencies and pack budget; preview CI runs it. Low quality skips imported models; Medium/High use a triangle budget and retain procedural fallback. Test actual rendering, placement, memory and frame pacing before deployment. The file acquisition is not a completed visual QA or deployment.
