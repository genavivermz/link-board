document.addEventListener('DOMContentLoaded', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  document.getElementById('title').value = tab.title;

  // 1. Load existing boards into the dropdown
  const data = await chrome.storage.local.get({ pins: [] });
  const existingBoards = [...new Set(data.pins.map(p => p.board))];
  const boardList = document.getElementById('boardList');
  boardList.innerHTML = existingBoards.map(b => `<option value="${b}">`).join('');

  // 2. Grab highlighted text & grep deadlines from the active webpage
  if (tab.url && tab.url.startsWith('http')) {
    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // Get user's highlighted text
          const selection = window.getSelection().toString().trim();

          // Grep page text for deadline keywords near dates
          const bodyText = document.body.innerText;
          const lines = bodyText.split(/\n+/);
          const dateRegex = /(due|deadline|submit|closes|by|until|exam|assignment)[^.\n]{0,40}(\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}|\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i;
          
          const foundDeadlines = [];
          for (let line of lines) {
            const clean = line.trim();
            if (clean.length > 5 && clean.length < 120 && dateRegex.test(clean)) {
              if (!foundDeadlines.includes(clean)) foundDeadlines.push(clean);
            }
            if (foundDeadlines.length >= 2) break; // Keep top 2 matches
          }

          return { selection, deadlines: foundDeadlines.join(' | ') };
        }
      });

      if (results && results[0] && results[0].result) {
        const { selection, deadlines } = results[0].result;
        if (selection) document.getElementById('highlights').value = selection;
        if (deadlines) document.getElementById('deadlines').value = deadlines;
      }
    } catch (err) {
      // Skips restricted pages gracefully
    }
  }

  // 3. Save Pin
  document.getElementById('saveBtn').addEventListener('click', async () => {
    const rawHighlights = document.getElementById('highlights').value.trim();
    const highlightArray = rawHighlights ? rawHighlights.split('\n').map(h => h.trim()).filter(Boolean) : [];

    const newPin = {
      id: Date.now(),
      url: tab.url,
      favicon: tab.favIconUrl || '',
      title: document.getElementById('title').value || tab.title,
      board: document.getElementById('board').value.trim() || 'Uncategorized',
      deadlines: document.getElementById('deadlines').value.trim(),
      highlights: highlightArray,
      notes: document.getElementById('notes').value.trim()
    };

    const updatedPins = [newPin, ...data.pins];
    await chrome.storage.local.set({ pins: updatedPins });
    window.close();
  });

  document.getElementById('openBoardBtn').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('board.html') });
  });
});
