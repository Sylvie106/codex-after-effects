# Codex + After Effects

A practical guide to using Codex to write, revise and check After Effects scripts. The example builds an editable four-second animation with native text and shape layers. It needs no footage, plugins, network calls or API key.

![A teal playhead visits three stops and triggers an amber pulse at each arrival](preview.gif)

**Signal Path** runs at 1280 × 720 and 30 fps. The preview uses every other frame at 15 fps. The script adds 14 layers and three composition markers. All timing comes from the `cues` array in [signal.jsx](signal.jsx).

## Run the example

1. [Download the source](https://github.com/Sylvie106/codex-after-effects/archive/refs/heads/main.zip) and extract it.
2. Open an empty project in After Effects. Choose **File → Scripts → Run Script File** and select `signal.jsx`.
3. Preview **Signal Path** from frame 0. The script parks the viewer at frame 58 so the second pulse is immediately visible.
4. With that comp active, run [tests/check-signal.jsx](tests/check-signal.jsx) through the same menu. It reads the comp without changing it.

A second run creates **Signal Path 2**. One Undo removes the most recent build. Save the project yourself if you want to keep it. The scripts do not write project files or change preferences. Text appearance depends on the local default font.

## Give Codex a timing table

| Event | Arrival | Departure | X position |
| --- | ---: | ---: | ---: |
| Capture | 12 | 24 | 224 px |
| Trace | 54 | 66 | 640 px |
| Replay | 96 | 108 | 1,056 px |

Here is a focused prompt for a first revision.

> Read signal.jsx and tests/check-signal.jsx. Move the middle stop to x = 720. Keep both outer stops, all arrival frames and the 12-frame holds unchanged. Move the label, ring and playhead together. Update the expected position in the test. Show the diff before running After Effects.

The script stores frame numbers as integers and divides by the frame rate at the AE API boundary. A change to one cue moves its marker, label fade, pulse and playhead together.

## Three lessons from testing the animation

**Separate travel from dwell time.** Easing consecutive identical positions produced invalid coordinates during a test run. An arrival key now holds the position until departure. The moving segment uses temporal easing. The check samples every frame, including the intervals between keys.

**Measure text after styling it.** Set the text document first. Then calculate the anchor using `left + width / 2` and `top + height / 2` from `sourceRectAtTime`. This keeps a replacement label centered when its bounds change.

**Check the exported frames.** A render attempt produced only one PNG even though the application exited successfully. Count the files and inspect motion in the exported result. For this sample, the playhead must stop at all three rings without sliding backward.

See [the Codex field notes](FIELD-NOTES.md) for reusable prompts on cursor tracking, subtitles, retiming, animation checks and preview export.

## Verification

The example was built twice in After Effects 26.5 on Windows. A local test harness sampled the playhead across all 120 frames and checked its three holds. The published check uses the active composition and shows a result dialog. Its baseline expectations describe the original animation. Update those expectations when intentionally changing the motion.

## References

- [Adobe on running After Effects scripts](https://helpx.adobe.com/after-effects/desktop/automate-in-after-effects/automate-animation/scripts.html)
- [After Effects scripting guide on property keyframes](https://ae-scripting.docsforadobe.dev/property/property/)
- [Layer bounds and sourceRectAtTime](https://ae-scripting.docsforadobe.dev/layer/avlayer/)
- [Adding properties to indexed groups](https://ae-scripting.docsforadobe.dev/property/propertygroup/)

[MIT license](LICENSE)
