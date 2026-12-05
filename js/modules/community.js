const quotes = [
  { text: 'That Friday edit had the whole squad rewinding the last round.', handle: '@nxla' },
  { text: 'Streams feel like scrims with friends — loud, tight, no dead air.', handle: '@jettframes' },
  { text: 'The gear reviews are short, blunt and actually useful.', handle: '@shiftplay' },
  { text: 'Clutch cam, clean pacing, zero filler. Keep those drops coming.', handle: '@rankrush' },
  { text: 'Discord customs on Saturday are chaos in the best way.', handle: '@lowpingleo' },
  { text: 'You can tell every cut is made by somebody who plays for real.', handle: '@vexline' },
];

function quoteCardTemplate(quote) {
  return `
    <article class="quotes-card">
      <p>“${quote.text}”</p>
      <span>${quote.handle}</span>
    </article>
  `;
}

function renderRow(row, items) {
  row.innerHTML = `${items.map(quoteCardTemplate).join('')}${items.map(quoteCardTemplate).join('')}`;
}

export function initCommunity() {
  const rowA = document.getElementById('quotesRowA');
  const rowB = document.getElementById('quotesRowB');

  if (!rowA || !rowB) return;

  renderRow(rowA, quotes.slice(0, 4));
  renderRow(rowB, quotes.slice(2));
}
