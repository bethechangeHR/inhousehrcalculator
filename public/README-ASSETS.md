# Logo assets, manual step required

The build environment used to scaffold this project had no working shell
(see CLAUDE.md, Deviations section), so binary files could not be copied
programmatically. Before deploying, copy these two files from
`D:/claude/_PROJECTS/clients/BTC/brand-and-voice/` into this `public/`
folder:

- `btc-logo-color.png` (light backgrounds)
- `btc-logo-white.png` (dark/teal backgrounds)

Components in `components/Logo.tsx` reference these exact filenames at
`/btc-logo-color.png` and `/btc-logo-white.png`. Once copied, delete this
file.
