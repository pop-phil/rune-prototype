# Rune System — Summary for PM & Design

A short, non-technical overview of how the rune gear system works and what players do with it.

---

## What Are Runes?

Runes are **equippable gear pieces** that give the player stats (Attack, Defense, HP, Crit, Speed, etc.). Players collect runes, choose which to equip, upgrade the best ones, and use set bonuses to get stronger.

Think of it like: **6 gear slots** (like armor slots), where each piece has a **main stat**, up to **4 extra stats**, and belongs to a **set** that gives bonuses when you wear multiple pieces of the same set.

---

## The Six Slots

Players have **6 rune slots**. Each rune is **locked to one slot** when it drops (e.g. “Slot 2 rune” can only go in Slot 2).

- **Slots 1, 3, 5** — Always give a single core stat: ATK (1), Max HP (3), or DEF (5).
- **Slots 2, 4, 6** — Can give a wider variety of stats (Crit, Combo, Counter, Speed, Dodge, Burst Damage, or the same ATK/DEF/HP as percentages).

So odd slots are simple (one big stat), even slots are where build variety and “chase” stats live.

---

## Rarity — How Many Extra Stats You Start With

Every rune has a **rarity**: Common → Uncommon → Rare → Epic → Legendary.

Rarity mainly controls **how many secondary (sub) stats the rune has when you get it**:

| Rarity    | Secondary stats at drop |
|----------|--------------------------|
| Common   | 0                        |
| Uncommon | 1                        |
| Rare     | 2                        |
| Epic     | 3                        |
| Legendary| 4                        |

- **Primary stat** — One main stat (e.g. ATK, Crit %, Speed). Same for all rarities; it just gets bigger when you level the rune.
- **Secondary stats** — Extra stats (e.g. DEF %, HP, Combo %). Higher rarity = more of these from the start, and all runes can eventually have up to 4 secondaries through upgrades.

So: **rarity = how “loaded” the rune is at the start**, and how much room it has to grow.

---

## Star Level — How Strong the Base Is

Runes have a **star rating (1–5 stars)**. Stars act as a **multiplier** on all stats:

- More stars = higher base values and higher gains per level.
- A 5★ rune is much stronger than a 1★ rune at the same level.

So **star level = tier/power tier** of the rune. Players care about both rarity (how many subs) and stars (how big the numbers are).

---

## Level and Upgrading (1 → 16)

- Runes **start at level 1** and can be **upgraded to level 16**.
- Each upgrade **costs currency (Dust)**. Cost goes up as the rune’s level (and star level) increases.
- When you upgrade:
  - The **primary stat** gets bigger (scales with level and star).
  - At **levels 4, 8, 12, and 16**, something special happens to secondaries:
    - The game randomly picks one of the 4 “secondary slots.”
    - If that slot is **empty** → a **new secondary stat** is added (unlocked).
    - If that slot **already has a stat** → that stat **gets an upgrade** (value goes up).

So by level 16, a rune can have up to 4 secondary stats, each possibly upgraded several times. **Upgrading is the main progression loop**: spend Dust to make runes stronger and fill out their secondaries.

---

## Sets and Set Bonuses

Each rune belongs to a **set** (e.g. Wolf, Turtle, Phoenix Feather). Wearing **multiple runes from the same set** gives **set bonuses**:

**2-piece sets (wear 2 of the same set):**
- Wolf: +10% ATK  
- Lion: +10% Max HP  
- Turtle: +10% DEF  

**4-piece sets (wear 4 of the same set):**
- Liger Claw: +25% ATK  
- Phoenix Feather: +25% Max HP  
- Dragon Scale: +25% DEF  
- Poison Fang: +30% Poison Chance (special effect)  
- Twinblades: Increase max Combo hit count by 1 (special effect)  

So **set = build identity**. Players mix and match to get the bonuses they want (e.g. 2 Wolf + 4 Phoenix for ATK and HP).

---

## Economy: Dust and Salvage

- **Dust** is the currency used to **upgrade** runes.
- Players **earn Dust** mainly by **salvaging** runes they don’t want. Salvage gives back **20% of the total Dust spent to upgrade that rune**.
- So: **spend Dust to upgrade keepers, get some back when you trash bad runes.** This encourages upgrading good runes and clearing inventory.

**Locking:** Players can **lock** runes so they can’t be salvaged by mistake. Locked runes are safe from “Salvage All” and manual salvage.

---

## How Runes Are Obtained (In the Prototype)

In the prototype, runes are **generated in batches** (e.g. “Add 10 Runes”) with different **floors** that change **star odds**:

- **Random** — Any star level (1–5) equally.
- **Floor 10** — Mostly 1★, some 2★ and 3★ (early-game style).
- **Floor 50** — Mix of 2–5★ (mid-game).
- **Floor 100** — Mostly 4–5★ (end-game style).

So **“floor” = difficulty/progress tier**; higher floors give better star distribution. In a full game, this could map to dungeon floors, stages, or difficulty levels.

---

## What Players Actually Do (Loop)

1. **Get runes** (drops / generation / “floors”).
2. **Decide what to keep** — Look at set, rarity, star level, primary stat, and secondaries.
3. **Equip** the best runes into the 6 slots (each rune only fits its designated slot).
4. **Upgrade** keepers with Dust to raise level and unlock/upgrade secondaries.
5. **Salvage** bad or duplicate runes for Dust; **lock** good ones to avoid mistakes.
6. **Chase set bonuses** by collecting and equipping matching sets.

**Goals for the player:**  
- Fill all 6 slots with strong runes.  
- Complete set bonuses (2- or 4-piece).  
- Improve runes through upgrades and better drops (higher floors / stars / rarity).

---

## Summary Table

| Concept        | What it means for players                                      |
|----------------|-----------------------------------------------------------------|
| **6 slots**    | Each rune is tied to one slot; odd slots = ATK/HP/DEF, even = variety. |
| **Rarity**     | How many secondary stats a rune has (0–4); Legendary = 4 at start. |
| **Star level** | Power tier; more stars = bigger stats and higher upgrade cost.  |
| **Level 1–16** | Upgrade with Dust; at 4/8/12/16 either unlock or upgrade a secondary. |
| **Sets**       | Wearing 2 or 4 of the same set gives bonus (e.g. +10% ATK).     |
| **Dust**       | Upgrade currency; earn more by salvaging runes (20% of spent).  |
| **Lock**       | Protects runes from being salvaged.                             |
| **Floors**     | In prototype: controls star odds when generating runes (early vs end-game). |

---

This is the same system that’s implemented in the rune prototype; the technical doc and code describe how these rules are calculated and displayed.
