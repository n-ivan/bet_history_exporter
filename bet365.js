// Auto-load all bets by clicking "Show More" button until all are visible
function view_all_bets() {
    return new Promise((resolve) => {
        const intervalId = setInterval(() => {
            const showMoreButton = document.querySelector('.hl-SummaryRenderer_ShowMore');
            if (showMoreButton) {
                showMoreButton.click();
            } else {
                clearInterval(intervalId);
                resolve();
            }
        }, 100);
    });
}

// Extract datetime in ISO8601 format (YYYY-MM-DDTHH:MM:SS)
function extractDateTime(betElement) {
    const dateTime = betElement.querySelector('.h-BetSummary_DateAndTime')?.innerText?.trim();
    if (!dateTime) return '';

    // Input format: "MM/DD/YYYY HH:MM:SS"
    const [datePart, timePart] = dateTime.split(' ');
    if (!datePart || !timePart) return '';

    const [month, day, year] = datePart.split('/');
    // Output format: "YYYY-MM-DDTHH:MM:SS"
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${timePart}`;
}

// Extract bet type (Single, X Leg Parlay, Same Game Parlay)
function extractBetType(betElement) {
    // Check for Same Game Parlay header
    const sgpHeader = betElement.querySelector('.h-BetBuilderMultipleSelections_HeaderContainer > div:first-child');
    if (sgpHeader) {
        return sgpHeader.innerText.trim();
    }

    // Parse from stake description
    const stakeDesc = betElement.querySelector('.h-StakeDescription_Text div')?.innerText?.trim() || '';

    // Match "X Leg Parlay" pattern
    const parlayMatch = stakeDesc.match(/(\d+ Leg Parlay)/);
    if (parlayMatch) {
        return parlayMatch[1];
    }

    // Check for SGP in stake description
    if (stakeDesc.includes('Same Game Parlay')) {
        return 'Same Game Parlay';
    }

    // Count selections - if multiple, it's a parlay
    const selections = betElement.querySelectorAll('.h-BetSelection');
    if (selections.length > 1) {
        return `${selections.length} Leg Parlay`;
    }

    return 'Single';
}

// Extract fixture/game matchup (for SGP)
function extractFixture(betElement) {
    const sgpFixture = betElement.querySelector('.h-BetBuilderMultipleSelections_FixtureLabel');
    if (sgpFixture) {
        return sgpFixture.innerText.trim();
    }
    return '';
}

// Extract all selections combined with " | " separator
function extractSelections(betElement) {
    const selections = [];

    // Check for Same Game Parlay selections (BetBuilder)
    const sgpSelections = betElement.querySelectorAll('.h-BetBuilderSelection_SelectionLabel');
    sgpSelections.forEach(sel => {
        selections.push(sel.innerText.trim().replace(/\s+/g, ' '));
    });

    // Check for regular parlay/single selections
    const regularSelections = betElement.querySelectorAll('.h-BetSelection_Name');
    regularSelections.forEach(sel => {
        selections.push(sel.innerText.trim());
    });

    return selections.join(' | ');
}

// Extract final/boosted odds
function extractOdds(betElement) {
    // SGP odds - get the last span (final/boosted odds)
    const sgpOddsEl = betElement.querySelector('.h-BetBuilderMultipleSelections_OddsLabel');
    if (sgpOddsEl) {
        // Handle boosted odds structure: the last text node or span is the final odds
        const spans = sgpOddsEl.querySelectorAll('span');
        if (spans.length > 0) {
            // Find the last span that directly contains odds text
            for (let i = spans.length - 1; i >= 0; i--) {
                const text = spans[i].innerText?.trim();
                if (text && text.match(/^[+-]\d+$/)) {
                    return text;
                }
            }
        }
        // Fallback to last child text
        const text = sgpOddsEl.innerText?.trim();
        const match = text?.match(/([+-]\d+)\s*$/);
        return match ? match[1] : '';
    }

    // Parse from stake description "@ +200" or "@ -145"
    const stakeDesc = betElement.querySelector('.h-StakeDescription_Text div')?.innerText || '';
    const oddsMatch = stakeDesc.match(/@\s*([+-]\d+)/);
    if (oddsMatch) {
        return oddsMatch[1];
    }

    // For single bets, get from selection odds
    const selectionOdds = betElement.querySelector('.h-BetSelection_Odds');
    if (selectionOdds) {
        const text = selectionOdds.innerText?.trim();
        const match = text?.match(/([+-]\d+)\s*$/);
        return match ? match[1] : text || '';
    }

    return '';
}

// Extract original odds (before boost)
function extractOriginalOdds(betElement) {
    const originalOddsEl = betElement.querySelector('.h-BetOdds_Boost');
    if (originalOddsEl) {
        return originalOddsEl.innerText.trim();
    }
    return '';
}

// Extract stake/wager amount
function extractStake(betElement) {
    // Try standard stake section
    let stakeEl = betElement.querySelector('.h-StakeReturnSection_StakeContainer div');

    // Try IPOffer (bonus bet) section
    if (!stakeEl) {
        stakeEl = betElement.querySelector('.h-StakeReturnSectionIPOffer_StakeValue');
    }

    // Try GOGW section
    if (!stakeEl) {
        stakeEl = betElement.querySelector('.h-StakeReturnGogw_StakeContainer div');
    }

    if (stakeEl) {
        const match = stakeEl.innerText.match(/\$([0-9.]+)/);
        return match ? match[1] : '';
    }
    return '';
}

// Extract return amount
function extractReturn(betElement) {
    // Try standard return section
    let returnEl = betElement.querySelector('.h-StakeReturnSection_ReturnText');

    // Try IPOffer section
    if (!returnEl) {
        returnEl = betElement.querySelector('.h-StakeReturnSectionIPOffer_ReturnContainer div');
    }

    // Try GOGW section - but check if it's bonus bets, not cash
    if (!returnEl) {
        const gogwDescription = betElement.querySelector('.h-StakeReturnGogw_Description');
        // If GOGW return is bonus bets, don't count it as cash return
        if (gogwDescription && gogwDescription.innerText.includes('Bonus Bet')) {
            return '0';
        }
        returnEl = betElement.querySelector('.h-StakeReturnGogw_Return');
    }

    if (returnEl) {
        const match = returnEl.innerText.match(/\$([0-9.,]+)/);
        return match ? match[1] : '';
    }
    return '';
}

// Extract bonus bet return amount (when winnings are paid as bonus bets, not cash)
function extractBonusBetReturn(betElement) {
    // Check GOGW section for bonus bet returns
    const gogwDescription = betElement.querySelector('.h-StakeReturnGogw_Description');
    if (gogwDescription) {
        const text = gogwDescription.innerText || '';
        if (text.includes('Bonus Bet')) {
            const match = text.match(/\$([0-9.,]+)/);
            return match ? match[1] : '';
        }
    }
    return '';
}

// Check if bet used bonus bets
function hasBonusBet(betElement) {
    const bonusSection = betElement.querySelector('.h-StakeReturnSectionIPOffer');
    return bonusSection !== null;
}

// Extract bonus bet amount
function extractBonusBetAmount(betElement) {
    const detailsEl = betElement.querySelector('.h-StakeReturnSectionIPOffer_StakeDetails');
    if (detailsEl) {
        const match = detailsEl.innerText.match(/\$([0-9.,]+)\s*Bonus Bets/);
        return match ? match[1] : '';
    }
    return '';
}

// Extract boost type (Bet Boost, Super Boost, Profit Boost, Parlay Boost)
function extractBoostType(betElement) {
    // Check for Bet Boost / Super Boost
    const betBoostEl = betElement.querySelector('.h-BetBoostLabel');
    if (betBoostEl) {
        if (betBoostEl.classList.contains('h-BetBoostLabel-superboost')) {
            return 'Super Boost';
        }
        return 'Bet Boost';
    }

    // Check for Profit Boost
    const profitBoostEl = betElement.querySelector('.h-WinningsBoostBadge_BoostLabel');
    if (profitBoostEl) {
        return profitBoostEl.innerText.trim();
    }

    // Check for Parlay Boost badge
    const parlayBoostEl = betElement.querySelector('.hob-OfferBadgeSettled_Text');
    if (parlayBoostEl && parlayBoostEl.innerText.includes('Parlay')) {
        const bonusText = betElement.querySelector('.hob-OfferBadgeSettled_BonusText');
        const percentage = bonusText?.innerText?.trim() || '';
        return `Parlay Boost ${percentage}`.trim();
    }

    return '';
}

// Extract boost percentage
function extractBoostPercentage(betElement) {
    // Profit boost label
    const profitBoostEl = betElement.querySelector('.h-WinningsBoostBadge_BoostLabel');
    if (profitBoostEl) {
        const match = profitBoostEl.innerText.match(/(\d+)%/);
        return match ? match[1] : '';
    }

    // Parlay boost bonus text
    const bonusText = betElement.querySelector('.hob-OfferBadgeSettled_BonusText');
    if (bonusText) {
        const match = bonusText.innerText.match(/\+?(\d+)%/);
        return match ? match[1] : '';
    }

    return '';
}

// Extract boost amount in dollars
function extractBoostAmount(betElement) {
    const boostAmountEl = betElement.querySelector('.h-StakeReturnSection_IncludeBoost');
    if (boostAmountEl) {
        const match = boostAmountEl.innerText.match(/\$([0-9.]+)/);
        return match ? match[1] : '';
    }
    return '';
}

// Main parsing function - extracts all bets from the page
async function parse_bet365() {
    console.log('Waiting for all bets to load...');
    await view_all_bets();
    console.log('All bets loaded. Extracting bet data...');

    const bets = [...document.querySelectorAll('.h-BetSummary')].map((betElement) => {
        return {
            datetime: extractDateTime(betElement),
            bet_type: extractBetType(betElement),
            fixture: extractFixture(betElement),
            selections: extractSelections(betElement),
            odds: extractOdds(betElement),
            original_odds: extractOriginalOdds(betElement),
            stake: extractStake(betElement),
            return: extractReturn(betElement),
            bonus_bet_return: extractBonusBetReturn(betElement),
            bonus_bet: hasBonusBet(betElement),
            bonus_bet_amount: extractBonusBetAmount(betElement),
            boost_type: extractBoostType(betElement),
            boost_percentage: extractBoostPercentage(betElement),
            boost_amount: extractBoostAmount(betElement)
        };
    });

    console.log(`Extracted ${bets.length} bets`);
    return bets;
}
