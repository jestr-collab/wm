HOW TO EDIT THE EL CHARRO SITE

CHANGING WORDS (names, descriptions, headings, anything you can read on the page)
1. Open index.html (or photos.html) from this folder in Google Chrome (double-click it, or drag it into Chrome).
2. Click "Edit text" in the bottom-left corner. Every piece of text you can change gets a dotted outline.
3. Click any text and type. Press Save (or Cmd+S).
   - The first time, Chrome asks where to save: pick index.html in this wm folder and say yes to replace it.
   - After that, Save writes straight to the file.
   - In Safari or Firefox, Save downloads a new index.html instead. Drag it into this folder to replace the old one.
4. To put it live: commit and push to GitHub like usual.

The "Edit text" button only appears when the file is opened from your computer. Visitors on the
real website never see it.

What it can't change: phone/email link targets (the number you dial when tapping), photos, and the
page title Google shows. Ask Claude or edit index.html directly for those.

PHOTOS
img/hero.jpg       Big photo at the top. Replace with any wide shop photo (same file name).
img/carts/*.jpg    Product photos. To swap one, save the new photo with the same file name.

ADDING A NEW CART
In index.html, copy one whole <div class="cart"> ... </div> block, paste it next to the others,
and change the photo file names. Then use "Edit text" to change its name and description.

PHOTOS PAGE (photos.html)
Every cart photo is listed there with a caption. Captions can be changed with "Edit text" the same way.
When you add a new cart to index.html, also copy one <figure class="photo-item"> ... </figure> block in
photos.html and change the photo file name and caption.

INSTAGRAM
The Instagram link (top menu and footer) goes to instagram.com/el_charrotacocarts.
