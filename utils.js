// Generate CSV content from array of bet objects
function generateCSV(bets) {
    const headers = [
        'datetime', 'bet_type', 'fixture', 'selections', 'odds', 'original_odds',
        'stake', 'return', 'bonus_bet_return', 'bonus_bet', 'bonus_bet_amount',
        'boost_type', 'boost_percentage', 'boost_amount'
    ];

    const escapeCSV = (value) => {
        if (value === null || value === undefined) return '';
        const str = String(value);
        // Escape quotes and wrap in quotes if contains comma, quote, newline, or pipe
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('|')) {
            return '"' + str.replace(/"/g, '""') + '"';
        }
        return str;
    };

    const rows = [headers.join(',')];

    for (const bet of bets) {
        const row = headers.map(header => escapeCSV(bet[header]));
        rows.push(row.join(','));
    }

    return rows.join('\n');
}

// Generate filename with today's date
function getFilename() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `bet365_history_${year}-${month}-${day}.csv`;
}

// Trigger browser download of CSV file
function downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}
