# Rune System Prototype - Technical Documentation

## Overview

This document provides a complete technical specification for implementing a rune-based gear system similar to Mobile RPG gear-based games. The system includes rune generation, equipping, upgrading, set bonuses, and stat calculations.

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Data Structures](#data-structures)
3. [Core Mechanics](#core-mechanics)
4. [Stat Calculations](#stat-calculations)
5. [Upgrade System](#upgrade-system)
6. [Set Bonuses](#set-bonuses)
7. [Rune Generation](#rune-generation)
8. [UI Components](#ui-components)
9. [Formulas Reference](#formulas-reference)

---

## System Architecture

### Core Components

1. **RuneSystem** - Main game logic class
   - Manages rune inventory
   - Handles equipping/unequipping
   - Calculates stats and set bonuses
   - Manages currency (Copper)

2. **Rune** - Data class representing a single rune
   - Contains all rune properties (slot, set, rarity, stats)
   - Tracks level, star level, and upgrade state

3. **RuneSubStat** - Data class for secondary stats
   - Tracks stat type, value, and upgrade count

4. **RuneUI** - UI management class
   - Handles rendering and user interactions
   - Manages modals, inventory display, and stat panels

---

## Data Structures

### Enums

#### RuneSlot
```javascript
RuneSlot = {
    None: 0,
    Slot1: 1,
    Slot2: 2,
    Slot3: 3,
    Slot4: 4,
    Slot5: 5,
    Slot6: 6
}
```

#### RuneSetType
```javascript
RuneSetType = {
    None: 0,
    Wolf: 1,              // 2-piece: +10% ATK
    Lion: 2,              // 2-piece: +10% Max HP
    Turtle: 3,            // 2-piece: +10% DEF
    LigerClaw: 4,         // 4-piece: +25% ATK
    PhoenixFeather: 5,    // 4-piece: +25% Max HP
    DragonScale: 6,       // 4-piece: +25% DEF
    PoisonFang: 7,         // 4-piece: +30% Poison Chance
    Twinblades: 8         // 4-piece: Increase max Combo hit count by 1
}
```

#### Rarity
```javascript
Rarity = {
    Common: 0,      // 0 secondary stats at level 1
    Uncommon: 1,    // 1 secondary stat at level 1
    Rare: 2,        // 2 secondary stats at level 1
    Epic: 3,        // 3 secondary stats at level 1
    Legendary: 4    // 4 secondary stats at level 1
}
```

#### Stat
```javascript
Stat = {
    // Flat Stats
    Atk: 4,
    Def: 5,
    MaxHP: 2,
    Speed: 45,
    
    // Percentage Stats
    AtkPcnt: 100,           // ATK %
    DefPcnt: 101,           // DEF %
    MaxHPPcnt: 102,         // Max HP %
    CritChance: 19,         // Crit %
    CritDmgMult: 24,        // Crit Damage %
    Counter: 17,            // Counter %
    CounterDmgMult: 26,     // Counter Damage %
    ComboChance: 20,        // Combo %
    ComboDmgMult: 25,       // Combo Damage %
    SkillCritChance: 29,    // Skill Crit %
    SkillDmgMult: 28,       // Skill Damage %
    MainDmgMult: 36,        // Burst Damage %
    Dodge: 18,              // Dodge %
    PoisonChance: 30        // Poison Chance %
}
```

### Classes

#### Rune
```javascript
class Rune {
    id: number                    // Unique identifier
    designatedSlot: number       // Slot number (1-6) this rune belongs to
    slot: RuneSlot               // Currently equipped slot (None if unequipped)
    setType: RuneSetType         // Set type
    rarity: Rarity               // Rarity level
    starLevel: number            // Star level (1-5)
    level: number                // Current level (1-16)
    primaryStat: Stat            // Primary stat type
    primaryStatValue: number     // Primary stat value
    secondaryStats: RuneSubStat[] // Array of secondary stats
    locked: boolean              // Lock status (prevents salvaging)
    
    get isEquipped(): boolean    // Returns true if slot !== None
}
```

#### RuneSubStat
```javascript
class RuneSubStat {
    stat: Stat        // Stat type
    value: number     // Current value
    upgradeCount: number  // Number of times this stat has been upgraded
}
```

---

## Core Mechanics

### Rune Slots

The system uses 6 rune slots. Each rune has a `designatedSlot` (1-6) that determines which slot it can be equipped to. A rune can only be equipped to its designated slot.

### Equipping/Unequipping

- **Equip**: Sets `rune.slot = targetSlot` (must match `designatedSlot`)
- **Unequip**: Sets `rune.slot = RuneSlot.None`
- Only one rune can be equipped per slot
- Equipping a new rune automatically unequips the existing one

### Locking Mechanism

- Runes can be locked to prevent salvaging
- Locked runes cannot be salvaged manually or automatically
- Lock state is stored in `rune.locked` boolean

### Currency System

- **Currency**: Copper (stored as `copperIngots` in RuneSystem)
- **Starting Amount**: 100,000 Copper
- **Upgrade Costs**: Based on star level and current level (see Upgrade System)
- **Salvage Return**: 20% of total investment

---

## Stat Calculations

### Star Level Multiplier

All stat values are multiplied by a star level multiplier:

```javascript
starMultiplier = starLevel * 0.2
// 1★ = 0.2 (20%)
// 2★ = 0.4 (40%)
// 3★ = 0.6 (60%)
// 4★ = 0.8 (80%)
// 5★ = 1.0 (100%)
```

### Primary Stat Calculation

**Formula**: `baseValue + ((level - 1) * baseValue * 0.4)`

All primary stats use the **40% rule**: each level adds 40% of the base value.

#### Base Values (5-star, level 1)

| Stat | Base Value |
|------|------------|
| ATK | 1000 |
| DEF | 1000 |
| Max HP | 10000 |
| ATK % | 10% |
| DEF % | 10% |
| Max HP % | 10% |
| Speed | 5 |
| Crit % | 5% |
| Crit Damage % | 10% |
| Counter % | 5% |
| Counter Damage % | 10% |
| Combo % | 5% |
| Combo Damage % | 10% |
| Skill Crit % | 5% |
| Skill Damage % | 10% |
| Burst Damage % | 20% |
| Dodge % | 5% |
| Poison Chance % | 5% |

**Example**: ATK at level 16 (5-star)
- Base: 1000
- Level 16: 1000 + (15 * 1000 * 0.4) = 1000 + 6000 = 7000

**Final Value**: Apply star multiplier: `value * starMultiplier`

### Secondary Stat Calculation

#### Base Values (5-star)

Secondary stats are **half** of primary stat base values:

| Stat | Base Value |
|------|------------|
| ATK | 500 |
| DEF | 500 |
| Max HP | 5000 |
| ATK % | 5% |
| DEF % | 5% |
| Max HP % | 5% |
| Speed | **starLevel** (1/2/3/4/5) |
| Crit % | 2.5% |
| Crit Damage % | 5% |
| Counter % | 2.5% |
| Counter Damage % | 5% |
| Combo % | 2.5% |
| Combo Damage % | 5% |
| Skill Crit % | 2.5% |
| Skill Damage % | 5% |
| Burst Damage % | 10% |
| Dodge % | 2.5% |
| Poison Chance % | 2.5% |

#### Secondary Stat Upgrades

**Formula**: `baseValue * 0.4` (40% of base value per upgrade)

- Upgrades occur at levels 4, 8, 12, 16
- Special case: Speed upgrades must be at least 1
- Percentage stats rounded to 1 decimal place
- Flat stats rounded to integer

**Example**: ATK secondary stat upgrade (5-star)
- Base: 500
- Upgrade amount: 500 * 0.4 = 200

### Final Stat Calculation

**Formula**: `(Sum of all flat stats) * (1 + sum of all % stats / 100) = Final result`

**Process**:
1. Sum all flat stats from equipped runes (ATK, DEF, Max HP, Speed)
2. Sum all percentage stats from equipped runes
3. Apply set bonuses to percentage totals
4. Calculate final ATK/DEF/HP: `flatStat * (1 + percentStat / 100)`
5. Other stats (Speed, Crit, etc.) are additive

**Example**:
- Base ATK: 10,000
- Rune ATK: +5,000
- ATK % from runes: +20%
- Set bonus: +10% ATK
- Total ATK %: 30%
- Final ATK: (10,000 + 5,000) * (1 + 30/100) = 15,000 * 1.3 = 19,500

---

## Upgrade System

### Level System

- **Starting Level**: 1
- **Maximum Level**: 16
- **Upgrade Levels**: 2, 3, 4, ..., 16

### Upgrade Costs

**Base Costs by Star Level** (at level 1):
- 1★: 100 Copper
- 2★: 150 Copper
- 3★: 225 Copper
- 4★: 350 Copper
- 5★: 500 Copper

**Cost Formula**: `baseCost * (1.2 ^ (level - 1))`

**Example**: 5-star rune at level 5
- Base: 500
- Level 5 cost: 500 * (1.2 ^ 4) = 500 * 2.0736 = 1,036.8 → 1,037

**Special**: Level 16 cost is rounded to nearest 10.

### Secondary Stat Upgrades

Secondary stats upgrade or unlock at levels **4, 8, 12, 16**.

**Mechanism**:
1. Randomly choose 1 of 4 secondary stat slots (0-3)
2. If chosen slot is **unlocked**: upgrade that stat
3. If chosen slot is **locked**: unlock a new stat

**Probability**:
- 25% chance to upgrade existing stat (if any unlocked)
- 75% chance to unlock new stat (if any locked)
- Maximum 4 secondary stats total

**Unlock Order**: Newly unlocked stats are added to the bottom of the list.

### Total Investment

Sum of all upgrade costs from level 1 to current level:

```javascript
totalInvestment = sum(upgradeCostAtLevel(level, starLevel)) for level 1 to currentLevel
```

### Salvage Return

**Formula**: `Math.floor(totalInvestment * 0.2)`

Returns 20% of total investment as Copper.

---

## Set Bonuses

### Set Types

#### 2-Piece Sets
- **Wolf Set**: +10% ATK
- **Lion Set**: +10% Max HP
- **Turtle Set**: +10% DEF

#### 4-Piece Sets
- **Liger Claw Set**: +25% ATK
- **Phoenix Feather Set**: +25% Max HP
- **Dragon Scale Set**: +25% DEF
- **Poison Fang Set**: +30% Poison Chance (special: "Chance to Poison on Attacks")
- **Twinblades Set**: Increase max Combo hit count by 1 (special: no stat bonus)

### Set Bonus Calculation

1. Group equipped runes by set type
2. Count runes per set
3. **2-piece sets**: Can have multiple bonuses (e.g., 4 pieces = 2 bonuses)
4. **4-piece sets**: Only one bonus per 4-piece set
5. Apply bonuses to percentage stat totals

**Example**: 4 Wolf Set pieces equipped
- Count: 4
- Complete 2-piece sets: floor(4/2) = 2
- Bonuses: +10% ATK, +10% ATK (total +20% ATK)

### Set Bonus Application

Set bonuses are added to the percentage stat totals:
- ATK set bonuses → `AtkPcnt`
- DEF set bonuses → `DefPcnt`
- Max HP set bonuses → `MaxHPPcnt`
- Other bonuses → corresponding percentage stat

---

## Rune Generation

### Slot Restrictions

Primary stats are restricted by slot:

| Slot | Allowed Primary Stats |
|------|----------------------|
| 1 | ATK (flat) only |
| 2 | Crit %, Crit Damage %, Skill Crit %, Skill Damage %, ATK, DEF, HP, ATK %, DEF %, HP % |
| 3 | Max HP (flat) only |
| 4 | Combo %, Combo Damage %, Counter %, Counter Damage %, ATK, DEF, HP, ATK %, DEF %, HP % |
| 5 | DEF (flat) only |
| 6 | Speed, Dodge %, Burst Damage %, ATK, DEF, HP, ATK %, DEF %, HP % |

### Rarity and Secondary Stats

At level 1, runes start with a number of secondary stats based on rarity:

| Rarity | Secondary Stats at Level 1 |
|--------|---------------------------|
| Common | 0 |
| Uncommon | 1 |
| Rare | 2 |
| Epic | 3 |
| Legendary | 4 |

### Secondary Stat Rules

- Secondary stats cannot be the same as the primary stat
- Secondary stats must be unique (no duplicates)
- Valid secondary stats: All stats except the primary stat

### Star Level Distribution (Floor-based)

#### Random (default)
- Equal chance for 1-5 stars

#### Floor 10
- 1★: 55%
- 2★: 35%
- 3★: 10%

#### Floor 50
- 2★: 25%
- 3★: 50%
- 4★: 20%
- 5★: 5%

#### Floor 100
- 4★: 55%
- 5★: 35%
- 6★: 10% (capped at 5★)

### Generation Process

1. Random set type
2. Random rarity
3. Determine star level (based on floor or random)
4. Random slot number (1-6)
5. Select primary stat from valid stats for that slot
6. Calculate primary stat value
7. Generate secondary stats based on rarity

---

## UI Components

### Main Screen Layout

1. **Stats & Set Bonuses Panel** (top)
   - Total stats display (ATK, DEF, Max HP prominent)
   - Other stats (smaller, below)
   - Active set bonuses (green if active, gray if in-progress)

2. **Control Buttons**
   - Add 10 Runes: Random, Floor 10, Floor 50, Floor 100
   - Options: Add Copper, Salvage Runes, Salvage All Runes

3. **Equipped Runes Section**
   - 6 hexagonal slots in circular pattern
   - Shows equipped rune or "Empty"
   - Click empty slot to filter inventory to that slot

4. **Inventory Section**
   - Tabs: All, Slot 1-6
   - Set filter buttons
   - Grid of unequipped runes
   - Lock icons (top-left corner)

5. **Rune Details Modal**
   - Primary stat with value
   - Secondary stats with upgrade counts
   - Upgrade button (with cost)
   - Salvage button (if not locked/equipped)
   - Equip/Unequip button
   - Lock toggle

### Visual Indicators

- **Rarity Colors**: Border color based on rarity
- **Star Display**: Filled/empty stars for star level
- **Lock Icons**: 🔒 (locked) / 🔓 (unlocked)
- **Button Colors**:
  - Upgrade: Yellow
  - Salvage: Red
  - Equip/Unequip: Green

---

## Formulas Reference

### Primary Stat Value
```
value = (baseValue + ((level - 1) * baseValue * 0.4)) * starMultiplier
```

### Secondary Stat Base Value
```
baseValue = (primaryBaseValue / 2) * starMultiplier
// Special: Speed = starLevel
```

### Secondary Stat Upgrade Amount
```
upgradeAmount = baseValue * 0.4
// Special: Speed minimum = 1
```

### Upgrade Cost
```
cost = baseCost * (1.2 ^ (level - 1))
// baseCost by star level: 1★=100, 2★=150, 3★=225, 4★=350, 5★=500
```

### Total Investment
```
totalInvestment = sum(costAtLevel(level)) for level 1 to currentLevel
```

### Salvage Return
```
return = floor(totalInvestment * 0.2)
```

### Final Stat Calculation
```
finalStat = (sumFlatStats) * (1 + sumPercentStats / 100)
```

### Star Multiplier
```
starMultiplier = starLevel * 0.2
```

---

## Implementation Notes

### Key Design Decisions

1. **Single Source of Truth**: All calculations are centralized in `RuneSystem` class
2. **40% Rule**: All stat upgrades use 40% of base value
3. **Level 1 Start**: Runes start at level 1 (not 0) but use level 0 base values
4. **Secondary Stat Priority**: Random selection ensures fair distribution
5. **Set Bonus Stacking**: 2-piece sets can stack, 4-piece sets don't
6. **Slot Restrictions**: Enforced at generation time, not equip time

### Common Pitfalls

1. **Stat Uniqueness**: Ensure secondary stats don't duplicate primary or each other
2. **Slot Matching**: Verify `designatedSlot` matches target slot before equipping
3. **Level Boundaries**: Check level < 16 before upgrading
4. **Currency Checks**: Verify sufficient Copper before upgrades
5. **Lock State**: Check lock status before allowing salvage
6. **Set Bonus Calculation**: Apply bonuses to percentage totals, not flat stats

### Testing Checklist

- [ ] Rune generation with all rarities
- [ ] Slot restrictions enforced
- [ ] Upgrade costs calculated correctly
- [ ] Secondary stat upgrades at levels 4, 8, 12, 16
- [ ] Set bonuses stack correctly (2-piece vs 4-piece)
- [ ] Final stat calculation with flat and percentage stats
- [ ] Salvage returns 20% of investment
- [ ] Lock mechanism prevents salvaging
- [ ] Equip/unequip works correctly
- [ ] Star level affects all stat calculations

---

## File Structure

```
rune-prototype/
├── index.html              # Main HTML file with UI structure
├── rune-system.js          # Core game logic (RuneSystem, Rune, RuneSubStat)
├── rune-ui.js              # UI management (RuneUI class)
└── README.md               # User-facing documentation
```

---

## Conclusion

This system provides a complete, balanced rune-based gear system with:
- Flexible stat system (flat and percentage)
- Progressive upgrade costs
- Set bonus mechanics
- Rarity-based secondary stat generation
- Star level scaling
- Comprehensive UI for management

The system is designed to be easily adaptable to different game engines and platforms while maintaining the core mechanics and balance.
