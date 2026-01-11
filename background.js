chrome.action.onClicked.addListener(async (tab) => {
    const iframes = await chrome.webNavigation.getAllFrames({ tabId: tab.id });
    const iframe = iframes.find(frame => frame.url.includes('https://members.on.bet365.ca'));

    if (!iframe) return;
    

    chrome.scripting.executeScript({
        target: { tabId: tab.id, frameIds: [iframe.frameId] },
        files: ['bet365.js'],
    }).then(() => {
        chrome.scripting.executeScript({
            target: { tabId: tab.id, frameIds: [iframe.frameId] },
            function: extract,
        });
    });
});

async function extract() {
    const bets = await parse_bet365();
    console.log(bets);
}
