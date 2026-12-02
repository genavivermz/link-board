document.addEventListener('DOMContentLoaded', async () => {
  // Auto-fill the title with the current tab's title
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  document.getElementById('title').value = tab.title;

  document.getElementById('saveBtn').addEventListener('click', async () => {
    const newPin = {
      id: Date.now(),
      url: tab.url,
      favicon: tab.favIconUrl || '',
      title: document.getElementById('title').value || tab.title,
      board: document.getElementById('board').value.trim() || 'Uncategorized',
      notes: document.getElementById('notes').value.trim()
    };

    const data = await chrome.storage.local.get({ pins: [] });
    const updatedPins = [newPin, ...data.pins];
    
    await chrome.storage.local.set({ pins: updatedPins });
    window.close(); // Close popup after saving
  });
});
