# Rune System Prototype

A standalone web-based prototype demonstrating the complete rune system experience from Mobile RPG gear based games.

## Features

### Core Functionality
- **Rune Generation**: Generate random runes with proper stat calculations
- **Equip/Unequip**: Equip runes to 6 slots or unequip them
- **Upgrade System**: Upgrade runes from level 0 to 16 with stat scaling
- **Set Bonuses**: Automatic calculation and display of 2-piece and 4-piece set bonuses
- **Stat Calculations**: Real-time total stats including flat stats and percentage bonuses

### Rune Properties
- **6 Rune Slots**: Visual slots for equipped runes
- **Primary Stats**: Based on slot position (odd slots: ATK/HP/DEF, even slots: +Speed/Crit)
- **Secondary Stats**: 0-4 stats based on rarity
- **Rarity System**: Common (0 stats), Uncommon (1), Rare (2), Epic (3), Legendary (4)
- **Star Level**: All runes start at 1 star
- **Level System**: 0-16 levels with stat increases

### Set Bonuses
- **2-Piece Sets**:
  - Wolf Set: +10% ATK
  - Lion Set: +10% Max HP
  - Turtle Set: +10% DEF
- **4-Piece Sets**:
  - Liger Claw Set: +25% ATK
  - Phoenix Feather Set: +25% Max HP
  - Dragon Scale Set: +25% DEF

### Upgrade Mechanics
- **Cost**: `(level + 1) * (starLevel * 10) + 100` Copper Ingots
- **Primary Stat**: Increases linearly with level based on stat type and star level
- **Secondary Stats**: Every 4 levels (4, 8, 12, 16):
  - Reveals new secondary stat (if below rarity max and below 4 total)
  - OR upgrades random existing secondary stat

## How to Use

1. **Open the prototype**: Simply open `index.html` in any modern web browser
2. **Generate runes**: Click "Generate 10 Random Runes" to add runes to inventory
3. **View runes**: Click any rune in inventory to see details
4. **Equip runes**: Click "Equip" in the rune details modal
5. **Upgrade runes**: Click "Upgrade" to level up runes (costs Copper Ingots)
6. **View stats**: Total stats and set bonuses update automatically

## UI Components

### Main Screen
- **6 Rune Slots**: Display equipped runes with rarity-colored borders
- **Inventory Grid**: Scrollable grid of unequipped runes
- **Stats Panel**: Shows total ATK, DEF, Max HP with all bonuses
- **Set Bonuses**: Lists all active set bonuses

### Rune Details Modal
- Full rune information
- Primary stat with formatted value
- All secondary stats with upgrade counts
- Upgrade button with cost display
- Equip/Unequip buttons

## Technical Details

### Stat Value Formulas
- **Primary Stats (level 0 base)**:
  - ATK/DEF/HP: `starLevel * 1000`
  - Speed: `starLevel * 100`
  - Crit stats: `starLevel * 50`
- **Primary Stat Increase Per Level**:
  - ATK/DEF/HP: `starLevel * 100`
  - Speed: `starLevel * 10`
  - Crit stats: `starLevel * 5`
- **Secondary Stats (base)**:
  - Flat stats: `starLevel * 50`
  - Percentage stats: `starLevel * 2` (chance) or `starLevel * 5` (multipliers)

### Rarity System
- **Common**: 0 secondary stats
- **Uncommon**: 1 secondary stat
- **Rare**: 2 secondary stats
- **Epic**: 3 secondary stats
- **Legendary**: 4 secondary stats

## Browser Compatibility

Works in all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Notes

- Starting currency: 10,000 Copper Ingots
- All runes start at level 0 and 1 star
- Runes are generated with random set types, rarities, and stats
- Set bonuses apply as percentage multipliers to total flat stats
- The prototype is fully self-contained (HTML + 2 JS files)

## File Structure

```
rune-prototype/
├── index.html                    # Main HTML file
├── rune-system.js                # Core rune system logic
├── rune-ui.js                    # UI management and interactions
├── README.md                     # This file (user guide)
├── TECHNICAL_DOCUMENTATION.md    # Complete technical specification for re-implementation
├── GITHUB_PAGES_SETUP.md        # GitHub Pages deployment guide
└── deploy.ps1                   # PowerShell deployment script
```

## For Developers

If you want to re-implement this system in your own project, see **[TECHNICAL_DOCUMENTATION.md](TECHNICAL_DOCUMENTATION.md)** for:
- Complete system architecture
- All formulas and calculations
- Data structures and enums
- Implementation details
- Testing checklist

## Deployment

### Quick Deploy to GitHub Pages

1. **Create a new GitHub repository** (public)
2. **Run the deployment script:**
   ```powershell
   cd rune-prototype
   .\deploy.ps1 -Username "your-github-username" -RepoName "rune-prototype"
   ```
3. **Enable GitHub Pages** in repository settings
4. **Share the URL!**

See `GITHUB_PAGES_SETUP.md` for detailed instructions and alternative deployment methods.

## Future Enhancements (Not Implemented)

- Rune filtering and sorting
- Drag-and-drop equip/unequip
- Rune comparison tool
- Save/load functionality (localStorage)
- Rune enhancement (star level upgrades)
