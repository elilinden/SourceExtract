# How to check the images your website serves

[Website version](https://elilinden.github.io/SourceExtract/guides/website-image-audit/)

SourceExtract by Eli Linden · December 21, 2026

Start with a short list of expected images. Compare it with what you can see on each device, then use the scan results to investigate differences.

![A lone wooden cabin on a sunlit green slope](https://elilinden.github.io/SourceExtract/assets/art/cabin-1080.webp)

Use a small subject as a crop test. If the cabin disappears on a narrow screen, the mobile composition may need adjustment. Photo by [Yousef Salhamoud](https://unsplash.com/photos/wooden-cabin-in-a-lush-green-meadow-before-a-mountain-j0M14wYc1_A).

## List the images the page needs

Pick a page you manage and write down its main image, thumbnail strip, logo and any important backgrounds. Mark the subject that should survive a narrow crop. On a cabin rental page, for example, the building may matter more than the mountain behind it.

Load the published page on a phone and a tablet, or compare narrow and wide browser windows. Scroll to the bottom and open the gallery normally. Record missing images and awkward crops before scanning. A file can exist and still be hard for visitors to see.

## Compare the inventory with a scan

In SourceExtract, open the page, tap the sparkle button and choose Images. Compare the grid with your list. Use the list view for filenames and available dimensions. A repeated scene might be a deliberate mobile crop or a smaller thumbnail. Preview it before classifying it as a duplicate.

**One entry in an audit**

- Expected — the cabin and the ridge appear in the opening photograph.
- Phone — the ridge is visible but the cabin is cut off.
- Tablet — both are visible. The scan includes a wide image and a portrait image.
- Next check — identify which file the phone displays and review how the layout crops it.

## Verify the browser’s choice

A scan can find multiple candidates, including background images and different responsive sizes. It doesn’t tell you exactly how much data a browser transferred. For that, use the browser’s Network panel on your own page, reload at each test width and check the image requests and transferred sizes.

For an HTML image, its `currentSrc` property identifies the chosen source. Check the element’s sizing rules and crop position too. MDN explains [how responsive image selection works](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images).

Fix one problem at a time. Recheck the same page, widths and subject after each edit. Keep a before-and-after pair so you can spot a mobile fix that inadvertently clipped the desktop view.

## Related guides

- [How to find the highest-resolution image a page offers](https://elilinden.github.io/SourceExtract/guides/find-full-resolution-images/)
- [Why some website images won’t download](https://elilinden.github.io/SourceExtract/guides/why-images-wont-download/)
