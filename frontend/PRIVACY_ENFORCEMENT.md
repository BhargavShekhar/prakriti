# Privacy checks for the service

These are verification requirements for the service that supports Prakriti. This frontend pass did not inspect or change server behaviour. A hidden control, a confirmation prompt or a client-side filter cannot enforce access rules.

## Location and sightings

- Keep location optional for observations and quiz starts. Accept the existing null observation fields and omitted quiz coordinates. Never infer a missing fix from an earlier record. Validate coordinates, accuracy and elevation independently. A student can type an elevation without sharing GPS.
- Restrict precise coordinates and student records to authorised research users. Enforce ownership on personal journal and attempt requests. Check permissions on every research read and update, including changes to the rare flag.
- Return only broad area aggregates and category counts from the shared map. Apply rare-sighting exclusions before counting or grouping, including filtered requests. Invalidate shared caches when visibility changes. Check that a stale review action cannot accidentally undo a newer rare flag.
- Check that shared responses, file metadata and logs do not reveal exact positions or personal details. Verify image metadata removal on the service even when a client bypasses the photo preparation step.

## Student identity

The leaderboard should supply a student’s chosen nickname in its existing display-name field. Verify that other students cannot retrieve first names, schools, classes or research records from leaderboard or map responses.

## Verification

Use synthetic records and separate student and researcher sessions. Check a submission with location, one with location removed and one with only a manual elevation. Compare the student map before and after hiding a sighting, including cached and filtered views. Confirm that an unauthorised account cannot read research details or change visibility. Verify that clearing a rare flag can restore only the broad area on the shared map.
