# Roadmap

What is planned next, in rough order. Nothing here has a date.

## The studio

- Designed dark modes for the RawBlock and VoiceBox presets. Today only Neutral has one; the other two show a copy of light.
- Clearer wording on an undesigned dark pane: it is a snapshot of light taken once, not a live copy.
- Real preview media for each preset (photos, avatars, covers, a clip) in place of the placeholder images.
- A pane switch: show both panes, or one of them at full width.
- Every Iconify icon set in the icon control, not three.
- Small fixes: an "invalid" badge nudges the rows below it, and the dev server prints a harmless warning on start.

## The command line

- The studio and `foundry check` should report the same contrast count for the same bundle.

## Tests

- Three browser tests fail when the machine is busy, because a helper server takes too long to start. Give them room.
- A faster full run: build each preset's scratch project once and share it.
