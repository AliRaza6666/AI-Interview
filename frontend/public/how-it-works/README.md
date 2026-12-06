# How It Works images

Drop PNG/WebP/JPEG screenshots or illustrations here with these exact names (see table). 4:3, 1200×900 recommended (the hero is shown up to 600px wide, so 1200×900 also keeps it sharp on high-DPI screens). Transparent or light background looks best. No code change needed.

| File | Shows | Status |
| --- | --- | --- |
| `hero.jpeg` | Student at a laptop with the Career Compass dashboard | added |
| `step-1-profile.png` | Profile form / CV upload screen | to do |
| `step-2-resume.png` | Resume ATS score screen | to do |
| `step-3-tests.png` | Mock test question screen | to do |
| `step-4-interview.png` | Interview room with webcam + question | to do |
| `step-5-readiness.png` | Readiness dashboard + skill gap | to do |
| `step-6-roadmap.png` | 4-week roadmap + daily tasks | to do |

Until a file exists, the page draws a placeholder in its place (feature icon, orbit and two small cards), so a missing image never shows as broken. The paths are set in `src/pages/how-it-works/howItWorksContent.ts`: to use another extension (e.g. `.webp`), change it there.

- **Hero:** shown unframed on the white hero, like the landing illustration; its outer edge fades out softly, so a white or near-white background blends in.
- **Steps:** shown whole (`object-contain`) inside an 18px margin, on a light tint of the step's feature colour, with a soft purple shadow that follows the image's outline.
