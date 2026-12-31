# Kestrel Line Windows rendering handoff

This local experiment is based on the FSR 1 and supersampling patches. It adds an opt-in GPU capture to the gameplay camera. The normal five-argument draw call uses the original rendering path. No AMD or NVIDIA runtime is included. The capture does not replace a frame on screen.

## Integration point

Import makeTemporalInputs from client/render/temporalInputs.js and create one capture per graphics context. Supply it as the sixth argument to view.draw while testing. The consumer runs synchronously before contact shading, bloom, grading, grain and the HUD. The textures and matrices are borrowed for this call only. Do not retain or serialize them. Call capture.reset() on a provider change, rendering interruption or invalid history. Call capture.dispose() on teardown.

| Input | Convention |
| --- | --- |
| color | Linear HDR RGBA16F scene, resolved from MSAA. Contact shading still needs to be applied to the vendor input in a production path. |
| depth | Resolved depth, near 0 and far 1. Texture rows follow WebGL orientation. |
| motion | RG16F, previous minus current in render pixels, positive right and down. Convert texture row order exactly once. |
| jitter | Set capture.jitter before drawing in render pixels, positive right and down. Motion excludes jitter. Zero is the diagnostic default. |
| currentVP, previousVP, projection | Three.js matrices without jitter. Convert clip depth, matrix convention and jitter sign to each provider's requirements. |
| reset | True on startup, camera snap, level or floor change, size change, explicit reset, failed draw and time discontinuity. |

Motion covers camera reprojection and visible skinned operators, including their joint poses. Other moving geometry, swaying foliage, weather, translucency, disocclusions and reactive masks need further work. The capture is currently limited to gameplay. Do not enable jitter for normal play until a temporal resolve is presenting the result.

## Electron and Windows

1. Establish a Windows GPU interop test first. Electron offscreen shared textures expose the composed frame. They do not expose the separate Three.js render targets above. Demonstrate lossless GPU transfer of the three synchronized surfaces and the processed result, or move rendering to a native graphics surface. Check frame IDs, size, orientation, adapter identity, synchronization and texture release on success, resize and failure. Avoid CPU readback in gameplay.
2. For a Direct3D 12 host, evaluate AMD FSR 3.1 upscaling and NVIDIA Streamline DLSS Super Resolution / DLAA first. Check device and runtime support before showing options. FSR 2 needs its own integration if retained. Use provider-specified render dimensions and jitter. Keep the browser path as fallback and avoid applying two upscalers.
3. Integrate the processed scene before display effects and native-size HUD composition. Treat frame generation as a separate presentation feature requiring frame pacing and HUD handling. Verify on Windows with supported physical hardware before enabling it.
4. Run the browser test in tools/temporalInputsBrowser.js on an isolated page at the game root. Readback is restricted to the diagnostic test. Check the shooting range during movement, quick camera turns, exfil and re-entry.

## References

- [Electron offscreen rendering](https://www.electronjs.org/docs/latest/tutorial/offscreen-rendering/)
- [Electron texture ownership](https://www.electronjs.org/docs/latest/api/structures/offscreen-shared-texture)
- [AMD FSR 2](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-temporal/)
- [AMD FSR 3.1](https://gpuopen.com/manuals/fsr_sdk/techniques/super-resolution-upscaler/)
- [NVIDIA Streamline DLSS guide](https://github.com/NVIDIA-RTX/Streamline/blob/main/docs/ProgrammingGuideDLSS.md)
