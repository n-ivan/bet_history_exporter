# Bet History Exporter

A Chrome extension that exports your bet365 bet history to a CSV file with a single click.

## Features

- Automatically loads all bets (clicks "Show More" until all are visible)
- Exports all bet types: Singles, Parlays, Same Game Parlays
- Captures bonus bets, boosts, and profit boost details
- Downloads as `bet365_history_YYYY-MM-DD.csv`

## Installation

1. Open Chrome and go to `chrome://extensions`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `bet_history` folder

## Usage

1. Go to bet365.ca and log in
2. Navigate to your bet history page
3. Click the extension icon in the toolbar
4. Wait for all bets to load (automatic)
5. CSV file downloads automatically

## CSV Columns

| Column | Description | Example |
|--------|-------------|---------|
| `datetime` | ISO8601 timestamp | `2025-12-24T18:00:24` |
| `bet_type` | Type of bet | `Same Game Parlay`, `3 Leg Parlay`, `Single` |
| `fixture` | Game/matchup (SGP only) | `California @ Hawaii` |
| `selections` | All selections (pipe-separated) | `PHI 76ers \| CHA Hornets` |
| `odds` | Final odds | `+700` |
| `original_odds` | Pre-boost odds (if boosted) | `+600` |
| `stake` | Wager amount | `42.00` |
| `return` | Return amount | `70.97` |
| `bonus_bet` | Used bonus bets | `true` / `false` |
| `bonus_bet_amount` | Bonus bet amount | `6.40` |
| `boost_type` | Type of boost applied | `Bet Boost`, `Super Boost`, `30% Profit Boost` |
| `boost_percentage` | Boost percentage | `30` |
| `boost_amount` | Boost dollar amount | `28.80` |

## Files

- `manifest.json` - Chrome extension configuration
- `background.js` - Service worker that handles icon click and script injection
- `bet365.js` - Scraping logic to extract bet data from the page
- `utils.js` - CSV generation and download utilities

## Troubleshooting

**Extension icon does nothing:**
- Make sure you're on the bet365 bet history page
- Check the browser console for errors (F12 > Console)

**No bets found:**
- Ensure you're logged in to bet365
- Navigate to the bet history section before clicking the icon

**Missing data in CSV:**
- Some fields may be empty depending on bet type (e.g., `fixture` is only for Same Game Parlays)
