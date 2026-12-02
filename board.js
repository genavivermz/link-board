let allPins = [];
let activeBoard = 'All';

async function loadBoard() {
  const data = await chrome.storage.local.get({ pins: [] });
  allPins = data.pins;
  renderFilters();
  renderGrid();
}

function renderFilters() {
  const filterBar = document.getElementById('filterBar');
  const boards = ['All', ...new Set(allPins.map(p => p.board))];
  
  filterBar.innerHTML = boards.map(board => `
    <button class="filter-btn ${board === activeBoard ? 'active' : ''}" data-board="${board}">
      ${board}
    </button>
  `).join('');

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      activeBoard = e.target.dataset.board;
      renderFilters();
      renderGrid();
    });
  });
}

function renderGrid() {
  const grid = document.getElementById('grid');
  const filtered = activeBoard === 'All' ? allPins : allPins.filter(p => p.board === activeBoard);

  grid.innerHTML = filtered.map(pin => `
    <div class="card">
      <div class="card-header">
        ${pin.favicon ? `<img src="${pin.favicon}">` : ''}
        <span class="board-tag">${pin.board}</span>
      </div>
      <a href="${pin.url}" target="_blank">${pin.title}</a>
      ${pin.notes ? `<p class="notes">${pin.notes}</p>` : ''}
      <button class="delete-btn" data-id="${pin.id}">Remove</button>
    </div>
  `).join('');

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = Number(e.target.dataset.id);
      allPins = allPins.filter(p => p.id !== id);
      await chrome.storage.local.set({ pins: allPins });
      loadBoard();
    });
  });
}

loadBoard();
