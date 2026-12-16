<p align="center"><img src="logo.svg" alt="" width="68"></p>
<h1 align="center">ImageDiet</h1>
<p align="center">
  <strong>See what you lose before you save.</strong><br>
  Local image compression · No dependencies · JPEG, PNG &amp; WebP
</p>
<p align="center">
  <a href="https://teamninja999.github.io/ImageDiet/"><strong>Try ImageDiet ↗</strong></a>
  &nbsp; · &nbsp; <a href="https://github.com/TeamNinja999/ImageDiet/archive/refs/heads/main.zip">Download ZIP</a>
  &nbsp; · &nbsp; <a href="#under-the-hood">Explore the code</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT license</a>
</p>

[![ImageDiet comparing the original sunset illustration with a WebP export](preview.png)](https://teamninja999.github.io/ImageDiet/)

## Try it in 30 seconds

1. [Open ImageDiet](https://teamninja999.github.io/ImageDiet/) and experiment with the built-in landscape. You can also drop a still image, paste a screenshot, or use **Choose image**.
2. Pick an output format and adjust the quality. Set a maximum length for the longest side to resize without stretching.
3. Drag the divider to compare the original on the left with the export on the right. Keyboard users can focus the divider and use the arrow keys.
4. Check the file sizes and click **Download**. The new file gets a `-diet` suffix. Your original remains untouched.

To work offline, extract the ZIP and open `index.html` in your browser.

## Which format should I use?

| Format | Good for | Transparency | Quality control |
| --- | --- | --- | --- |
| WebP | Small web images and graphics | Yes | Adjustable |
| JPEG | Photos and broad compatibility | White background | Adjustable |
| PNG | Screenshots, diagrams and crisp text | Yes | Lossless at the chosen size |

In one Chrome test, the 1440 × 900 sample went from **426.8 KB** as PNG to **60.9 KB** as WebP at 80% quality. Your results will vary by image and browser. If an export grows, try a different format or reduce the longest side.

## Privacy and limits

Processing happens in your browser. No image uploads, analytics, external fonts or API keys. The app handles one image at a time, up to 40 MB and 32 megapixels. Device memory and browser canvas limits may be lower. Exports are still images. Animation and original metadata are not preserved.

## Under the hood

- [compress.js](compress.js) calculates dimensions, draws the source bitmap to a canvas and encodes a new file using `toBlob()`. Each adjustment starts from the original.
- [app.js](app.js) handles local input, tracks recent edits and discards outdated compression results.
- [sample.js](sample.js) draws the landscape with seeded randomness and Canvas 2D. It uses the same compression path as a real file.
- [style.css](style.css) uses two complementary clipping regions to reveal the original and encoded images.

No build step is required. To run the optional [unit tests](compress.test.js) with Node.js 20 or newer, run `node --test` from the project directory.

## More tools

[RepoTree](https://github.com/TeamNinja999/RepoTree) turns a local folder into a directory tree for your README.

## License

[MIT](LICENSE)
