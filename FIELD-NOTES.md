# Working with Codex on After Effects shots

Start with one short composition. Describe exactly which layers may change and what should stay fixed. Keep a clean copy of the project and use generated footage for early tests.

## 1. Give each revision a narrow scope

> Inspect the script and summarize the composition size, frame rate, layer names and cue times. Make no edits yet. Identify the smallest change that moves the second pulse six frames later while keeping the title and camera fixed.

Decide whether the pulse follows the event or has an independent delay. If the event moves, change its cue. If only the halo moves, give the halo an offset. Keep the playhead and caption tied to the original cue.

## 2. Keep scripts portable

Use ExtendScript-compatible syntax in JSX. Ask for `var`, ordinary functions and indexed loops. Use AE match names such as `ADBE Transform Group` and `ADBE Position` for properties. Give layers you create short, stable names for later checks.

> Wrap the build in a function and an undo group. Close the group in a finally block. Create a uniquely named comp. Leave all existing comps and render queue items alone. Do not close, replace or save my project.

When adding a property to an indexed group, previously held references can become invalid. Finish setting the path before adding a fill or stroke. If you need the path again, store its index and reacquire it from the group.

## 3. Track a click through a crop

For an axis-aligned screenshot cropped at the top left and scaled uniformly, write down the coordinate spaces first. Let the source click be (820, 410), the crop origin (100, 50), the scale 0.75 and the displayed crop origin (160, 90). The target in the composition is (700, 360).

```js
function mapClick(point, crop, scale, origin) {
    return [
        origin[0] + (point[0] - crop[0]) * scale,
        origin[1] + (point[1] - crop[1]) * scale
    ];
}
```

For rotation, animated parenting or a moving camera, this formula alone is insufficient. Put the cursor and highlight in the same precomp as the source image, or explicitly convert the point through the layer transform at the click time. Test a corner and a center point.

> Generate a temporary crosshair at the mapped target. At the click frame, compare the cursor tip with the crosshair. Report both coordinates and the distance in pixels. Fix the transform once, then remove the crosshair from the final build.

## 4. Make pauses and captions agree

Keep a table of output frames, source frames and caption text. To freeze a screen recording, hold a single source frame while the output timeline advances. A paused image may still need a moving cursor, a pulse and a subtitle.

> Add a 15-frame reading pause at the second event. List the source and output frames immediately before and after the freeze. Shift later captions and clicks by exactly 15 frames. Flag any narration that needs retiming.

Check the frame before a cut, the cut itself and the next frame. For longer text, measure visible bounds after applying the final font and size. Test the longest caption and the one with the deepest descenders. Keep a margin around the text and ensure the cursor never covers it.

## 5. Ask for a small visual review before the full render

> Inspect frames 0, 11, 12, 24, 39, 53, 54, 58, 66, 81, 96 and 119. Check for missing labels, clipped text, backward travel and unexpected blank frames. Separate measured results from anything you have not run.

A four-second, 30 fps comp has 120 frames numbered 0 through 119. For a half-rate preview, export every other frame as 60 consecutively numbered PNG files. Confirm that the first and last files exist and the count is correct. Use the following command only on a sequence you have already exported.

```sh
ffmpeg -framerate 15 -i frames/f%03d.png -filter_complex "[0:v]scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" -loop 0 -map_metadata -1 preview.gif
```

## 6. Run from Windows when iterating

Adobe documents the [AfterFX command-line switch](https://helpx.adobe.com/after-effects/desktop/automate-in-after-effects/automate-animation/scripts.html) for running JSX. Set `AE_EXE` to the full path of AfterFX.exe. In PowerShell, open the repository directory and run

```powershell
$script = (Resolve-Path -LiteralPath './signal.jsx').Path
& $env:AE_EXE -r $script
```

This can target the existing AE session. Check the active project first. Keep the build separate from the export step. A script that creates text, shapes and keys can be tested without granting network access.

## Before sharing

Use generated examples and inspect the exact files going into the repository. Leave out project files, source recordings, application logs, absolute paths, real customer information and private fonts. Inspect several frames of the final animation as well as the code.
