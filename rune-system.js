// ============================================
// ENUMS
// ============================================
const RuneSlot = {
    None: 0,
    Slot1: 1,
    Slot2: 2,
    Slot3: 3,
    Slot4: 4,
    Slot5: 5,
    Slot6: 6
};

const RuneSetType = {
    None: 0,
    Wolf: 1,
    Lion: 2,
    Turtle: 3,
    LigerClaw: 4,
    PhoenixFeather: 5,
    DragonScale: 6,
    PoisonFang: 7,
    Twinblades: 8
};

const Rarity = {
    Common: 0,
    Uncommon: 1,
    Rare: 2,
    Epic: 3,
    Legendary: 4
};

const Stat = {
    None: -1,
    Atk: 4,
    Def: 5,
    MaxHP: 2,
    AtkPcnt: 100,  // ATK %
    DefPcnt: 101,  // DEF %
    MaxHPPcnt: 102, // Max HP %
    Speed: 45,
    CritChance: 19,
    CritDmgMult: 24,
    Counter: 17,
    ComboChance: 20,
    CounterDmgMult: 26,
    ComboDmgMult: 25,
    Dodge: 18,
    SkillCritChance: 29,
    SkillDmgMult: 28,
    MainDmgMult: 36,
    PoisonChance: 30  // Poison Chance %
};

// ============================================
// DATA CLASSES
// ============================================
class RuneSubStat {
    constructor(stat, value) {
        this.stat = stat;
        this.value = value;
        this.upgradeCount = 0;
    }
}

class Rune {
    constructor() {
        this.id = 0;
        this.designatedSlot = 1; // Slot number 1-6 that this rune belongs to
        this.slot = RuneSlot.None; // Currently equipped slot (None if unequipped)
        this.setType = RuneSetType.None;
        this.rarity = Rarity.Common;
        this.starLevel = 1;
        this.level = 1;
        this.primaryStat = Stat.None;
        this.primaryStatValue = 0;
        this.secondaryStats = [];
        this.locked = false; // Lock status to prevent salvaging
    }

    get isEquipped() {
        return this.slot !== RuneSlot.None;
    }
}

// ============================================
// RUNE SYSTEM CLASS
// ============================================
class RuneSystem {
    constructor() {
        this.runeInventory = [];
        this.runeIdCounter = 1;
        this.copperIngots = 100000; // Starting currency
    }

    // Get rune by ID
    getRuneById(id) {
        return this.runeInventory.find(r => r.id === id);
    }

    // Get equipped rune in slot
    getEquippedRuneInSlot(slot) {
        return this.runeInventory.find(r => r.slot === slot);
    }

    // Get all equipped runes
    getEquippedRunes() {
        return this.runeInventory.filter(r => r.isEquipped);
    }

    // Get all unequipped runes
    getUnequippedRunes() {
        return this.runeInventory.filter(r => !r.isEquipped);
    }

    // Add rune to inventory
    addRune(rune) {
        rune.id = this.runeIdCounter++;
        this.runeInventory.push(rune);
    }

    // Equip rune to slot (only if targetSlot matches designatedSlot)
    equipRune(runeId, targetSlot) {
        const rune = this.getRuneById(runeId);
        if (!rune) return false;

        // Check if rune can be equipped to this slot
        const targetSlotNumber = targetSlot; // targetSlot is already 1-6
        if (rune.designatedSlot !== targetSlotNumber) {
            return false; // Rune can only be equipped to its designated slot
        }

        // Unequip from current slot if equipped
        if (rune.isEquipped && rune.slot !== targetSlot) {
            rune.slot = RuneSlot.None;
        }

        // Unequip existing rune in target slot
        const existing = this.getEquippedRuneInSlot(targetSlot);
        if (existing && existing.id !== runeId) {
            existing.slot = RuneSlot.None;
        }

        // Equip the rune
        rune.slot = targetSlot;
        return true;
    }

    // Unequip rune
    unequipRune(runeId) {
        const rune = this.getRuneById(runeId);
        if (!rune || !rune.isEquipped) return false;
        rune.slot = RuneSlot.None;
        return true;
    }

    // Check if can upgrade rune
    canUpgradeRune(rune) {
        if (!rune || rune.level >= 16) return false; // Max level is 16 (ranges from 1-16)
        const cost = this.getUpgradeCost(rune);
        return this.copperIngots >= cost;
    }

    // Get upgrade cost for a specific level
    // Get base upgrade cost by star level (at level 0)
    getBaseUpgradeCost(starLevel) {
        const baseCosts = {
            1: 100,
            2: 150,
            3: 225,
            4: 350,
            5: 500
        };
        return baseCosts[starLevel] || 100;
    }

    // Upgrade cost at a specific level for a specific star level
    // Cost increases by 20% each level: cost = baseCost * (1.2^(level-1))
    // Level 1 = base cost (old level 0), level 16 = old level 15 cost
    getUpgradeCostAtLevel(level, starLevel) {
        const baseCost = this.getBaseUpgradeCost(starLevel);
        if (level === 1) return baseCost; // Level 1 uses base cost
        const cost = baseCost * Math.pow(1.2, level - 1);
        // Round to nearest 10 for level 16, otherwise round up normally
        if (level === 16) {
            return Math.ceil(cost / 10) * 10;
        }
        return Math.ceil(cost);
    }

    // Get upgrade cost for next level
    getUpgradeCost(rune) {
        return this.getUpgradeCostAtLevel(rune.level + 1, rune.starLevel);
    }

    // Calculate total investment in a rune (sum of all upgrade costs)
    // Runes now start at level 1, so we sum from level 1 to current level
    getTotalInvestment(rune) {
        let total = 0;
        for (let level = 1; level <= rune.level; level++) {
            total += this.getUpgradeCostAtLevel(level, rune.starLevel);
        }
        return total;
    }

    // Get salvage return (20% of total investment)
    getSalvageReturn(rune) {
        const totalInvestment = this.getTotalInvestment(rune);
        return Math.floor(totalInvestment * 0.2);
    }

    // Salvage runes (remove from inventory and return copper ingots)
    salvageRunes(runeIds) {
        let totalReturn = 0;
        const runesToRemove = [];

        runeIds.forEach(runeId => {
            const rune = this.getRuneById(runeId);
            if (rune) {
                totalReturn += this.getSalvageReturn(rune);
                runesToRemove.push(runeId);
            }
        });

        // Remove runes from inventory
        this.runeInventory = this.runeInventory.filter(r => !runesToRemove.includes(r.id));

        // Add copper ingots
        this.copperIngots += totalReturn;

        return totalReturn;
    }

    // Upgrade rune
    upgradeRune(runeId) {
        const rune = this.getRuneById(runeId);
        if (!rune || !this.canUpgradeRune(rune)) return false;

        const cost = this.getUpgradeCost(rune);
        this.copperIngots -= cost;

        // Increase level
        rune.level++;

        // Update primary stat value with new formula
        rune.primaryStatValue = this.calculatePrimaryStatValue(rune.primaryStat, rune.level, rune.starLevel);

        // Every 4 levels, upgrade or reveal secondary stat
        if (rune.level % 4 === 0) {
            this.upgradeOrRevealSecondaryStat(rune);
        }

        return true;
    }

    // Calculate primary stat value based on level
    // ATK & DEF: 1000 at level 0, 10000 at level 16
    //   - Every level: +500
    //   - Every 4 levels (4, 8, 12, 16): +750 (extra +250 boost)
    // Max HP: 10000 at level 0, 100000 at level 16
    //   - Every level: +5000
    //   - Every 4 levels (4, 8, 12, 16): +7500 (extra +2500 boost)
    // ATK %, DEF %, Max HP %: Percentage stats (e.g., 10 = 10%)
    //   - Start at 10% at level 0, increase by 5% per level, +2.5% extra every 4 levels
    // Get star level multiplier (1=20%, 2=40%, 3=60%, 4=80%, 5=100%)
    getStarMultiplier(starLevel) {
        return starLevel * 0.2; // 1=0.2, 2=0.4, 3=0.6, 4=0.8, 5=1.0
    }

    calculatePrimaryStatValue(stat, level, starLevel = 5) {
        const starMultiplier = this.getStarMultiplier(starLevel);
        
        switch (stat) {
            case Stat.Atk:
            case Stat.Def:
                // Base: 1000 (star 5), level 1 = old level 0, level 16 = old level 16
                // Formula: base + ((level - 1) * base * 0.4)
                const atkDefBase = 1000;
                const atkDefValue = atkDefBase + ((level - 1) * atkDefBase * 0.4);
                return Math.floor(atkDefValue * starMultiplier);
            
            case Stat.MaxHP:
                // Base: 10000 (star 5), level 1 = old level 0, level 16 = old level 16
                // Formula: base + ((level - 1) * base * 0.4)
                const hpBase = 10000;
                const hpValue = hpBase + ((level - 1) * hpBase * 0.4);
                return Math.floor(hpValue * starMultiplier);
            
            case Stat.AtkPcnt:
            case Stat.DefPcnt:
            case Stat.MaxHPPcnt:
                // Percentage stats: Base 10% at level 1 (star 5, same as old level 0), +40% of base per level
                // Formula: base + ((level - 1) * base * 0.4)
                const pcntBase = 10;
                const pcntValue = pcntBase + ((level - 1) * pcntBase * 0.4);
                return Math.floor(pcntValue * starMultiplier * 10) / 10; // Round to 1 decimal
            
            default:
                // For other stats (Speed, Crit, etc.) - all use 40% of base per level
                // Base values for 5-star, level 0:
                let baseValue;
                if (stat === Stat.Speed) {
                    baseValue = 5; // 5 for star 5
                } else if (stat === Stat.CritChance) {
                    baseValue = 5; // 5% for star 5
                } else if (stat === Stat.CritDmgMult) {
                    baseValue = 10; // 10% for star 5
                } else if (stat === Stat.Counter) {
                    baseValue = 5; // 5% for star 5
                } else if (stat === Stat.CounterDmgMult) {
                    baseValue = 10; // 10% for star 5
                } else if (stat === Stat.ComboChance) {
                    baseValue = 5; // 5% for star 5
                } else if (stat === Stat.ComboDmgMult) {
                    baseValue = 10; // 10% for star 5
                } else if (stat === Stat.SkillCritChance) {
                    baseValue = 5; // 5% for star 5
                } else if (stat === Stat.SkillDmgMult) {
                    baseValue = 10; // 10% for star 5
                } else if (stat === Stat.MainDmgMult) {
                    baseValue = 20; // 20% for star 5
                } else if (stat === Stat.Dodge) {
                    baseValue = 5; // 5% for star 5
                } else if (stat === Stat.PoisonChance) {
                    baseValue = 5; // 5% for star 5
                } else {
                    baseValue = 5; // Default 5 for star 5
                }
                // Apply 40% rule: base + ((level - 1) * base * 0.4)
                // Level 1 = old level 0, level 16 = old level 16
                const value = baseValue + ((level - 1) * baseValue * 0.4);
                return Math.floor(value * starMultiplier * 10) / 10; // Round to 1 decimal
        }
    }

    // Upgrade or reveal secondary stat
    // Every 4 levels (4, 8, 12, 16), randomly choose 1 of 4 secondary stat slots:
    // - If the chosen slot is locked: unlock it
    // - If the chosen slot is unlocked: upgrade it
    upgradeOrRevealSecondaryStat(rune) {
        if (!rune.secondaryStats) {
            rune.secondaryStats = [];
        }

        const maxSecondaryStats = 4;
        const currentCount = rune.secondaryStats.length;
        
        // Randomly choose 1 of 4 secondary stat slots (0-3)
        const chosenSlot = Math.floor(Math.random() * maxSecondaryStats);
        
        // Check if the chosen slot is unlocked or locked
        if (chosenSlot < currentCount) {
            // Chosen slot is unlocked - upgrade it
            const statToUpgrade = rune.secondaryStats[chosenSlot];
            const upgradeAmount = this.getSecondaryStatUpgradeAmount(statToUpgrade.stat, null, rune.starLevel);
            statToUpgrade.value += upgradeAmount;
            statToUpgrade.upgradeCount++;
        } else {
            // Chosen slot is locked - unlock it
            this.revealNewSecondaryStat(rune);
        }
    }

    // Get max secondary stats for rarity
    getMaxSecondaryStatsForRarity(rarity) {
        switch (rarity) {
            case Rarity.Common: return 0;
            case Rarity.Uncommon: return 1;
            case Rarity.Rare: return 2;
            case Rarity.Epic: return 3;
            case Rarity.Legendary: return 4;
            default: return 4;
        }
    }

    // Reveal new secondary stat
    // Always adds the new stat to the bottom of the list (maintains unlock order)
    revealNewSecondaryStat(rune) {
        const validStats = this.getValidSecondaryStats(rune);
        if (validStats.length === 0) return;

        const selectedStat = validStats[Math.floor(Math.random() * validStats.length)];
        const baseValue = this.getBaseSecondaryStatValue(selectedStat, rune.starLevel);
        // Push to end of array to keep newly unlocked stats at the bottom
        rune.secondaryStats.push(new RuneSubStat(selectedStat, baseValue));
    }

    // Upgrade random secondary stat
    upgradeRandomSecondaryStat(rune) {
        if (!rune.secondaryStats || rune.secondaryStats.length === 0) return;

        const statToUpgrade = rune.secondaryStats[Math.floor(Math.random() * rune.secondaryStats.length)];
        const upgradeAmount = this.getSecondaryStatUpgradeAmount(statToUpgrade.stat, null, rune.starLevel);
        statToUpgrade.value += upgradeAmount;
        statToUpgrade.upgradeCount++;
    }

    // Get secondary stat upgrade amount
    // All stats use 40% of base value per upgrade
    getSecondaryStatUpgradeAmount(stat, currentValue = null, starLevel = 5) {
        const baseValue = this.getBaseSecondaryStatValue(stat, starLevel);
        // For percentage stats, round to 1 decimal; for flat stats, round to integer
        if (this.isPercentageStat(stat)) {
            return Math.floor(baseValue * 0.4 * 10) / 10; // 40% of base, rounded to 1 decimal
        } else {
            let upgradeAmount = Math.floor(baseValue * 0.4); // 40% of base, rounded to integer
            // Special case: Speed secondary stat upgrades must be at least 1
            if (stat === Stat.Speed && upgradeAmount < 1) {
                upgradeAmount = 1;
            }
            return upgradeAmount;
        }
    }

    // Get valid secondary stats
    getValidSecondaryStats(rune) {
        const validStats = [
            Stat.CritChance, Stat.Counter, Stat.ComboChance, Stat.CritDmgMult,
            Stat.CounterDmgMult, Stat.ComboDmgMult, Stat.Speed, Stat.Dodge,
            Stat.Atk, Stat.MaxHP, Stat.Def, Stat.AtkPcnt, Stat.MaxHPPcnt, Stat.DefPcnt,
            Stat.SkillCritChance, Stat.SkillDmgMult, Stat.MainDmgMult
        ];

        // Remove primary stat
        const index = validStats.indexOf(rune.primaryStat);
        if (index > -1) validStats.splice(index, 1);

        // Remove existing secondary stats
        if (rune.secondaryStats) {
            rune.secondaryStats.forEach(subStat => {
                const idx = validStats.indexOf(subStat.stat);
                if (idx > -1) validStats.splice(idx, 1);
            });
        }

        return validStats;
    }

    // Get base secondary stat value (starting value at level 0)
    // ATK & DEF: start at 1000
    // Max HP: start at 10000
    // ATK %, DEF %, Max HP %: start at 10%
    getBaseSecondaryStatValue(stat, starLevel) {
        const starMultiplier = this.getStarMultiplier(starLevel);
        
        switch (stat) {
            case Stat.Atk:
            case Stat.Def:
                // Base 500 for star 5 (reduced by half from 1000)
                return Math.floor(500 * starMultiplier);
            case Stat.MaxHP:
                // Base 5000 for star 5 (reduced by half from 10000)
                return Math.floor(5000 * starMultiplier);
            case Stat.AtkPcnt:
            case Stat.DefPcnt:
            case Stat.MaxHPPcnt:
                // Base 10% for star 5
                return Math.floor(10 * starMultiplier * 10) / 10; // Round to 1 decimal
            default:
                // Secondary stats are half of primary stats (base values for 5-star, level 0)
                // Special case: Speed secondary stat is directly the star level (1/2/3/4/5)
                if (stat === Stat.Speed) {
                    return starLevel;
                }
                
                let baseValue;
                if (stat === Stat.CritChance) {
                    baseValue = 2.5; // Half of 5%
                } else if (stat === Stat.CritDmgMult) {
                    baseValue = 5; // Half of 10%
                } else if (stat === Stat.Counter) {
                    baseValue = 2.5; // Half of 5%
                } else if (stat === Stat.CounterDmgMult) {
                    baseValue = 5; // Half of 10%
                } else if (stat === Stat.ComboChance) {
                    baseValue = 2.5; // Half of 5%
                } else if (stat === Stat.ComboDmgMult) {
                    baseValue = 5; // Half of 10%
                } else if (stat === Stat.SkillCritChance) {
                    baseValue = 2.5; // Half of 5%
                } else if (stat === Stat.SkillDmgMult) {
                    baseValue = 5; // Half of 10%
                } else if (stat === Stat.MainDmgMult) {
                    baseValue = 10; // Half of 20%
                } else if (stat === Stat.Dodge) {
                    baseValue = 2.5; // Half of 5%
                } else if (stat === Stat.PoisonChance) {
                    baseValue = 2.5; // Half of 5%
                } else {
                    baseValue = 2.5; // Default half of 5
                }
                return Math.floor(baseValue * starMultiplier * 10) / 10; // Round to 1 decimal
        }
    }

    // Calculate set bonuses
    calculateSetBonuses() {
        const equippedRunes = this.getEquippedRunes();
        const runesBySet = {};

        // Group runes by set type
        equippedRunes.forEach(rune => {
            if (rune.setType === RuneSetType.None) return;
            if (!runesBySet[rune.setType]) {
                runesBySet[rune.setType] = [];
            }
            runesBySet[rune.setType].push(rune);
        });

        const bonuses = [];
        Object.keys(runesBySet).forEach(setType => {
            const count = runesBySet[setType].length;
            const setTypeNum = parseInt(setType);

            // Check 2-piece bonus - can have multiple complete sets
            if (count >= 2) {
                const bonus = this.getSetBonus(setTypeNum, 2);
                if (bonus) {
                    // Add bonus for each complete 2-piece set
                    const completeSets = Math.floor(count / 2);
                    for (let i = 0; i < completeSets; i++) {
                        bonuses.push(bonus);
                    }
                }
            }

            // Check 4-piece bonus - only one bonus per 4-piece set
            if (count >= 4) {
                const bonus = this.getSetBonus(setTypeNum, 4);
                if (bonus) bonuses.push(bonus);
            }
        });

        return bonuses;
    }

    // Get set bonus
    getSetBonus(setType, piecesRequired) {
        const setBonuses = {
            [RuneSetType.Wolf]: { 2: { stat: Stat.Atk, percent: 10 } },
            [RuneSetType.Lion]: { 2: { stat: Stat.MaxHP, percent: 10 } },
            [RuneSetType.Turtle]: { 2: { stat: Stat.Def, percent: 10 } },
            [RuneSetType.LigerClaw]: { 4: { stat: Stat.Atk, percent: 25 } },
            [RuneSetType.PhoenixFeather]: { 4: { stat: Stat.MaxHP, percent: 25 } },
            [RuneSetType.DragonScale]: { 4: { stat: Stat.Def, percent: 25 } },
            [RuneSetType.PoisonFang]: { 4: { stat: Stat.PoisonChance, percent: 30 } },
            [RuneSetType.Twinblades]: { 4: { stat: Stat.None, percent: 0 } }
        };

        if (setBonuses[setType] && setBonuses[setType][piecesRequired]) {
            return {
                setType: setType,
                piecesRequired: piecesRequired,
                ...setBonuses[setType][piecesRequired]
            };
        }
        return null;
    }

    // Get all set progress (including in-progress sets)
    getAllSetProgress() {
        const equippedRunes = this.getEquippedRunes();
        const runesBySet = {};

        // Group runes by set type
        equippedRunes.forEach(rune => {
            if (rune.setType === RuneSetType.None) return;
            if (!runesBySet[rune.setType]) {
                runesBySet[rune.setType] = [];
            }
            runesBySet[rune.setType].push(rune);
        });

        // Define all possible sets and their bonuses
        const allSets = [
            { type: RuneSetType.Wolf, piecesRequired: 2, stat: Stat.Atk, percent: 10 },
            { type: RuneSetType.Lion, piecesRequired: 2, stat: Stat.MaxHP, percent: 10 },
            { type: RuneSetType.Turtle, piecesRequired: 2, stat: Stat.Def, percent: 10 },
            { type: RuneSetType.LigerClaw, piecesRequired: 4, stat: Stat.Atk, percent: 25 },
            { type: RuneSetType.PhoenixFeather, piecesRequired: 4, stat: Stat.MaxHP, percent: 25 },
            { type: RuneSetType.DragonScale, piecesRequired: 4, stat: Stat.Def, percent: 25 },
            { type: RuneSetType.PoisonFang, piecesRequired: 4, stat: Stat.PoisonChance, percent: 30 },
            { type: RuneSetType.Twinblades, piecesRequired: 4, stat: Stat.None, percent: 0 }
        ];

        // Build progress list for all sets
        const progress = [];
        allSets.forEach(setInfo => {
            const count = runesBySet[setInfo.type] ? runesBySet[setInfo.type].length : 0;
            const isActive = count >= setInfo.piecesRequired;
            
            progress.push({
                setType: setInfo.type,
                count: count,
                piecesRequired: setInfo.piecesRequired,
                stat: setInfo.stat,
                percent: setInfo.percent,
                isActive: isActive
            });
        });

        return progress;
    }

    // Calculate total stats
    // Formula: (Sum of all flat stats) * (1 + sum of all % stats) = Final result
    calculateTotalStats() {
        const equippedRunes = this.getEquippedRunes();
        const setBonuses = this.calculateSetBonuses();

        // Initialize all stats
        const flatStats = {
            [Stat.Atk]: 10000,
            [Stat.Def]: 10000,
            [Stat.MaxHP]: 100000,
            [Stat.Speed]: 0
        };

        const percentStats = {
            [Stat.AtkPcnt]: 0,
            [Stat.DefPcnt]: 0,
            [Stat.MaxHPPcnt]: 0,
            [Stat.CritChance]: 0,
            [Stat.CritDmgMult]: 0,
            [Stat.Counter]: 0,
            [Stat.ComboChance]: 0,
            [Stat.CounterDmgMult]: 0,
            [Stat.ComboDmgMult]: 0,
            [Stat.Dodge]: 0,
            [Stat.SkillCritChance]: 0,
            [Stat.SkillDmgMult]: 0,
            [Stat.MainDmgMult]: 0,
            [Stat.PoisonChance]: 0
        };

        // Sum flat stats and percentage stats from runes
        equippedRunes.forEach(rune => {
            // Primary stat
            if (this.isFlatStat(rune.primaryStat)) {
                if (flatStats.hasOwnProperty(rune.primaryStat)) {
                    flatStats[rune.primaryStat] += rune.primaryStatValue;
                }
            } else if (this.isPercentageStat(rune.primaryStat)) {
                if (percentStats.hasOwnProperty(rune.primaryStat)) {
                    percentStats[rune.primaryStat] += rune.primaryStatValue;
                }
            }

            // Secondary stats
            if (rune.secondaryStats) {
                rune.secondaryStats.forEach(subStat => {
                    if (this.isFlatStat(subStat.stat)) {
                        if (flatStats.hasOwnProperty(subStat.stat)) {
                            flatStats[subStat.stat] += subStat.value;
                        }
                    } else if (this.isPercentageStat(subStat.stat)) {
                        if (percentStats.hasOwnProperty(subStat.stat)) {
                            percentStats[subStat.stat] += subStat.value;
                        }
                    }
                });
            }
        });

        // Apply set bonuses (percentage) to percentage totals
        setBonuses.forEach(bonus => {
            if (bonus.stat === Stat.Atk) {
                percentStats[Stat.AtkPcnt] += bonus.percent;
            } else if (bonus.stat === Stat.Def) {
                percentStats[Stat.DefPcnt] += bonus.percent;
            } else if (bonus.stat === Stat.MaxHP) {
                percentStats[Stat.MaxHPPcnt] += bonus.percent;
            } else if (percentStats.hasOwnProperty(bonus.stat)) {
                // For other percentage stats (like PoisonChance)
                percentStats[bonus.stat] += bonus.percent;
            }
        });

        // Calculate final stats: (Sum of flat) * (1 + sum of % / 100) for ATK/DEF/HP
        const totalAtk = Math.floor(flatStats[Stat.Atk] * (1 + percentStats[Stat.AtkPcnt] / 100));
        const totalDef = Math.floor(flatStats[Stat.Def] * (1 + percentStats[Stat.DefPcnt] / 100));
        const totalHp = Math.floor(flatStats[Stat.MaxHP] * (1 + percentStats[Stat.MaxHPPcnt] / 100));

        return {
            atk: totalAtk,
            def: totalDef,
            hp: totalHp,
            speed: flatStats[Stat.Speed],
            critChance: percentStats[Stat.CritChance],
            critDmgMult: percentStats[Stat.CritDmgMult],
            counter: percentStats[Stat.Counter],
            comboChance: percentStats[Stat.ComboChance],
            counterDmgMult: percentStats[Stat.CounterDmgMult],
            comboDmgMult: percentStats[Stat.ComboDmgMult],
            dodge: percentStats[Stat.Dodge],
            skillCritChance: percentStats[Stat.SkillCritChance],
            skillDmgMult: percentStats[Stat.SkillDmgMult],
            mainDmgMult: percentStats[Stat.MainDmgMult],
            poisonChance: percentStats[Stat.PoisonChance],
            bonuses: setBonuses
        };
    }

    // Check if stat is flat (not percentage)
    isFlatStat(stat) {
        return stat === Stat.Atk || stat === Stat.Def || stat === Stat.MaxHP || stat === Stat.Speed;
    }

    // Check if stat is a percentage stat
    isPercentageStat(stat) {
        return stat === Stat.AtkPcnt || stat === Stat.DefPcnt || stat === Stat.MaxHPPcnt ||
               stat === Stat.CritChance || stat === Stat.Counter || stat === Stat.ComboChance ||
               stat === Stat.Dodge || stat === Stat.SkillCritChance || stat === Stat.PoisonChance ||
               stat === Stat.CritDmgMult || stat === Stat.CounterDmgMult || stat === Stat.ComboDmgMult ||
               stat === Stat.SkillDmgMult || stat === Stat.MainDmgMult;
    }

    // Clear inventory
    clearInventory() {
        this.runeInventory = [];
    }

    // Generate random rune with optional floor-based star level distribution
    generateRandomRune(floor = null) {
        const rune = new Rune();
        
        // Random set type
        const setTypes = [RuneSetType.Wolf, RuneSetType.Lion, RuneSetType.Turtle, 
                        RuneSetType.LigerClaw, RuneSetType.PhoenixFeather, RuneSetType.DragonScale,
                        RuneSetType.PoisonFang, RuneSetType.Twinblades];
        rune.setType = setTypes[Math.floor(Math.random() * setTypes.length)];

        // Random rarity
        const rarities = [Rarity.Common, Rarity.Uncommon, Rarity.Rare, Rarity.Epic, Rarity.Legendary];
        rune.rarity = rarities[Math.floor(Math.random() * rarities.length)];

        // Determine star level based on floor
        if (floor === 10) {
            // Floor 10: 1★ (55%), 2★ (35%), 3★ (10%)
            const roll = Math.random();
            if (roll < 0.55) {
                rune.starLevel = 1;
            } else if (roll < 0.90) {
                rune.starLevel = 2;
            } else {
                rune.starLevel = 3;
            }
        } else if (floor === 50) {
            // Floor 50: 2★ (25%), 3★ (50%), 4★ (20%), 5★ (5%)
            const roll = Math.random();
            if (roll < 0.25) {
                rune.starLevel = 2;
            } else if (roll < 0.75) {
                rune.starLevel = 3;
            } else if (roll < 0.95) {
                rune.starLevel = 4;
            } else {
                rune.starLevel = 5;
            }
        } else if (floor === 100) {
            // Floor 100: 4★ (55%), 5★ (35%), 6★ (10%) - capped at 5★ since system supports 1-5
            const roll = Math.random();
            if (roll < 0.55) {
                rune.starLevel = 4;
            } else if (roll < 0.90) {
                rune.starLevel = 5;
            } else {
                rune.starLevel = 5; // 6★ not supported, use 5★ instead
            }
        } else {
            // Random star level (1-5) - default behavior
            rune.starLevel = Math.floor(Math.random() * 5) + 1;
        }
        rune.level = 1;

        // Assign a random slot number (1-6) to this rune
        const slotNumber = Math.floor(Math.random() * 6) + 1;
        rune.designatedSlot = slotNumber;
        
        // Use slot number to determine valid primary stats
        const validPrimaryStats = this.getValidPrimaryStatsForSlot(slotNumber);
        
        if (validPrimaryStats.length > 0) {
            rune.primaryStat = validPrimaryStats[Math.floor(Math.random() * validPrimaryStats.length)];
            rune.primaryStatValue = this.calculatePrimaryStatValue(rune.primaryStat, rune.level, rune.starLevel);
        } else {
            rune.primaryStat = Stat.Atk;
            rune.primaryStatValue = this.calculatePrimaryStatValue(Stat.Atk, rune.level, rune.starLevel);
        }

        // Generate secondary stats based on rarity (innately unlocked at level 1)
        // Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4
        this.generateSecondaryStats(rune);

        return rune;
    }

    // Get valid primary stats for slot
    getValidPrimaryStatsForSlot(slot) {
        // Slot 1: Always ATK flat
        if (slot === 1) {
            return [Stat.Atk];
        }
        // Slot 3: Always HP flat
        if (slot === 3) {
            return [Stat.MaxHP];
        }
        // Slot 5: Always DEF flat
        if (slot === 5) {
            return [Stat.Def];
        }
        // Slot 2: Crit Rate, Crit Damage, Skill Crit, Skill Damage, OR all other stats (ATK, DEF, HP and % versions)
        // But NOT: Speed, Dodge, Burst Damage, Combo stats, Counter stats
        if (slot === 2) {
            return [
                // Crit stats (exclusive to slot 2)
                Stat.CritChance, Stat.CritDmgMult, Stat.SkillCritChance, Stat.SkillDmgMult,
                // Basic stats (available in all slots except 1, 3, 5)
                Stat.Atk, Stat.Def, Stat.MaxHP, Stat.AtkPcnt, Stat.DefPcnt, Stat.MaxHPPcnt
            ];
        }
        // Slot 4: Combo Chance, Combo Damage, Counter Chance, Counter Damage, OR all other stats
        // But NOT: Speed, Dodge, Burst Damage, Crit stats
        if (slot === 4) {
            return [
                // Combo/Counter stats (exclusive to slot 4)
                Stat.ComboChance, Stat.ComboDmgMult, Stat.Counter, Stat.CounterDmgMult,
                // Basic stats (available in all slots except 1, 3, 5)
                Stat.Atk, Stat.Def, Stat.MaxHP, Stat.AtkPcnt, Stat.DefPcnt, Stat.MaxHPPcnt
            ];
        }
        // Slot 6: Speed, Dodge, Burst Damage, OR all other stats
        // But NOT: Crit stats, Combo stats, Counter stats
        if (slot === 6) {
            return [
                // Speed/Dodge/Burst stats (exclusive to slot 6)
                Stat.Speed, Stat.Dodge, Stat.MainDmgMult,
                // Basic stats (available in all slots except 1, 3, 5)
                Stat.Atk, Stat.Def, Stat.MaxHP, Stat.AtkPcnt, Stat.DefPcnt, Stat.MaxHPPcnt
            ];
        }
        // Fallback (shouldn't happen)
        return [Stat.Atk];
    }

    // Generate secondary stats
    generateSecondaryStats(rune) {
        const maxSecondaryStats = this.getMaxSecondaryStatsForRarity(rune.rarity);
        // Always generate exactly maxSecondaryStats number of secondary stats (not random)
        // Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4

        for (let i = 0; i < maxSecondaryStats; i++) {
            const validStats = this.getValidSecondaryStats(rune);
            if (validStats.length === 0) break;

            const selectedStat = validStats[Math.floor(Math.random() * validStats.length)];
            const baseValue = this.getBaseSecondaryStatValue(selectedStat, rune.starLevel);
            rune.secondaryStats.push(new RuneSubStat(selectedStat, baseValue));
        }
    }
}
