'use strict';

const scoreForm = document.querySelector('#score-form');
const scoreInputs = [...scoreForm.querySelectorAll('input')];
const scoreDetails = document.querySelector('#score-details');
const scoreExplanation = document.querySelector('#score-explanation');
const scoreError = document.querySelector('#score-input-error');
const scoreAnnouncement = document.querySelector('#score-announcement');
const summaryScore = document.querySelector('#summary-score');
const summaryPerMile = document.querySelector('#summary-per-mile');
const otherCosts = document.querySelector('#other-costs');
const costEstimate = document.querySelector('#cost-estimate');
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function updateCostEstimate(afterFuel, miles) {
  const validCosts = otherCosts.validity.valid;
  otherCosts.setAttribute('aria-invalid', String(!validCosts));
  let message = 'Enter costs to estimate what’s left after expenses.';
  if (!validCosts) {
    message = otherCosts.validationMessage;
  } else if (otherCosts.value !== '' && miles === undefined) {
    message = 'Enter valid load details to estimate what’s left.';
  } else if (otherCosts.value !== '') {
    const remainder = afterFuel - otherCosts.valueAsNumber;
    message = `Estimated remainder after fuel and entered costs: ${dollars.format(remainder)} for the load (${dollars.format(remainder / miles)}/mi).`;
  }
  if (costEstimate.textContent !== message) costEstimate.textContent = message;
}

function updateScore(announce = false) {
  const invalidInput = scoreInputs.find(input => !input.validity.valid);
  for (const input of scoreInputs) {
    input.setAttribute('aria-invalid', String(!input.validity.valid));
    if (input === invalidInput) {
      input.setAttribute('aria-describedby', scoreError.id);
    } else {
      input.removeAttribute('aria-describedby');
    }
  }
  scoreDetails.hidden = Boolean(invalidInput);
  scoreError.hidden = !invalidInput;

  if (invalidInput) {
    scoreError.textContent = `${invalidInput.labels[0].textContent.trim()}. ${invalidInput.validationMessage}`;
    scoreExplanation.textContent = 'Enter valid values to see a sample score.';
    summaryScore.textContent = '—';
    summaryPerMile.textContent = 'Check the inputs below';
    updateCostEstimate();
    if (announce) scoreAnnouncement.textContent = scoreError.textContent;
    return;
  }

  scoreError.textContent = '';
  const values = Object.fromEntries(new FormData(scoreForm));
  const total = Number(values.miles) + Number(values.deadhead);
  const fuel = total / 6.5 * Number(values.diesel);
  const afterFuel = Number(values.payment) - fuel;
  const perMile = afterFuel / total;
  const score = Math.max(1, Math.min(100, Math.round(perMile / 3 * 99 + 1)));

  document.querySelector('#score').textContent = String(score);
  document.querySelector('#score-bar').style.width = `${score}%`;
  document.querySelector('#total-miles').textContent = `${total.toLocaleString('en-US')} mi`;
  document.querySelector('#fuel').textContent = dollars.format(fuel);
  document.querySelector('#per-mile').textContent = dollars.format(perMile);
  summaryScore.textContent = `${score} / 100`;
  summaryPerMile.textContent = `${dollars.format(perMile)}/mi after fuel`;
  const amount = dollars.format(Math.abs(perMile));
  scoreExplanation.textContent = perMile < 0
    ? `Estimated fuel costs ${amount} more per total mile than this offer pays.`
    : `This offer leaves ${amount} per total mile after estimated fuel and before other costs.`;
  updateCostEstimate(afterFuel, total);
  if (announce) scoreAnnouncement.textContent = `Sample score ${score} out of 100. ${scoreExplanation.textContent}`;
}

scoreForm.addEventListener('input', () => updateScore());
scoreForm.addEventListener('change', () => updateScore(true));
scoreForm.addEventListener('submit', event => {
  event.preventDefault();
  updateScore(true);
});
scoreForm.addEventListener('reset', () => {
  otherCosts.value = '';
  setTimeout(() => updateScore(true), 0);
});
otherCosts.addEventListener('input', () => updateScore());
document.querySelector('#remove-empty-miles').addEventListener('click', () => {
  scoreForm.elements.deadhead.value = '0';
  updateScore(true);
});
scoreForm.querySelector('fieldset').disabled = false;
otherCosts.disabled = false;
updateScore();

const signup = document.querySelector('#signup-form');
const signupConfirmation = document.querySelector('#signup-confirmation');
const signupOnboarding = document.querySelector('#signup-onboarding');

function showSignupStep(current, next) {
  current.hidden = true;
  next.hidden = false;
  document.getElementById(next.getAttribute('aria-labelledby')).focus();
}

document.querySelector('#signup-sample').addEventListener('click', () => {
  document.querySelector('#signup-email').value = 'dispatcher@example.com';
  document.querySelector('#signup-role').value = 'Independent dispatcher';
  document.querySelector('#signup-email').focus();
});

signup.addEventListener('submit', event => {
  event.preventDefault();
  signup.reset();
  showSignupStep(signup, signupConfirmation);
});
document.querySelector('#signup-continue').addEventListener('click', () => {
  showSignupStep(signupConfirmation, signupOnboarding);
});
document.querySelector('#signup-restart').addEventListener('click', () => {
  showSignupStep(signupOnboarding, signup);
});
window.addEventListener('pagehide', () => signup.reset());
signup.querySelector('fieldset').disabled = false;
