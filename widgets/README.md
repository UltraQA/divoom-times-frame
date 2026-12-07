# First widget: Daily Brief

This is a local, validated starting draft for an 800×1280 Times Frame watchface.
It intentionally contains one time row so it can be extended without replacing
the device's current watchface blindly.

Safe rollout sequence:

1. Read the current watchface with `watchface_get_local`.
2. Confirm the target is editable and inspect the installed fonts.
3. Add rows one at a time (date, weather, NAS, or YouTube status).
4. Write only after the final layout and data source are approved.
5. Read back the device configuration after each write.

The draft is not uploaded to the device by the smoke test.
