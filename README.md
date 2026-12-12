# Noor - a little album

## Put it together (it's already assembled)

1. Unzip the folder. Keep everything inside it where it is:
   `index.html`, `css/`, `js/`, `media/`, `music/`, `fonts/`.
2. **On a computer:** double-click `index.html`. Tap **Open** - the song starts and you can drag with the mouse to turn pages.
3. **On her phone:** a phone can't open a file from your computer, so put the folder online:
   - Easiest: drag the whole folder onto <https://app.netlify.com/drop> and send her the link it gives you.
     (Cloudflare Pages or GitHub Pages work too.)
   - Or, at home on the same Wi-Fi: in the folder run `python3 -m http.server 8000`, then open
     `http://<your-computer's-IP>:8000` on the phone.
   - Anyone with the link can open it, so only share it with her. The page asks search engines not to list it.

## Change things (everything is in `js/album-data.js`)

- **Words:** edit any `text:` line.
- **Order:** cut/paste a `{ media: [...], text: "..." }` block up or down.
- **Add a page:** copy a block, point `src` at new files you drop into `media/`.
  Use `.jpg`/`.png`/`.webp` for photos (convert iPhone `.HEIC` to `.jpg` first) and `.mp4` for videos.
- **Different song:** replace the file in `music/` and update `music.src`.
- **Colours / fonts:** the `:root` block at the top of `css/album.css`.

## Notes

- Videos play muted and looped, only on the page you're looking at. Tap a video to pause it.
- If iPhone Low Power Mode blocks video autoplay, you'll see the still frame; tapping it plays it.
- Fonts are bundled, so it works offline too.
