# Image Comparison Dist How To

Upload the full `dist` folder to your website, then iframe `index.html`.

## Edit The Content

Open `EDIT.js` in the `dist` folder and update the config object:

```js
window.imageComparisonConfig = {
  before: "./NortonPark.jpg",
  after: "./NortonParkDrought.png",
  beforeAlt: "Before image",
  afterAlt: "After image",
  start: 50,
  fit: "cover",
  mode: "horizontal",
  hover: false,
  labels: false,
  hotspot: {
    enabled: true,
    location: "left",
    icon: "./assets/iconhover.svg",
    text: "use the slider in the centre to view the impacts of drought",
  },
};
```

Image and icon paths are relative to `index.html`. If the files sit beside
`index.html`, use `./filename.jpg`. If they sit in `assets`, use
`./assets/filename.svg`.

## Hotspot Options

- `enabled`: `true` or `false`.
- `location`: `left` or `right`.
- `icon`: path to the SVG/icon file.
- `text`: popup text.

## Viewer Options

- `before`, `after`: comparison image paths.
- `beforeAlt`, `afterAlt`: image alt text.
- `start`: starting split position, from `0` to `100`.
- `fit`: `cover` or `contain`.
- `mode`: `horizontal`, `vertical`, or `auto`.
- `hover`: `true` to move the slider on hover, `false` to drag/click only.
- `labels`: `true` or `false`.

## Embed Examples

Full-width 16/9:

```html
<iframe
  src="/image-comparison/index.html"
  title="Before and after image comparison"
  style="width: 100%; aspect-ratio: 16 / 9; border: 0; display: block;"
  loading="lazy"
></iframe>
```

Portrait 9/16:

```html
<iframe
  src="/image-comparison/index.html"
  title="Before and after image comparison"
  style="width: min(100%, 420px); aspect-ratio: 9 / 16; border: 0; display: block;"
  loading="lazy"
></iframe>
```

Open `demo.html` in the uploaded folder to see both examples on one page.
