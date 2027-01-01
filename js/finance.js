export function round2(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value) {
  const safe = round2(value);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function parseFiniteNonNegative(raw) {
  const str = String(raw ?? '').trim();
  if (str === '') return { ok: false, value: 0 };
  const num = Number(str);
  if (!Number.isFinite(num) || num < 0) return { ok: false, value: 0 };
  return { ok: true, value: num };
}

export function calculateOwnership(rawInputs) {
  const priceRes = parseFiniteNonNegative(rawInputs.carPrice);
  const downRes = parseFiniteNonNegative(rawInputs.downPayment);
  const termRes = parseFiniteNonNegative(rawInputs.termMonths);
  const rateRes = parseFiniteNonNegative(rawInputs.annualRatePct);
  const insRes = parseFiniteNonNegative(rawInputs.insurance);
  const regRes = parseFiniteNonNegative(rawInputs.registration);
  const maintRes = parseFiniteNonNegative(rawInputs.maintenance);
  const fuelRes = parseFiniteNonNegative(rawInputs.fuel);

  if (!priceRes.ok || priceRes.value <= 0) {
    return { ok: false, error: 'Car price must be greater than $0.' };
  }
  if (!downRes.ok || downRes.value > priceRes.value) {
    return { ok: false, error: 'Down payment must be between $0 and the car price.' };
  }
  if (!termRes.ok || !Number.isInteger(termRes.value) || termRes.value < 1 || termRes.value > 120) {
    return { ok: false, error: 'Term must be a whole number of months between 1 and 120.' };
  }
  if (!rateRes.ok || rateRes.value > 50) {
    return { ok: false, error: 'Annual markup rate must be between 0% and 50%.' };
  }
  if (!insRes.ok || !regRes.ok || !maintRes.ok || !fuelRes.ok) {
    return { ok: false, error: 'Monthly running costs cannot be negative or blank.' };
  }

  const carPrice = round2(priceRes.value);
  const downPayment = round2(downRes.value);
  const termMonths = termRes.value;
  const annualRatePct = rateRes.value;
  const principal = round2(carPrice - downPayment);
  const monthlyRate = annualRatePct / 100 / 12;

  let monthlyLoanPayment = 0;
  let totalLoanPaid = 0;
  let totalInterest = 0;

  if (principal > 0) {
    if (monthlyRate === 0) {
      monthlyLoanPayment = round2(principal / termMonths);
      totalLoanPaid = principal;
      totalInterest = 0;
    } else {
      const exactMonthly = (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -termMonths);
      monthlyLoanPayment = round2(exactMonthly);
      totalLoanPaid = round2(exactMonthly * termMonths);
      totalInterest = round2(Math.max(0, totalLoanPaid - principal));
    }
  }

  const monthlyRunningTotal = round2(insRes.value + regRes.value + maintRes.value + fuelRes.value);
  const totalRunningOverTerm = round2(monthlyRunningTotal * termMonths);
  const totalMonthlyOwnership = round2(monthlyLoanPayment + monthlyRunningTotal);
  const totalPaidOverTerm = round2(totalLoanPaid + totalRunningOverTerm);

  const barSum = principal + totalInterest + totalRunningOverTerm;
  let principalPct = 0;
  let interestPct = 0;
  let runningPct = 0;

  if (barSum > 0) {
    principalPct = Math.round((principal / barSum) * 100);
    interestPct = Math.round((totalInterest / barSum) * 100);
    runningPct = Math.max(0, 100 - principalPct - interestPct);
  }

  return {
    ok: true,
    error: null,
    carPrice,
    downPayment,
    termMonths,
    annualRatePct,
    principal,
    monthlyLoanPayment,
    monthlyRunningTotal,
    totalMonthlyOwnership,
    totalInterest,
    totalPaidOverTerm,
    breakdown: {
      principalPct,
      interestPct,
      runningPct,
    },
  };
}

export function formatEstimateSummary(result) {
  if (!result || !result.ok) return '';
  return [
    `Price: ${formatMoney(result.carPrice)}`,
    `Down: ${formatMoney(result.downPayment)}`,
    `Term: ${result.termMonths} mo @ ${result.annualRatePct}%`,
    `Loan/mo: ${formatMoney(result.monthlyLoanPayment)}`,
    `Total Ownership/mo: ${formatMoney(result.totalMonthlyOwnership)}`,
    `Term Total: ${formatMoney(result.totalPaidOverTerm)}`,
  ].join(' | ');
}
