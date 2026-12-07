# Daily Brief device rollout plan

No device write is included in this plan.

The current `Sci-Fi Widgets` watchface contains 11 existing rows. The Daily
Brief design has a different layout, so a blind `ItemPatchList` would not be a
safe conversion. The proposed path is:

1. Read the current watchface and installed fonts.
2. Resolve supported `disp` and `font` ids for time, date, temperature, and text.
3. Generate the complete device payload.
4. Show the exact payload for approval.
5. Only after approval, create the local watchface and read it back.

The plan deliberately excludes background uploads and does not change the
currently selected watchface.
