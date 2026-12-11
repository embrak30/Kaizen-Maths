# Kaizen Maths reusable video ident

- `../kaizen-maths-opening.mp4`: 16 seconds, 1920×1080, 30 fps, H.264/AAC.
- `../kaizen-maths-closing.mp4`: matching 3-second closing.
- No voice, avatar or recorded speech. Original synthesized instrumental music; no third-party music samples.
- Website displayed: **www.kaizenmaths.com**.

Use the opening immediately before a tutorial and the closing immediately after. The first and final two seconds of the opening share the closing's brand treatment. The footage is a montage of real screenshots, not a recording of continuous interaction. The Fraction Snap and circle-area state changes are cuts between actual states captured from the live tools.

## Sources
Captured from the signed-in live site on 11 December 2026 using normal classroom controls:

| Capture | Source |
|---|---|
| Fraction Snap, original and combined | https://www.kaizenmaths.com/#/classroom/fraction-snap |
| Pythagoras unit squares | https://www.kaizenmaths.com/#/classroom/pythagoras-proof |
| Circle sectors and rearrangement | https://www.kaizenmaths.com/#/classroom/area-rearrangement |
| Worksheet | https://www.kaizenmaths.com/assets/gcse-maths/n02-student.pdf |
| Worked solutions | https://www.kaizenmaths.com/assets/gcse-maths/n02-teacher.pdf |

The final paper shots use Poppler renders of the same PDFs shipped in this repository so the complete page is preserved. Browser screenshots of those PDFs are retained alongside them. All final crops exclude admin/account information. Other resource-library screenshots are retained as production references and are not used in the videos.

The K mark is rendered from the geometry and purple/teal gradient of the site's favicon. The original SVG is included. Text is rendered using macOS Arial/Arial Bold; system fonts are not redistributed.

## Rebuild

Python 3.9 or newer:

```sh
python3 -m venv .venv
.venv/bin/pip install pillow numpy imageio-ffmpeg
.venv/bin/python project/render.py
```

Run from this delivery folder. On systems other than macOS, update `FONT` and `BOLD` in `render.py` to installed regular and bold sans-serif font paths. No accounts, API keys or external paid generation services are needed to rebuild.

`style.json` records the palette, typography, timing, music direction and exclusions. `render.py` contains the actual frame rendering and original music synthesis. Music WAV masters are included. Replace captures with real new captures and adjust crop rectangles for future editions.

## Verification
Rendered keyframes were inspected for clipping, legibility, accurate maths and correct URL. Final MP4s were decoded with FFmpeg; duration/frame count/audio peak are recorded in `render-report.json`. The project changes no application code and publishes nothing to YouTube or the website.

## Version 2 changes

Brand and website now open the film before the montage. Added live captures of Solid to Net (dodecahedron solid and unfolded net), The Unit Circle (graph stage) and Build, Add & Take Away (5 blue stars and 5 gold stars). Their source routes are `https://www.kaizenmaths.com/#/classroom/nets-explorer`, `https://www.kaizenmaths.com/#/classroom/unit-circle-explainer`, and `https://www.kaizenmaths.com/#/classroom/build-add-take-away`. Original instrumental was rewritten at 120 bpm with bass, kick, clap and hi-hats. Closing visual retained; music updated to match. Version 1 remains in its original folder.
