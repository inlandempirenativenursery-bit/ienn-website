# Plant links (for Yuki and Sofi)

A plant link opens the shop and lands on one plant: the page scrolls to that plant's card and the card glows for about a second.

## Format

```
https://www.inlandempirenativenursery.com/?plant=<slug>
https://www.inlandempirenativenursery.com/order.html?plant=<slug>
```

Both pages work. Use `order.html?plant=<slug>` for stories (it is the shop page itself); the homepage version lands on the same card.

`<slug>` is the plant's name in lowercase with dashes, the same slug the shop cards use (`data-id` on the card, and the key in
`order.html?white-sage=1`): lowercase letters and numbers, every other run of characters becomes one dash, anything in
parentheses is dropped. "White sage" becomes `white-sage`.

Real examples from the current cards:

| Plant | Link |
|---|---|
| White sage | `https://www.inlandempirenativenursery.com/order.html?plant=white-sage` |
| Yarrow | `https://www.inlandempirenativenursery.com/order.html?plant=yarrow` |
| Bush sunflower | `https://www.inlandempirenativenursery.com/order.html?plant=bush-sunflower` |

If the sheet renames a plant, the slug follows the sheet's name. The slug of the name shown on the card also works, and an old
renamed slug still works where the site keeps an alias (`grinnells-beardtongue` goes to Southern woodland penstemon). Check a new
link once on the preview or live site before it goes in a post.

## What it does and doesn't do

- Lands on the card once the list shows (instantly if the visitor's browser already has the list, otherwise when the live stock arrives).
- If a plant-type tab (Shrubs, Perennials, ...) was selected, the page switches to All so the card is never hidden.
- It never adds anything to the tray. To prefill the tray the old way, `?white-sage=1` still works and can be combined: `?plant=yarrow&white-sage=1`.
- An unknown slug, or a plant we hide, just shows the normal shop. No error.
- If the plant is sold out or coming soon, the card still shows that honestly. Only link to plants Lobo's digest shows as ready to sell.
- If the visitor starts scrolling before the card arrives, the page doesn't jump.
