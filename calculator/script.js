class CalculatorState {
  constructor() {
    this.reset();
  }
  reset() {
    this.current = '0';
    this.previous = null;
    this.operator = null;
    this.overwrite = true; // next digit overwrites current
    this.history = '';
  }
}

const state = new CalculatorState();
const displayEl = document.getElementById('display');
const historyEl = document.getElementById('history');

function updateDisplay() {
  displayEl.value = state.current;
  historyEl.textContent = state.history;
}

function inputDigit(digit) {
  if (digit === '.' && state.current.includes('.')) return;
  if (state.overwrite) {
    state.current = digit === '.' ? '0.' : digit;
    state.overwrite = false;
  } else {
    state.current = state.current === '0' && digit !== '.' ? digit : state.current + digit;
  }
  updateDisplay();
}

function setOperator(op) {
  if (state.operator && !state.overwrite) {
    // compute previous pending op first
    evaluate();
  }
  state.previous = parseFloat(state.current);
  state.operator = op;
  state.overwrite = true;
  state.history = `${state.previous} ${op}`;
  updateDisplay();
}

function clearAll() {
  state.reset();
  updateDisplay();
}

function toggleSign() {
  if (state.current === '0') return;
  if (state.current.startsWith('-')) state.current = state.current.slice(1);
  else state.current = '-' + state.current;
  updateDisplay();
}

function percent() {
  const value = parseFloat(state.current);
  if (isNaN(value)) return;
  state.current = String(value / 100);
  updateDisplay();
}

function roundForDisplay(num) {
  // Avoid floating errors; format up to 12 significant digits
  const str = Number(num).toPrecision(12);
  // Remove trailing zeros and possible trailing dot
  return parseFloat(str).toString();
}

function evaluate() {
  const a = state.previous;
  const b = parseFloat(state.current);
  if (a === null || state.operator === null) return;
  let result;
  switch (state.operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/': result = b === 0 ? NaN : a / b; break;
    default: return;
  }
  state.current = Number.isFinite(result) ? roundForDisplay(result) : 'Error';
  state.history = `${a} ${state.operator} ${b} =`;
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  updateDisplay();
}

function handleClick(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { action, op, digit } = btn.dataset;
  if (digit !== undefined) return inputDigit(digit);
  if (action === 'op') return setOperator(op);
  if (action === 'clear') return clearAll();
  if (action === 'sign') return toggleSign();
  if (action === 'percent') return percent();
  if (action === 'equals') return evaluate();
}

function handleKeydown(e) {
  const key = e.key;
  if (/^[0-9]$/.test(key)) inputDigit(key);
  else if (key === '.') inputDigit('.');
  else if (key === '+') setOperator('+');
  else if (key === '-') setOperator('-');
  else if (key === '*' || key.toLowerCase() === 'x') setOperator('*');
  else if (key === '/' ) setOperator('/');
  else if (key === 'Enter' || key === '=') evaluate();
  else if (key === 'Escape' || key.toLowerCase() === 'c') clearAll();
  else if (key === '%') percent();
}

function init() {
  document.querySelector('.keys').addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKeydown);
  updateDisplay();
}

document.addEventListener('DOMContentLoaded', init);
