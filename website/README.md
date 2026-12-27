# Autevo website

Presents Autevo (called AutoNex until December 2026) and offers the Windows installer. Next.js, in French, English and
Arabic. It lives next to the releases but does not touch them: installed copies keep updating from the GitHub releases of
this repository.

## Run it

```bash
npm install
npm run admin-token   # once: creates the key of /admin in .env.local and shows it
npm run dev           # http://localhost:3000
```

For the showrooms and codes in /admin, add two lines to `.env.local`: `SUPABASE_URL` and `SUPABASE_SECRET_KEY`
(Supabase > Project Settings > API Keys > secret key). The secret key opens the whole database: keep it out of the code
and of any variable that starts with `NEXT_PUBLIC_`.

## Put it online (Vercel)

1. Import this repository and set **Root Directory** to `website`.
2. Add the environment variable `ADMIN_TOKEN` (32 characters or more). Use another value than on your PC.
3. Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY`, for the showrooms and codes in /admin.

A new token signs everyone out. This repository is public: never commit the token.

## Where things are

- `src/lib/site.ts`: name, contact address and releases address.
- `src/lib/release.ts`: reads the version, size and date from the newest release, at most every 10 minutes.
  Publishing a release is enough to update the site. `/telecharger` always leads to the newest installer.
- `src/components/`: one file per section. The 3D scenes are `hero-scene`, `showroom-scene`, `vehicles-scene`
  and `tracking-scene`. Their labels are in `scene-labels`: do not use the `Html` component of drei, which breaks when a scene closes.
  Without WebGL, or in data-saver mode, `public/posters/` replaces them.
- `src/app/admin/`: the private pages (showrooms, website codes, statistics). Call `hasSession()` first in every new admin page **and** action.
- `src/lib/showrooms.ts`: the only file that talks to the database, through the functions of `supabase/admin_websites.sql`
  (already applied to the project). Turning a website off puts its end date on yesterday, which every copy of the app understands.
- `src/app/globals.css`: the brand colours and type.
- `src/i18n/`: the French text in the code is the key, `t("Télécharger")`, and `en.json` and `ar.json` hold the translations.
  After a change, run `npm run check-texts`: it lists what is missing. Arabic goes from right to left, scenes included.
- `public/screens/<language>/`: real screens of the app, with invented customers and vehicles. 1800 x 1125 pixels.
- `public/sites/<language>/`: the home pages that a showroom can choose, six in 3D and three with a photo (`studio`, `sunset`, `coast`). 1600 x 1000 pixels, and 585 x 1266 for the phones. `acheter` and `louer` are the Buy and Rent pages, at the same sizes. `order-phone` is the booking form of a rental.
- `public/etat-des-lieux/`: the car at its departure and at its return, 1600 x 1000 pixels, rendered from `showroom-car.glb`.
  To renew a picture, replace the file under the same name.

## Credits

- `public/models/showroom-car.glb`: "Mercedes-Benz Maybach 2022" by [Mpgs Studios](https://sketchfab.com/mpgs.studio),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), compressed and repainted. The licence requires the credit in the footer.
- `public/models/scale-vehicles.glb`: from [munim-maps-vehicles](https://github.com/munimtechnologies/munim-maps) 0.5.0,
  Apache 2.0 (`scale-vehicles.LICENSE.txt`). Nine models, simplified, merged into one file, with new materials.
- Fonts: Sora, Inter and Alexandria (Arabic letters only), SIL Open Font License (`src/fonts/`).
