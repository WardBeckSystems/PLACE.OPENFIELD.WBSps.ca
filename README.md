# PLACE.OPENFIELD.WBSps.ca

The **OPEN FIELD** of the Ward-Beck XTM (the footer's PLACEMENT drop-up): like the STAGE, a place to mix in, here grass
out to the tree line: no walls, no room, the listener in the middle facing FRONT.

| | |
|---|---|
| Where a position stands | Panned as the [ARENA](https://github.com/WardBeckSystems/PLACE.ARENA.WBSps.ca): the angle round the listener is its direction, the distance how much it is only there. And how far away it stands is how **late** (sound across 50 m of grass at 343 m/s, up to about 0.15 s) and how **quiet** (the inverse distance from 5 m: the tree line 20 dB down) it is heard, shown while it is moved. Moved while it plays, it glides. |
| How tall it stands | How loud: flat = OFF … +10 dB. |

The bucket is ten modules: the OPEN FIELD eight wide (M456), the POSITION picked (M456B) and the MASTER (M477).
`web/index.ts` is the place; the bucket, faces, camera and hand are the XTM's venue kit (`src/modules/venue`). The Audio
Tap mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca) `rust/venues`,
`/api/openfield`) to `wbs-openfield-mix`, with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`OPEN_FIELD`: its shape, home positions, speakers and floor) and its view (`OpenFieldView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
