# Z & M — Engagement Invitation (cinematic version)

A single-page invitation site. Plain HTML, CSS and vanilla JavaScript, with Three.js for the gold-rings scene (loaded from a CDN) and a canvas for the crystal letters.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Files to replace with your own

| File | What it is now | What to put there |
| --- | --- | --- |
| `images/couple-1.jpg` | Placeholder (photo icon) | Your first photo, portrait or landscape |
| `images/couple-2.jpg` | Placeholder | Your second photo |
| `images/couple-3.jpg` | Placeholder | Your third photo |
| `audio/piano.mp3` | The music clip you sent | Your final track, same file name |

Keep the same file names and the gallery, the lightbox and the music button pick them up automatically. The music starts only after a tap (browsers block autoplay), and the button in the top bar mutes it.

The three gallery placeholders are deliberately blank: no photos of the couple were invented.

## Change the text, date or time

Everything editable is at the top of `js/main.js` in the `CONFIG` object:

```js
var CONFIG = {
  theme: "emerald",              // "emerald" or "noir"
  event: {
    iso: "2027-01-18T19:00:00+02:00",   // countdown target, Cairo time
    dateEn: "18.01.2027",
    dateAr: "١٨ يناير ٢٠٢٧",
    weekdayEn: "Monday",
    weekdayAr: "الاثنين",
    timeEn: "7:00 PM",
    hour24: 19
  },
  couple: { en: "Zainab & Mohamed", ar: "زينب ومحمد", initials: "Z & M" },
  venue: {
    nameEn: "Seven Star Hall",
    nameAr: "قاعة سيفين ستارز",
    addrEn: "Abbasseya – Cairo – Egypt",
    addrAr: "العباسية – القاهرة – مصر",
    mapUrl: "https://www.google.com/maps/place/...@30.0742835,31.2840195,17z/..."  // verified pin, see note below
  },
  music: "audio/piano.mp3",
  crystalMs: 3600,   // crystal letter formation
  ringsMs: 4200,     // gold rings scene
  maxLoaderMs: 9000, // loader safety net
  maxRingsMs: 9000
};
```

The English and Arabic name lines, the blessing, the "Getting Engaged" line and the closing lines live in `index.html` if you want to reword them.

## What is inside

- `index.html` — page structure, loader, rings stage, invitation card, gallery, countdown, venue, finale, lightbox
- `css/style.css` — emerald, gold and crystal-white theme (colours are CSS variables at the top)
- `js/main.js` — config, copy filling, reveal animations, music, share, gallery, lightbox, boot sequence
- `js/crystal-animation.js` — particles that fly in and form the letters "Z & M"
- `js/rings-animation.js` — two gold rings meeting over a crystal, with a CSS fallback when WebGL is unavailable
- `js/countdown.js` — live countdown to the engagement
- `images/` — the three gallery photos (placeholders for now)
- `audio/piano.mp3` — background music

## Venue pin

The Get Directions button points at the Google Maps place card for «قاعة سفن ستار - seven stars», the hall inside حديقة اللواء عادل محمد أبو الحديد, about 180 m from مسجد النور in Abbassia. Coordinates: 30.0742835, 31.2840195. If the hall moves or the pin turns out to be the wrong Seven Stars, replace `venue.mapUrl` in `js/main.js`.

## Notes

- The 3D rings need a network connection the first time (Three.js comes from jsDelivr). Without WebGL or without network, the page shows a CSS ring animation instead, and nothing gets stuck: the loader has a 9 second cap and a skip button.
- The countdown targets Monday 18 January 2027, 7:00 PM Cairo time.
- Gallery images are lazy-loaded; arrows, dots and swipe all work, and tapping a photo opens it full screen.
