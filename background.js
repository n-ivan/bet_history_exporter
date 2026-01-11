chrome.action.onClicked.addListener(async (tab) => {
    const iframes = await chrome.webNavigation.getAllFrames({ tabId: tab.id });
    const iframe = iframes.find(frame => frame.url.includes('https://members.on.bet365.ca'));

    if (!iframe) {
        console.error('bet365 iframe not found. Make sure you are on the bet365 bet history page.');
        return;
    }

    // Inject utility functions first, then bet365.js
    await chrome.scripting.executeScript({
        target: { tabId: tab.id, frameIds: [iframe.frameId] },
        files: ['utils.js', 'bet365.js'],
    });

    // Execute the extraction and download
    await chrome.scripting.executeScript({
        target: { tabId: tab.id, frameIds: [iframe.frameId] },
        function: extract,
    });
});

async function extract() {
    try {
        console.log('Starting bet history extraction...');
        const bets = await parse_bet365();

        if (bets.length === 0) {
            console.warn('No bets found to export');
            alert('No bets found to export. Make sure you are on the bet history page.');
            return;
        }

        const csvContent = generateCSV(bets);
        const filename = getFilename();
        downloadCSV(csvContent, filename);

        console.log(`Successfully downloaded: ${filename} (${bets.length} bets)`);
    } catch (error) {
        console.error('Extraction failed:', error);
        alert('Failed to extract bets: ' + error.message);
    }
}
