// "Money" page: switches between Investments and Cards.
import { html, useState } from '../lib.js';
import { PageHead } from '../ui.js';
import Investments from './investments.js';
import Cards from './cards.js';

export default function Money() {
  const [tab, setTab] = useState('inv');
  return html`<div><${PageHead} title="Money" sub="Investments and cards" />
    <div class="seg"><button class=${tab === 'inv' ? 'on' : ''} onClick=${() => setTab('inv')}>Investments</button><button class=${tab === 'cards' ? 'on' : ''} onClick=${() => setTab('cards')}>Cards</button></div>
    ${tab === 'inv' ? html`<${Investments} />` : html`<${Cards} />`}</div>`;
}
