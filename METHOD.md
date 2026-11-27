# DealHound v3 — method

## What this board is

DealHound v3 is a fresh build of the Black Friday deal finder, rebuilt
from the previous board (74 deals) and re-checked in the early hours
of Saturday 28 November 2026. It holds 77 deals: 35 true lows and
42 strong deals, across Amazon, Walmart, Target, Best Buy and Kohl's.
There are 0 routine sales on the board — routine sales were dropped,
not dressed up.

## How each deal was checked

1. The sale price was read from the named store, or from a deals
   roundup that names the store and the price, on Friday 27 November
   2026.
2. Every deal was then re-checked against its price history the same
   night: pricehistory.app for Amazon (by ASIN where one exists),
   Keepa where pricehistory.app had no page, and the store's own page
   or 2+ independent roundups for Walmart, Target, Best Buy and
   Kohl's.
3. The verdict follows the price history, not the discount badge:
   - **True low** — the current price is at, or within 5% above, the
     lowest ever recorded, or a trusted roundup calls it an all-time
     or best-ever low.
   - **Strong deal** — the current price sits below 85% of the
     tracked average, or 30%+ off list with a fresh Black Friday drop.
   - **Routine sale** — under 30% with no low-price evidence, or a
     price that shows up in sales all year. Dropped.
4. Where the history is thin, the deal says so in its note instead of
   claiming a record low. Where two sources disagreed on a price, the
   higher price was used so the saving is never overstated (see the
   Ninja PossibleCooker note).
5. Every deal carries a `history` field — the price-history receipt
   behind its verdict — and the build refuses a deal without one.

## Dropped since the previous board (5)

Prices move fast on Black Friday. These five were on the previous
board and are not on this one:

- **Apple MacBook Neo 13-inch** — $599.99 only briefly on 27 Nov;
  the latest check (11:02 UTC) showed $649, just 7% off list.
- **Samsung 50-inch The Frame 4K QLED TV** — rose $647.99 → $677.99;
  $647.99 was the 43-inch price from May 2026, not this TV's price.
- **Oura Ring 4 (Silver)** — back to the full $349; the $249 price
  was November 2025, with no live Black Friday discount.
- **Blink Outdoor 4 Camera Bundle with Doorbell Camera** — now
  $80.98, not $27.99; $27.99 was a one-off in June 2026.
- **Google Home Speaker** — $79.99 confirmed, but only 20% off the
  $100 list, below the 30% strong-deal threshold, with no
  all-time-low claim.

## Added (8)

- Apple Watch Ultra 4 — Amazon, $649.99 (true low, new all-time low)
- TCL 65-inch QM8L SQD-Mini LED 4K TV — Best Buy, $999.99 (true low)
- Samsung 65-inch S84H OLED 4K TV — Best Buy, $899.99 (strong)
- Shark PowerDetect NeverTouch Robot Vacuum & Mop (RV2820YE) —
  Amazon, $349.99 (strong; 7.2% above the lowest ever, so not a
  true low despite one roundup calling it a record low)
- HP OmniBook 5 14-inch 2K OLED Touchscreen Laptop — Best Buy,
  $449.99 (strong)
- KitchenAid 5.5-Qt Bowl-Lift Stand Mixer (KSM55) — Target, $299.99
  (strong)
- Cuisinart 7-in-1 Air Fryer Toaster Oven (CTOA-122NAS) — Target,
  $99.99 (strong)
- Blink Mini 2K+ 2-Camera Pack — Target, $19.99 (strong; price
  confirmed live at Target by SVRDeals)

## Verdict changes since the previous board

Downgraded from true low to strong (18): Lenovo 14-inch Chromebook,
TCL 75-inch Designer TV, Sennheiser Momentum 4, Amazon Echo Show 15,
Bissell PowerClean, Shark HydroVac, Shark Detect Lift-Away, BLACK+
DECKER reviva hand vacuum, Shark PowerPro, Gourmia 8-Qt air fryer,
Ninja SLUSHi, KitchenAid 13-piece knife set, Beats Studio Pro
(Walmart), Ring Battery Doorbell 2K, Dyson V9, TCL 65-inch Fire TV,
Hisense 98-inch QD5 TV, Shark PowerDetect. In each case the price
still holds, but the fresh history check no longer supports a
record-low claim — so the badge was lowered rather than the deal
being kept at the higher claim.

Upgraded from strong to true low (3): PlayStation DualSense
controller, Bose QuietComfort headphones, Apple AirTag 2 — all three
were confirmed at all-time lows by multiple roundups on 27 Nov.

Price corrections: Ray-Ban Meta glasses $284.99 → $284.00; Beats
Studio Pro (Amazon) $149 → $139.95, below its lowest ever; 8Bitdo
Ultimate 2's list corrected $70 → $59.99 (the real list price);
Ninja PossibleCooker listed at $119.99, the higher of two conflicting
prices; several "was" prices corrected to the exact list ($89.95,
$329.95, $299.95, $109.99, $179.99, $479.99, $79.99, $398).

## Cross-store prices

Two deals name one other verified store price for the same product,
shown on the card and the detail page:

- Beats Studio Pro: Amazon $139.95, also at Walmart $99.
- Beats Studio Pro (Walmart listing): $99, also at Amazon $139.95.

Other same-product prices that tied (Amazon $149 = Walmart $149 for
AirPods Pro 3; Echo Show 15 $229.99 at Amazon and Best Buy; Hisense
U6 $529.99 at Amazon and Best Buy) are not shown as cross-store
prices, because neither store is cheaper.

## What the board does not do

- No inflated "was" prices: the usual price is the store's list or
  the tracked average, and the history note says when a list price
  moved (Kindle Paperwhite's list rose in Aug 2026).
- No stale sales: every deal was re-checked the night before this
  board was built, and the check time is printed on every card and
  every detail page.
- No routine sales: anything under 30% off without low-price evidence
  was dropped, including the Google Home Speaker above.
