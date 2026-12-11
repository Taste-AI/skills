---
name: responsive-layout-grid
description: The responsive layout grid of Material Design (columns, gutters, margins and its breakpoint system), for making a web page respond to the width of the screen. Load it before you plan the layout and follow it when you build the page and when you check it at other widths.
---

# Responsive layout grid

From Material Design's responsive layout grid (m2.material.io/design/layout/responsive-layout-grid.html). Its measures are in dp; on the web read 1 dp as 1 CSS px.

## The three parts of the grid

- **Columns.** Content sits in the columns. Column width is a percentage, never a fixed value, so content adapts to any screen. The breakpoint range decides how many columns there are.
- **Gutters.** The space between columns. A gutter is a fixed value inside one breakpoint range and may change from one range to the next; wider gutters suit larger screens. Do not make a gutter too large or as wide as a column: content loses its room and the layout stops reading as one.
- **Margins.** The space between the content and the left and right edges of the screen. A margin is fixed or scaling, depending on the breakpoint range; wider margins suit larger screens.
- Inside one breakpoint range the gutter and the margin may be different widths.
- A tighter gutter makes items read as one collection; a wider gutter makes each item read as its own thing. Choose it for that.

## Breakpoints

| Screen width | Margin | Body | Columns |
|---|---|---|---|
| 0 to 599 (phone) | 16 | scales | 4 |
| 600 to 904 (tablet) | 32 | scales | 8 |
| 905 to 1239 (tablet) | scales | 840, fixed | 12 |
| 1240 to 1439 (laptop) | 200 | scales | 12 |
| 1440 and wider (desktop) | scales | 1040, fixed | 12 |

How it moves as the screen widens: the margin is 16 while the body grows; at 600 the margin becomes 32; when the body reaches 840 it stops growing and the margins grow instead, up to 200; then the body grows again; at 1440 the body holds a maximum width and the margins grow.

Reference gutters from the same guidance: 16 throughout the 0–599 phone range, 24 throughout the 600+ ranges.

## How to use it on this page

1. Before building, write down for each of the five ranges: the number of columns, the gutter, the margin, and whether the body or the margin scales.
2. For every block of the page, say which columns it spans in each range. A block that spans 12 columns on a desktop does not have to become 4 stacked columns on a phone: decide what it does, and keep its idea.
3. Build the column widths as percentages (or fr units) of the body, the gutters as fixed values per range, and the margins as the table gives them. Change the number of columns only at the breakpoints above.
4. The table is the default, not a ceiling on the design: if the layout you are following runs a block from edge to edge or fixes a different body width on a desktop, keep that and say where you departed from the table and why. The phone and tablet ranges are where the table matters most.
5. Check the page at 390, 768, 1024, 1280 and 1440 wide. At each width: content sits on the columns of that range, nothing is clipped or overflows sideways, no text collides, and every block is still recognisably the same block.
