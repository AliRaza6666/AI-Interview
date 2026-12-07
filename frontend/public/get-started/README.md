# Get Started images

Drop these files here with these exact names. PNG/WebP, transparent or light background, ~1000px wide, no code change needed.

| File | Shows | Where | Status |
| --- | --- | --- | --- |
| `brand-illustration.png` | Student with a laptop / career illustration | Purple brand panel on `/get-started` (desktop) | to do |
| `path-manual.png` | Small illustration of a form | "Fill in manually" card, onboarding step 1 | to do |
| `path-cv.png` | Small illustration of a CV with sparkles | "Upload your CV" card, onboarding step 1 | to do |
| `onboarding-done.png` | Celebration / rocket illustration | "You're all set" screen after Finish Setup | to do |

Until a file exists, the page draws a placeholder in its place (faint orbit rings and a gradient icon tile: Compass, PencilLine, FileUp, Rocket; the brand panel also gets the "Career Ready" and "Your Progress" cards from the landing page), so a missing image never shows as broken.

- Shapes: the brand panel and done screen show the image in a 4:3 box; the two path cards in a 16:9 box. The image is shown whole (`object-contain`) inside an 18px margin, so other ratios work too, just with more empty space.
- To use another extension (e.g. `.webp`), change the path in `src/pages/get-started/getStartedContent.ts` (`images`).
