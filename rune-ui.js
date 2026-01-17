// ============================================
// UI CLASS
// ============================================
class RuneUI {
    constructor(runeSystem) {
        this.runeSystem = runeSystem;
        this.currentModalRune = null;
        this.salvageMode = false;
        this.selectedRunes = new Set();
        this.selectedInventorySlot = 'all'; // 'all' or '1'-'6'
        this.hiddenSets = new Set(); // Set of set types that are hidden (filtered out)
        this.sortMode = 'time'; // 'time', 'rarity', or 'set'
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateUI();
    }

    setupEventListeners() {
        // Generate runes button (Random)
        document.getElementById('generateRunes').addEventListener('click', () => {
            for (let i = 0; i < 10; i++) {
                const rune = this.runeSystem.generateRandomRune();
                this.runeSystem.addRune(rune);
            }
            this.updateUI();
            console.log('Added 10 random runes');
        });
        
        // Generate runes button (Floor 10)
        document.getElementById('generateRunesFloor10').addEventListener('click', () => {
            for (let i = 0; i < 10; i++) {
                const rune = this.runeSystem.generateRandomRune(10);
                this.runeSystem.addRune(rune);
            }
            this.updateUI();
            console.log('Added 10 random runes (Floor 10)');
        });
        
        // Generate runes button (Floor 50)
        document.getElementById('generateRunesFloor50').addEventListener('click', () => {
            for (let i = 0; i < 10; i++) {
                const rune = this.runeSystem.generateRandomRune(50);
                this.runeSystem.addRune(rune);
            }
            this.updateUI();
            console.log('Added 10 random runes (Floor 50)');
        });
        
        // Generate runes button (Floor 100)
        document.getElementById('generateRunesFloor100').addEventListener('click', () => {
            for (let i = 0; i < 10; i++) {
                const rune = this.runeSystem.generateRandomRune(100);
                this.runeSystem.addRune(rune);
            }
            this.updateUI();
            console.log('Added 10 random runes (Floor 100)');
        });

        // Add copper ingots button
        document.getElementById('addCopperIngots').addEventListener('click', () => {
            this.runeSystem.copperIngots += 100000;
            this.updateCurrency();
            console.log('Added 100,000 Copper 🪙');
        });

        // Inventory tab filters
        document.querySelectorAll('.inventory-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.selectInventorySlot(tab.dataset.slot);
            });
        });

        // Set filter buttons
        document.querySelectorAll('.set-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const setType = parseInt(btn.dataset.set);
                if (this.hiddenSets.has(setType)) {
                    this.hiddenSets.delete(setType);
                    btn.classList.add('active');
                } else {
                    this.hiddenSets.add(setType);
                    btn.classList.remove('active');
                }
                this.updateInventory();
            });
        });

        // Sort dropdown
        const sortButton = document.getElementById('sortButton');
        const sortDropdown = document.getElementById('sortDropdown');
        const sortOptions = sortDropdown.querySelectorAll('a');

        sortButton.addEventListener('click', (e) => {
            e.stopPropagation();
            sortDropdown.classList.toggle('show');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!sortButton.contains(e.target) && !sortDropdown.contains(e.target)) {
                sortDropdown.classList.remove('show');
            }
        });

        sortOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                e.preventDefault();
                const sortMode = option.dataset.sort;
                this.sortMode = sortMode;
                
                // Update button text
                const sortTexts = {
                    'time': 'Sort by Received',
                    'rarity': 'Sort by Rarity',
                    'set': 'Sort by Sets'
                };
                sortButton.textContent = sortTexts[sortMode] + ' ▼';
                
                // Update active state
                sortOptions.forEach(opt => opt.style.background = '');
                option.style.background = 'rgba(59, 130, 246, 0.3)';
                
                sortDropdown.classList.remove('show');
                this.updateInventory();
            });
        });

        // Salvage button
        document.getElementById('salvageButton').addEventListener('click', () => {
            this.enterSalvageMode();
        });

        // Confirm salvage button
        document.getElementById('confirmSalvageButton').addEventListener('click', () => {
            this.confirmSalvage();
        });

        // Cancel salvage button
        document.getElementById('cancelSalvageButton').addEventListener('click', () => {
            this.exitSalvageMode();
        });
        
        // Auto salvage all button
        document.getElementById('autoSalvageButton').addEventListener('click', () => {
            this.autoSalvageAll();
        });

        // Rune slot clicks (unequip)
        document.querySelectorAll('.rune-slot').forEach(slot => {
            slot.addEventListener('click', (e) => {
                const slotNum = parseInt(slot.dataset.slot);
                const rune = this.runeSystem.getEquippedRuneInSlot(slotNum);
                if (rune) {
                    this.showRuneModal(rune);
                }
            });
        });

        // Modal close button
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        // Modal backdrop click
        document.getElementById('runeModal').addEventListener('click', (e) => {
            if (e.target.id === 'runeModal') {
                this.closeModal();
            }
        });

        // Upgrade button
        document.getElementById('upgradeButton').addEventListener('click', () => {
            if (this.currentModalRune) {
                if (this.runeSystem.upgradeRune(this.currentModalRune.id)) {
                    this.updateRuneModal();
                    this.updateUI();
                    this.updateCurrency();
                    console.log(`Upgraded rune ${this.currentModalRune.id} to level ${this.currentModalRune.level}`);
                } else {
                    alert('Cannot upgrade: Insufficient Copper 🪙 or already at max level');
                }
            }
        });

        // Salvage button (in modal)
        document.getElementById('salvageButtonModal').addEventListener('click', () => {
            if (this.currentModalRune) {
                const rune = this.currentModalRune;
                
                // Check if rune is locked
                if (rune.locked) {
                    alert('This rune is locked. Unlock it first to salvage.');
                    return;
                }
                
                // Check if rune is equipped
                if (rune.isEquipped) {
                    alert('Cannot salvage equipped rune. Unequip it first.');
                    return;
                }
                
                if (!confirm(`Are you sure you want to salvage this rune? You will receive ${this.formatNumber(this.runeSystem.getSalvageReturn(rune))} Copper 🪙.`)) {
                    return;
                }
                
                const totalReturn = this.runeSystem.salvageRunes([rune.id]);
                alert(`Salvaged rune for ${this.formatNumber(totalReturn)} Copper 🪙!`);
                
                this.closeModal();
                this.updateUI();
            }
        });
        
        // Equip button
        document.getElementById('equipButton').addEventListener('click', () => {
            if (this.currentModalRune) {
                // Equip to the rune's designated slot
                const targetSlot = this.currentModalRune.designatedSlot;
                if (this.runeSystem.equipRune(this.currentModalRune.id, targetSlot)) {
                    this.updateUI();
                    this.closeModal();
                    console.log(`Equipped rune ${this.currentModalRune.id} to slot ${targetSlot}`);
                } else {
                    alert(`Cannot equip: This rune can only be equipped to slot ${targetSlot}`);
                }
            }
        });

        // Unequip button
        document.getElementById('unequipButton').addEventListener('click', () => {
            if (this.currentModalRune) {
                this.runeSystem.unequipRune(this.currentModalRune.id);
                this.updateUI();
                this.closeModal();
                console.log(`Unequipped rune ${this.currentModalRune.id}`);
            }
        });
    }

    updateUI() {
        this.updateRuneSlots();
        this.updateInventory();
        this.updateStats();
        this.updateCurrency();
    }

    updateCurrency() {
        document.getElementById('copperIngots').textContent = this.formatNumber(this.runeSystem.copperIngots);
    }

    // Select inventory slot and update UI
    selectInventorySlot(slot) {
        // Update selected slot
        this.selectedInventorySlot = slot;
        
        // Update active tab
        document.querySelectorAll('.inventory-tab').forEach(t => t.classList.remove('active'));
        const targetTab = document.querySelector(`.inventory-tab[data-slot="${slot}"]`);
        if (targetTab) {
            targetTab.classList.add('active');
        }
        
        // Update inventory display
        this.updateInventory();
    }

    updateRuneSlots() {
        const slots = document.querySelectorAll('.rune-slot');
        slots.forEach(slot => {
            const slotNum = parseInt(slot.dataset.slot);
            const rune = this.runeSystem.getEquippedRuneInSlot(slotNum);
            
            // Clear slot
            slot.classList.remove('filled');
            
            // Remove existing click handler if it exists (for empty slots)
            if (slot.dataset.hasEmptyClickHandler === 'true') {
                slot.style.cursor = '';
                slot.removeEventListener('click', slot._emptySlotClickHandler);
                delete slot._emptySlotClickHandler;
                slot.dataset.hasEmptyClickHandler = 'false';
            }
            
            // Create content wrapper
            let content = document.createElement('div');
            content.className = 'rune-slot-content';
            content.innerHTML = `<span class="rune-slot-number">${slotNum}</span>`;
            
            if (rune) {
                slot.classList.add('filled');
                const rarityClass = this.getRarityClass(rune.rarity);
                const starDisplay = this.generateStarDisplay(rune.starLevel);
                const lockIcon = rune.locked ? '🔒' : '🔓';
                const lockClass = rune.locked ? 'locked' : '';
                
                content.innerHTML = `
                    <span class="rune-slot-number">${slotNum}</span>
                    <div class="rune-lock-icon ${lockClass}" data-rune-id="${rune.id}" title="${rune.locked ? 'Unlock' : 'Lock'}">${lockIcon}</div>
                    <div class="rune-card ${rarityClass}">
                        <div class="rune-set-name">${this.getSetName(rune.setType)}</div>
                        <div class="rune-stars">${starDisplay}</div>
                        <div class="rune-level">Lv. ${rune.level}/16</div>
                    </div>
                `;
                
                // Lock icon click handler for equipped runes
                const lockIconElement = content.querySelector('.rune-lock-icon');
                if (lockIconElement) {
                    lockIconElement.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.toggleRuneLock(rune.id);
                    });
                }
            } else {
                content.innerHTML += '<div class="empty-slot-text">Empty</div>';
                // Add click handler to empty slot to switch inventory tab
                slot.style.cursor = 'pointer';
                const clickHandler = () => {
                    this.selectInventorySlot(slotNum.toString());
                };
                slot._emptySlotClickHandler = clickHandler;
                slot.addEventListener('click', clickHandler);
                slot.dataset.hasEmptyClickHandler = 'true';
            }
            
            slot.innerHTML = '';
            slot.appendChild(content);
        });
    }

    updateInventory() {
        const inventoryGrid = document.getElementById('inventoryGrid');
        let unequippedRunes = this.runeSystem.getUnequippedRunes();
        
        // Filter by selected slot
        if (this.selectedInventorySlot !== 'all') {
            const slotNum = parseInt(this.selectedInventorySlot);
            unequippedRunes = unequippedRunes.filter(rune => rune.designatedSlot === slotNum);
        }
        
        // Filter by hidden sets
        unequippedRunes = unequippedRunes.filter(rune => {
            if (rune.setType === RuneSetType.None) return true; // Show runes with no set
            return !this.hiddenSets.has(rune.setType);
        });
        
        // Sort based on selected sort mode
        if (this.sortMode === 'time') {
            // Sort by ID descending (newest first - higher ID = newer rune)
            unequippedRunes.sort((a, b) => b.id - a.id);
        } else if (this.sortMode === 'rarity') {
            // Sort by rarity (Legendary first, then Epic, Rare, Uncommon, Common)
            // If same rarity, sort by star level descending (highest stars first)
            // If same star level, sort by ID descending (newest first)
            unequippedRunes.sort((a, b) => {
                if (b.rarity !== a.rarity) {
                    return b.rarity - a.rarity; // Higher rarity first
                }
                if (b.starLevel !== a.starLevel) {
                    return b.starLevel - a.starLevel; // Higher star level first
                }
                return b.id - a.id; // Newest first for same rarity and star level
            });
        } else if (this.sortMode === 'set') {
            // Sort by set type, then by star level descending (highest stars first)
            // If same star level, sort by rarity descending (highest rarity first)
            unequippedRunes.sort((a, b) => {
                if (a.setType !== b.setType) {
                    return a.setType - b.setType; // Sort by set type
                }
                if (b.starLevel !== a.starLevel) {
                    return b.starLevel - a.starLevel; // Higher star level first
                }
                return b.rarity - a.rarity; // Higher rarity first for same set and star level
            });
        }
        
        if (unequippedRunes.length === 0) {
            const message = this.selectedInventorySlot === 'all' 
                ? 'No runes in inventory. Click "Add 10 Random Runes" to start!'
                : `No runes for Slot ${this.selectedInventorySlot} in inventory.`;
            inventoryGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; color: rgba(255,255,255,0.5); padding: 40px;">
                    ${message}
                </div>
            `;
            return;
        }

        inventoryGrid.innerHTML = '';
        unequippedRunes.forEach(rune => {
            const rarityClass = this.getRarityClass(rune.rarity);
            const isSelected = this.selectedRunes.has(rune.id);
            const item = document.createElement('div');
            item.className = `inventory-item ${this.salvageMode ? 'salvage-mode' : ''} ${isSelected ? 'selected' : ''}`;
            item.dataset.runeId = rune.id;
            // Generate star display
            const starDisplay = this.generateStarDisplay(rune.starLevel);
            
            const lockIcon = rune.locked ? '🔒' : '🔓';
            const lockClass = rune.locked ? 'locked' : '';
            
            item.innerHTML = `
                <div class="rune-lock-icon ${lockClass}" data-rune-id="${rune.id}" title="${rune.locked ? 'Unlock' : 'Lock'}">${lockIcon}</div>
                <div class="rune-card ${rarityClass}" style="width: 100%; height: 100%;">
                    <div class="rune-set-name">${this.getSetName(rune.setType)}</div>
                    <div class="rune-slot-number" style="font-size: 10px; opacity: 0.8;">Slot ${rune.designatedSlot}</div>
                    <div class="rune-stars">${starDisplay}</div>
                    <div class="rune-level">Lv. ${rune.level}/16</div>
                </div>
                <div class="checkbox-empty"></div>
                <div class="checkmark">✓</div>
            `;
            
            // Lock icon click handler
            const lockIconElement = item.querySelector('.rune-lock-icon');
            lockIconElement.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleRuneLock(rune.id);
            });
            
            if (this.salvageMode) {
                item.addEventListener('click', () => {
                    if (!rune.locked) {
                        this.toggleRuneSelection(rune.id);
                    }
                });
            } else {
                item.addEventListener('click', () => {
                    this.showRuneModal(rune);
                });
            }
            
            inventoryGrid.appendChild(item);
        });
    }

    updateStats() {
        const stats = this.runeSystem.calculateTotalStats();
        
        // Update all stat displays
        document.getElementById('totalAtk').textContent = this.formatNumber(stats.atk);
        document.getElementById('totalDef').textContent = this.formatNumber(stats.def);
        document.getElementById('totalHp').textContent = this.formatNumber(stats.hp);
        document.getElementById('totalSpeed').textContent = this.formatNumber(stats.speed);
        document.getElementById('totalCritChance').textContent = stats.critChance + '%';
        document.getElementById('totalCritDmgMult').textContent = stats.critDmgMult + '%';
        document.getElementById('totalCounter').textContent = stats.counter + '%';
        document.getElementById('totalComboChance').textContent = stats.comboChance + '%';
        document.getElementById('totalCounterDmgMult').textContent = stats.counterDmgMult + '%';
        document.getElementById('totalComboDmgMult').textContent = stats.comboDmgMult + '%';
        document.getElementById('totalDodge').textContent = stats.dodge + '%';
        document.getElementById('totalSkillCritChance').textContent = stats.skillCritChance + '%';
        document.getElementById('totalSkillDmgMult').textContent = stats.skillDmgMult + '%';
        document.getElementById('totalMainDmgMult').textContent = stats.mainDmgMult + '%';

        // Update set bonuses - show all sets with progress (hide 0/X sets)
        const setBonusesDiv = document.getElementById('setBonuses');
        const allSetProgress = this.runeSystem.getAllSetProgress();
        
        // Filter out sets with 0 pieces
        const visibleSets = allSetProgress.filter(progress => progress.count > 0);
        
        let html = '<h3 style="color: #fff; margin-bottom: 8px; font-size: 14px;">Active Set Bonuses</h3>';
        
        if (visibleSets.length === 0) {
            html += '<div style="color: rgba(255,255,255,0.5); font-size: 12px;">No set bonuses active</div>';
        } else {
            visibleSets.forEach(progress => {
                const setName = this.getSetName(progress.setType);
                const bonusText = this.getSetBonusText(progress.setType, progress.stat, progress.percent);
                
                // For 2-piece sets, if count exceeds piecesRequired, show multiple entries
                if (progress.piecesRequired === 2 && progress.count > 2) {
                    // Calculate how many complete sets and remaining pieces
                    const completeSets = Math.floor(progress.count / 2);
                    const remainingPieces = progress.count % 2;
                    
                    // Show each complete set (2/2)
                    for (let i = 0; i < completeSets; i++) {
                        const textColor = '#4caf50';
                        const borderColor = '#4caf50';
                        const bgColor = 'rgba(76, 175, 80, 0.2)';
                        html += `
                            <div class="set-bonus-item" style="padding: 6px; font-size: 12px; color: ${textColor}; border-left-color: ${borderColor}; background: ${bgColor};">
                                2/2 ${setName}: ${bonusText}
                            </div>
                        `;
                    }
                    
                    // Show remaining pieces if any (1/2)
                    if (remainingPieces > 0) {
                        const textColor = 'rgba(255,255,255,0.5)';
                        const borderColor = 'rgba(255,255,255,0.3)';
                        const bgColor = 'rgba(255,255,255,0.05)';
                        html += `
                            <div class="set-bonus-item" style="padding: 6px; font-size: 12px; color: ${textColor}; border-left-color: ${borderColor}; background: ${bgColor};">
                                ${remainingPieces}/2 ${setName}: ${bonusText}
                            </div>
                        `;
                    }
                } else {
                    // Normal display for other cases
                    const textColor = progress.isActive ? '#4caf50' : 'rgba(255,255,255,0.5)';
                    const borderColor = progress.isActive ? '#4caf50' : 'rgba(255,255,255,0.3)';
                    const bgColor = progress.isActive ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255,255,255,0.05)';
                    html += `
                        <div class="set-bonus-item" style="padding: 6px; font-size: 12px; color: ${textColor}; border-left-color: ${borderColor}; background: ${bgColor};">
                            ${progress.count}/${progress.piecesRequired} ${setName}: ${bonusText}
                        </div>
                    `;
                }
            });
        }
        
        setBonusesDiv.innerHTML = html;
    }

    showRuneModal(rune) {
        this.currentModalRune = rune;
        const modal = document.getElementById('runeModal');
        modal.classList.add('active');
        this.updateRuneModal();
    }

    closeModal() {
        const modal = document.getElementById('runeModal');
        modal.classList.remove('active');
        this.currentModalRune = null;
    }

    updateRuneModal() {
        if (!this.currentModalRune) return;

        const rune = this.currentModalRune;
        
        document.getElementById('modalTitle').textContent = `${this.getSetName(rune.setType)} Rune`;
        document.getElementById('modalSetName').textContent = this.getSetName(rune.setType);
        document.getElementById('modalSlot').textContent = rune.designatedSlot;
        document.getElementById('modalLevel').textContent = rune.level;
        document.getElementById('modalRarity').textContent = this.getRarityName(rune.rarity);
        document.getElementById('modalStarLevel').innerHTML = this.generateStarDisplay(rune.starLevel);

        // Primary stat
        document.getElementById('modalPrimaryStatName').textContent = this.getStatName(rune.primaryStat);
        document.getElementById('modalPrimaryStatValue').textContent = this.formatStatValue(rune.primaryStat, rune.primaryStatValue);

        // Secondary stats
        const secondaryStatsDiv = document.getElementById('modalSecondaryStats');
        if (!rune.secondaryStats || rune.secondaryStats.length === 0) {
            secondaryStatsDiv.innerHTML = '<div style="color: rgba(255,255,255,0.5);">No secondary stats</div>';
        } else {
            secondaryStatsDiv.innerHTML = '';
            rune.secondaryStats.forEach(subStat => {
                const statLine = document.createElement('div');
                statLine.className = 'stat-line';
                statLine.innerHTML = `
                    <span>${this.getStatName(subStat.stat)}</span>
                    <span>${this.formatStatValue(subStat.stat, subStat.value)}${subStat.upgradeCount > 0 ? ` (+${subStat.upgradeCount})` : ''}</span>
                `;
                secondaryStatsDiv.appendChild(statLine);
            });
        }

        // Set bonus information
        const setBonusDiv = document.getElementById('modalSetBonus');
        if (rune.setType === RuneSetType.None) {
            setBonusDiv.innerHTML = '<div style="color: rgba(255,255,255,0.5);">No set bonus</div>';
        } else {
            const allSetProgress = this.runeSystem.getAllSetProgress();
            const setProgress = allSetProgress.find(p => p.setType === rune.setType);
            
            if (setProgress) {
                const bonusText = this.getSetBonusText(rune.setType, setProgress.stat, setProgress.percent);
                const textColor = setProgress.isActive ? '#4caf50' : 'rgba(255,255,255,0.5)';
                setBonusDiv.innerHTML = `
                    <div style="color: ${textColor}; font-size: 14px;">
                        <div style="margin-bottom: 8px;"><strong>Set Bonus:</strong></div>
                        <div>${setProgress.count}/${setProgress.piecesRequired} ${this.getSetName(rune.setType)}: ${bonusText}</div>
                    </div>
                `;
            } else {
                // Fallback if set not found
                const bonus = this.runeSystem.getSetBonus(rune.setType, 2) || this.runeSystem.getSetBonus(rune.setType, 4);
                if (bonus) {
                    const bonusText = this.getSetBonusText(rune.setType, bonus.stat, bonus.percent);
                    setBonusDiv.innerHTML = `
                        <div style="color: rgba(255,255,255,0.5); font-size: 14px;">
                            <div style="margin-bottom: 8px;"><strong>Set Bonus:</strong></div>
                            <div>${bonus.piecesRequired}-piece ${this.getSetName(rune.setType)}: ${bonusText}</div>
                        </div>
                    `;
                } else {
                    setBonusDiv.innerHTML = '<div style="color: rgba(255,255,255,0.5);">No set bonus</div>';
                }
            }
        }

        // Upgrade cost
        const cost = this.runeSystem.getUpgradeCost(rune);
        const canUpgrade = this.runeSystem.canUpgradeRune(rune);
        
        if (rune.level >= 16) {
            // Max level - show green message instead of upgrade cost
            document.getElementById('upgradeCost').textContent = 'This rune has reached Max Level.';
            document.getElementById('upgradeCost').style.color = '#10b981';
            document.getElementById('upgradeButton').textContent = 'Max Level';
        } else {
            // Show upgrade cost
            document.getElementById('upgradeCost').innerHTML = `Upgrade Cost: ${this.formatNumber(cost)} <span class="coin-emoji">🪙</span> (You have: ${this.formatNumber(this.runeSystem.copperIngots)} <span class="coin-emoji">🪙</span>)`;
            document.getElementById('upgradeCost').style.color = canUpgrade ? '#10b981' : '#ef4444';
            document.getElementById('upgradeButton').innerHTML = `Upgrade ${this.formatNumber(cost)} <span class="coin-emoji">🪙</span>`;
        }
        
        document.getElementById('upgradeButton').disabled = !canUpgrade || rune.level >= 16;

        // Salvage button - only show if rune is not equipped and not locked
        const salvageButton = document.getElementById('salvageButtonModal');
        if (rune.isEquipped || rune.locked) {
            salvageButton.style.display = 'none';
        } else {
            salvageButton.style.display = 'block';
        }
        
        // Equip/Unequip buttons
        if (rune.isEquipped) {
            document.getElementById('equipButton').style.display = 'none';
            document.getElementById('unequipButton').style.display = 'block';
        } else {
            document.getElementById('equipButton').style.display = 'block';
            document.getElementById('unequipButton').style.display = 'none';
        }
    }

    // Helper methods
    getRarityClass(rarity) {
        const classes = {
            [Rarity.Common]: 'rarity-common',
            [Rarity.Uncommon]: 'rarity-uncommon',
            [Rarity.Rare]: 'rarity-rare',
            [Rarity.Epic]: 'rarity-epic',
            [Rarity.Legendary]: 'rarity-legendary'
        };
        return classes[rarity] || 'rarity-common';
    }

    getRarityName(rarity) {
        const names = {
            [Rarity.Common]: 'Common',
            [Rarity.Uncommon]: 'Uncommon',
            [Rarity.Rare]: 'Rare',
            [Rarity.Epic]: 'Epic',
            [Rarity.Legendary]: 'Legendary'
        };
        return names[rarity] || 'Common';
    }

    getSetName(setType) {
        const names = {
            [RuneSetType.Wolf]: 'Wolf Set',
            [RuneSetType.Lion]: 'Lion Set',
            [RuneSetType.Turtle]: 'Turtle Set',
            [RuneSetType.LigerClaw]: 'Liger Claw Set',
            [RuneSetType.PhoenixFeather]: 'Phoenix Feather Set',
            [RuneSetType.DragonScale]: 'Dragon Scale Set',
            [RuneSetType.PoisonFang]: 'Poison Fang Set',
            [RuneSetType.Twinblades]: 'Twinblades Set'
        };
        return names[setType] || 'Unknown Set';
    }

    getSetBonusText(setType, stat, percent) {
        // Special case for Poison Fang set
        if (setType === RuneSetType.PoisonFang) {
            return 'Chance to Poison on Attacks';
        }
        // Special case for Twinblades set
        if (setType === RuneSetType.Twinblades) {
            return 'Increase max Combo hit count by 1';
        }
        // Default: show as percentage stat
        const statName = this.getStatName(stat);
        return `Grants ${percent}% ${statName}`;
    }

    getStatName(stat) {
        const names = {
            [Stat.Atk]: 'ATK',
            [Stat.Def]: 'DEF',
            [Stat.MaxHP]: 'Max HP',
            [Stat.AtkPcnt]: 'ATK %',
            [Stat.DefPcnt]: 'DEF %',
            [Stat.MaxHPPcnt]: 'Max HP %',
            [Stat.Speed]: 'Speed',
            [Stat.CritChance]: 'Crit %',
            [Stat.CritDmgMult]: 'Crit Damage %',
            [Stat.Counter]: 'Counter %',
            [Stat.ComboChance]: 'Combo %',
            [Stat.CounterDmgMult]: 'Counter Damage %',
            [Stat.ComboDmgMult]: 'Combo Damage %',
            [Stat.Dodge]: 'Dodge %',
            [Stat.SkillCritChance]: 'Skill Crit %',
            [Stat.SkillDmgMult]: 'Skill Damage %',
            [Stat.MainDmgMult]: 'Burst Damage %',
            [Stat.PoisonChance]: 'Poison %'
        };
        return names[stat] || 'Unknown';
    }

    formatStatValue(stat, value) {
        const isPercentage = this.isPercentageStat(stat);
        if (isPercentage) {
            return `${value}%`;
        } else {
            return this.formatNumber(value);
        }
    }

    isPercentageStat(stat) {
        return stat === Stat.AtkPcnt || stat === Stat.DefPcnt || stat === Stat.MaxHPPcnt ||
               stat === Stat.CritChance || stat === Stat.Counter || stat === Stat.ComboChance ||
               stat === Stat.Dodge || stat === Stat.SkillCritChance || stat === Stat.CritDmgMult ||
               stat === Stat.CounterDmgMult || stat === Stat.ComboDmgMult || stat === Stat.SkillDmgMult ||
               stat === Stat.MainDmgMult;
    }

    formatNumber(num) {
        // Use commas for thousands separators
        return num.toLocaleString('en-US');
    }

    generateStarDisplay(starLevel) {
        let html = '<div class="star-container">';
        for (let i = 1; i <= 5; i++) {
            if (i <= starLevel) {
                html += '<span class="star star-filled">★</span>';
            } else {
                html += '<span class="star star-empty">★</span>';
            }
        }
        html += '</div>';
        return html;
    }

    // Salvage mode methods
    enterSalvageMode() {
        this.salvageMode = true;
        this.selectedRunes.clear();
        document.getElementById('salvageButton').style.display = 'none';
        document.getElementById('confirmSalvageButton').style.display = 'block';
        document.getElementById('cancelSalvageButton').style.display = 'block';
        document.getElementById('salvageTotalDisplay').style.display = 'block';
        this.updateSalvageTotal();
        this.updateInventory();
    }

    exitSalvageMode() {
        this.salvageMode = false;
        this.selectedRunes.clear();
        document.getElementById('salvageButton').style.display = 'block';
        document.getElementById('confirmSalvageButton').style.display = 'none';
        document.getElementById('cancelSalvageButton').style.display = 'none';
        document.getElementById('generateRunes').style.display = 'block';
        document.getElementById('salvageTotalDisplay').style.display = 'none';
        this.updateInventory();
    }

    toggleRuneSelection(runeId) {
        if (this.selectedRunes.has(runeId)) {
            this.selectedRunes.delete(runeId);
        } else {
            this.selectedRunes.add(runeId);
        }
        this.updateSalvageTotal();
        this.updateInventory();
    }

    updateSalvageTotal() {
        let total = 0;
        this.selectedRunes.forEach(runeId => {
            const rune = this.runeSystem.getRuneById(runeId);
            if (rune && !rune.locked) {
                total += this.runeSystem.getSalvageReturn(rune);
            }
        });
        document.getElementById('salvageTotal').textContent = this.formatNumber(total);
    }

    confirmSalvage() {
        if (this.selectedRunes.size === 0) {
            alert('Please select at least one rune to salvage.');
            return;
        }

        // Filter out locked runes
        const runeIds = Array.from(this.selectedRunes).filter(runeId => {
            const rune = this.runeSystem.getRuneById(runeId);
            return rune && !rune.locked;
        });
        
        if (runeIds.length === 0) {
            alert('All selected runes are locked. Please unlock them first to salvage.');
            return;
        }
        
        const lockedCount = this.selectedRunes.size - runeIds.length;
        if (lockedCount > 0) {
            alert(`${lockedCount} rune(s) are locked and cannot be salvaged.`);
        }
        
        const totalReturn = this.runeSystem.salvageRunes(runeIds);
        
        alert(`Salvaged ${runeIds.length} rune(s) for ${this.formatNumber(totalReturn)} Copper 🪙!`);
        
        this.exitSalvageMode();
        this.updateUI();
    }
    
    autoSalvageAll() {
        const unequippedRunes = this.runeSystem.getUnequippedRunes();
        if (unequippedRunes.length === 0) {
            alert('No runes in inventory to salvage.');
            return;
        }
        
        // Filter out locked runes
        const unlockableRunes = unequippedRunes.filter(rune => !rune.locked);
        const lockedCount = unequippedRunes.length - unlockableRunes.length;
        
        if (unlockableRunes.length === 0) {
            alert('All runes in inventory are locked. Please unlock them first to salvage.');
            return;
        }
        
        let confirmMessage = `Are you sure you want to salvage ${unlockableRunes.length} rune(s) in your inventory?`;
        if (lockedCount > 0) {
            confirmMessage += `\n\n${lockedCount} locked rune(s) will be skipped.`;
        }
        
        if (!confirm(confirmMessage)) {
            return;
        }
        
        const runeIds = unlockableRunes.map(rune => rune.id);
        const totalReturn = this.runeSystem.salvageRunes(runeIds);
        
        let message = `Salvaged ${runeIds.length} rune(s) for ${this.formatNumber(totalReturn)} Copper 🪙!`;
        if (lockedCount > 0) {
            message += `\n\n${lockedCount} locked rune(s) were skipped.`;
        }
        alert(message);
        
        this.updateUI();
    }
    
    toggleRuneLock(runeId) {
        const rune = this.runeSystem.getRuneById(runeId);
        if (rune) {
            rune.locked = !rune.locked;
            this.updateUI();
        }
    }
}
