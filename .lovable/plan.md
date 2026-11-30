# Hero network and rotating tagline

## User-facing changes
- Preserve the existing hero composition, name, academic line, calls to action, and image.
- Replace the introductory tagline with a restrained typewriter cycle for “Data Analyst,” “ML Enthusiast,” “AI Agent Builder,” and “Future AgriTech Founder.”
- Add a low-opacity sky-blue neural-network canvas behind the hero content, with slow drift and gentle mouse response.
- Keep animation efficient on mobile and honor reduced-motion preferences.

## Technical details
- Implement the canvas and text rotation within the existing Hero module to avoid unnecessary project structure changes.
- Use a bounded canvas animation loop, responsive sizing, pointer tracking, and clean effect teardown.
- Keep the existing semantic theme and hero layout intact; verify desktop and mobile rendering in the live preview.
