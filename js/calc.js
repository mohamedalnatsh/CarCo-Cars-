import { calculateOwnership, formatEstimateSummary, formatMoney } from './finance.js';

const priceInput = document.getElementById('calc-price');
const downInput = document.getElementById('calc-down');
const termInput = document.getElementById('calc-term');
const rateInput = document.getElementById('calc-rate');
const insuranceInput = document.getElementById('calc-insurance');
const registrationInput = document.getElementById('calc-registration');
const maintenanceInput = document.getElementById('calc-maintenance');
const fuelInput = document.getElementById('calc-fuel');
const calcErrorEl = document.getElementById('calc-error');

const outMonthlyLoan = document.getElementById('out-monthly-loan');
const outMonthlyOwnership = document.getElementById('out-monthly-ownership');
const outPrincipal = document.getElementById('out-principal');
const outTotalInterest = document.getElementById('out-total-interest');
const outTotalTerm = document.getElementById('out-total-term');

const breakdownBar = document.getElementById('breakdown-bar');
const barPrincipal = document.getElementById('bar-seg-principal');
const barInterest = document.getElementById('bar-seg-interest');
const barRunning = document.getElementById('bar-seg-running');
const legendPrincipal = document.getElementById('legend-principal');
const legendInterest = document.getElementById('legend-interest');
const legendRunning = document.getElementById('legend-running');

const copyEstimateBtn = document.getElementById('copy-estimate-btn');
const copyStatusEl = document.getElementById('calc-copy-status');
const reqEstimateField = document.getElementById('req-estimate');
const reqNameField = document.getElementById('req-name');

const ALL_INPUTS = [
  priceInput,
  downInput,
  termInput,
  rateInput,
  insuranceInput,
  registrationInput,
  maintenanceInput,
  fuelInput,
];

let lastValidResult = null;

function readInputs() {
  return {
    carPrice: priceInput.value,
    downPayment: downInput.value,
    termMonths: termInput.value,
    annualRatePct: rateInput.value,
    insurance: insuranceInput.value,
    registration: registrationInput.value,
    maintenance: maintenanceInput.value,
    fuel: fuelInput.value,
  };
}

function renderInvalidState(message) {
  lastValidResult = null;
  calcErrorEl.textContent = message;
  calcErrorEl.hidden = false;

  outMonthlyLoan.textContent = '--';
  outMonthlyOwnership.textContent = '--';
  outPrincipal.textContent = '--';
  outTotalInterest.textContent = '--';
  outTotalTerm.textContent = '--';

  barPrincipal.style.width = '0%';
  barInterest.style.width = '0%';
  barRunning.style.width = '0%';
  legendPrincipal.textContent = 'Principal: 0%';
  legendInterest.textContent = 'Interest: 0%';
  legendRunning.textContent = 'Running: 0%';
}

function renderValidState(res) {
  lastValidResult = res;
  calcErrorEl.textContent = '';
  calcErrorEl.hidden = true;

  outMonthlyLoan.textContent = formatMoney(res.monthlyLoanPayment);
  outMonthlyOwnership.textContent = formatMoney(res.totalMonthlyOwnership);
  outPrincipal.textContent = formatMoney(res.principal);
  outTotalInterest.textContent = formatMoney(res.totalInterest);
  outTotalTerm.textContent = formatMoney(res.totalPaidOverTerm);

  const { principalPct, interestPct, runningPct } = res.breakdown;
  barPrincipal.style.width = `${principalPct}%`;
  barInterest.style.width = `${interestPct}%`;
  barRunning.style.width = `${runningPct}%`;

  legendPrincipal.textContent = `Principal: ${principalPct}%`;
  legendInterest.textContent = `Interest: ${interestPct}%`;
  legendRunning.textContent = `Running: ${runningPct}%`;
  breakdownBar.setAttribute(
    'aria-label',
    `Cost breakdown: Principal ${principalPct}%, Interest ${interestPct}%, Running costs ${runningPct}%`
  );
}

function updateCalculator() {
  const res = calculateOwnership(readInputs());
  if (!res.ok) {
    renderInvalidState(res.error);
    return;
  }
  renderValidState(res);
}

function handleCopyEstimate() {
  if (!lastValidResult) {
    copyStatusEl.textContent = 'Fix calculator inputs before copying your estimate.';
    copyStatusEl.hidden = false;
    priceInput.focus();
    return;
  }

  const summary = formatEstimateSummary(lastValidResult);
  if (reqEstimateField) {
    reqEstimateField.value = summary;
  }

  copyStatusEl.textContent = 'Estimate copied to the request form below.';
  copyStatusEl.hidden = false;

  const requestSection = document.getElementById('request-section');
  if (requestSection) {
    requestSection.scrollIntoView({ behavior: 'smooth' });
  }
  if (reqNameField) {
    reqNameField.focus({ preventScroll: true });
  }
}

for (const input of ALL_INPUTS) {
  if (input) {
    input.addEventListener('input', updateCalculator);
  }
}

if (copyEstimateBtn) {
  copyEstimateBtn.addEventListener('click', handleCopyEstimate);
}

updateCalculator();
