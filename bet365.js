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
        }, 500);
    });
}

async function parse_bet365() {
    console.log('Waiting for all bets to load...');

    await view_all_bets();

    console.log('Extracting bet data...');

    return [...document.querySelectorAll('.h-BetSummary')].map((betElement) => {
        return {
            date: betElement.querySelector('.h-BetSummary_DateAndTime').innerText,
        }
    });
}

