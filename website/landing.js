'use strict';

const scoreForm = document.querySelector('#score-form');
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function calculate() {
  const values = Object.fromEntries(new FormData(scoreForm));
  const total = Number(values.miles) + Number(values.deadhead);
  const fuel = total / 6.5 * Number(values.diesel);
  const perMile = (Number(values.payment) - fuel) / total;
  const score = Math.max(1, Math.min(100, Math.round(perMile / 3 * 99 + 1)));

  document.querySelector('#score').textContent = String(score);
  document.querySelector('#score-bar').style.width = `${score}%`;
  document.querySelector('#total-miles').textContent = `${total.toLocaleString('en-US')} mi`;
  document.querySelector('#fuel').textContent = dollars.format(fuel);
  document.querySelector('#per-mile').textContent = dollars.format(perMile);
}

scoreForm.addEventListener('submit', event => {
  event.preventDefault();
  calculate();
});
scoreForm.addEventListener('reset', () => setTimeout(calculate, 0));
scoreForm.querySelector('fieldset').disabled = false;
calculate();

const signup = document.querySelector('#signup-form');
signup.addEventListener('submit', event => {
  event.preventDefault();
  signup.reset();
  document.querySelector('#signup-status').textContent = 'Preview complete. Nothing was sent or saved.';
});
signup.querySelector('button[type="submit"]').disabled = false;
