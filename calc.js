// A calculator that only goes one way. Minus adds, dividing multiplies, and clearing it is out of the question.
const cap = n => Number.isFinite(n) ? n : Number.MAX_VALUE;
export const KEYS = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
export function makeCalc() {
  let total = 0, before = 0, op = '+', typed = '', note = '';
  const up = n => { total = Math.max(total, cap(n)); };
  const work = () => { if (typed) up(op === '×' ? before * Number(typed) : before + Number(typed)); };
  const settle = next => { before = total; typed = ''; op = next; };
  return {
    get value() { return total; }, get line() { return note || (before ? `${show(before)} ${op}${typed ? ' ' + typed : ''}` : ''); },
    // True when it was the equals key.
    press(k) {
      note = '';
      if (/^\d$/.test(k)) { if (typed.length < 12) typed = String(Number(typed + k)); work(); }
      else if (k === '+' || k === '−') { settle('+'); if (k === '−') note = `${show(before)} +`; }
      else if (k === '×' || k === '÷') settle('×');
      else if (k === '=') { const was = total; if (op === '×' && !typed) up(total * 2); settle('+'); note = total === was ? '= at least' : '='; return true; }
      else if (k === 'C') { up(total + 1); settle('+'); note = 'no'; }
      else if (k === '±') note = 'it was already positive';
      else if (k === '%') { up(total * 100); settle('+'); note = 'one hundred percent'; }
      else if (k === '.') { up(Math.floor(total) + 1); settle('+'); note = 'rounded up'; }
      return false;
    },
  };
}
export const show = n => n < 1e12 ? n.toLocaleString('en-US', { maximumFractionDigits: 0 }) : n >= Number.MAX_VALUE ? 'enough' : n.toExponential(4).replace('e+', 'e');
