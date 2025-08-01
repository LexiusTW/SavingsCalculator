document.addEventListener('DOMContentLoaded', function () {
  const amountSlider = document.getElementById('amount');
  const amountDisplay = document.getElementById('amount-display');
  const depositTypes = document.querySelectorAll('.deposit-type');
  const calculatorTitle = document.querySelector('.calculator h2');
  const interestRateDisplay = document.getElementById('interest-rate');
  const totalIncomeDisplay = document.getElementById('total-income');
  const termSelect = document.getElementById('term');
  const replenishmentSelect = document.getElementById('replenishment');
  const replenishmentAmountGroup = document.querySelector('.replenishment-amount-group');
  const replenishmentAmountInput = document.getElementById('replenishment-amount');

  // Процентные ставки для разных вкладов и сроков
  const interestRates = {
    'prize': { '361': '15.5', '1111': '9.0' },
    'prize-plus': { '361': '16.5', '1111': '9.1' },
    'prize-growth': { '361': '17.0', '1111': '9.2' },
    'prize-vip': { '361': '17.2', '1111': '9.3' },
    'prize-vip-plus': { '361': '17.4', '1111': '9.4' }
  };

  function updateAmountDisplay() {
    const value = amountSlider.value;
    amountDisplay.textContent = new Intl.NumberFormat('ru-RU').format(value) + ' ₽';

    const percent = (value - amountSlider.min) / (amountSlider.max - amountSlider.min);
    const sliderWidth = amountSlider.offsetWidth;
    const thumbSize = 18;
    const offset = percent * (sliderWidth - thumbSize) + thumbSize / 2;
    amountDisplay.style.left = `${offset}px`;

    calculateIncome();
  }

  function calculateIncome() {
    const amount = parseFloat(amountSlider.value);
    const interestRate = parseFloat(interestRateDisplay.textContent);
    const days = parseInt(termSelect.value);
    const replenishmentType = replenishmentSelect.value;
    const replenishmentAmount = parseFloat(replenishmentAmountInput.value) || 0;

    let income = 0;
    let currentAmount = amount;
    const dailyRate = interestRate / 100 / 365;
    
    if (replenishmentType === 'none') {
      // Простой расчет без пополнения
      income = amount * dailyRate * days;
    } else {
      // Расчет с пополнением
      let periodDays;
      switch (replenishmentType) {
        case 'half-month': periodDays = 15; break;
        case 'monthly': periodDays = 30; break;
        case 'quarterly': periodDays = 90; break;
      }
      
      const periods = Math.floor(days / periodDays);
      
      for (let i = 0; i < periods; i++) {
        // Начисление процентов за период
        income += currentAmount * dailyRate * periodDays;
        // Пополнение в конце периода
        currentAmount += replenishmentAmount;
      }
      
      // Начисление процентов за оставшиеся дни
      const remainingDays = days % periodDays;
      if (remainingDays > 0) {
        income += currentAmount * dailyRate * remainingDays;
      }
    }

    totalIncomeDisplay.textContent = new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(income) + ' ₽';
  }

  function updateInterestRate() {
    const activeDeposit = document.querySelector('.deposit-type.active');
    const depositType = activeDeposit.getAttribute('data-type');
    const term = termSelect.value;
    interestRateDisplay.textContent = interestRates[depositType][term];
    calculateIncome();
  }

  // Обработчик изменения типа пополнения
  replenishmentSelect.addEventListener('change', function() {
    if (this.value === 'none') {
      replenishmentAmountGroup.style.display = 'none';
    } else {
      replenishmentAmountGroup.style.display = 'block';
    }
    calculateIncome();
  });

  // Обработчик изменения суммы пополнения
  replenishmentAmountInput.addEventListener('input', function() {
    // Проверяем максимальное значение
    if (parseInt(this.value) > 1000000) {
      this.value = 1000000;
    }
    calculateIncome();
  });

  amountSlider.addEventListener('input', updateAmountDisplay);
  
  termSelect.addEventListener('change', updateInterestRate);

  depositTypes.forEach(type => {
    type.addEventListener('click', function () {
      depositTypes.forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      calculatorTitle.textContent = this.querySelector('h3').textContent;

      const typeKey = this.getAttribute('data-type');
      const term = termSelect.value;
      interestRateDisplay.textContent = interestRates[typeKey][term];

      const minAmount = parseInt(this.querySelector('p:last-of-type span').textContent.replace(/\D/g, ''));
      amountSlider.min = minAmount;

      const maxAmount = {
        'prize': 1000000,
        'prize-plus': 3000000,
        'prize-growth': 5000000,
        'prize-vip': 10000000,
        'prize-vip-plus': 15000000
      }[typeKey] || 1000000;

      amountSlider.max = maxAmount;

      document.querySelector('.amount-labels span:first-child').textContent = `от ${new Intl.NumberFormat('ru-RU').format(minAmount)} ₽`;
      document.querySelector('.amount-labels span:last-child').textContent = `до ${new Intl.NumberFormat('ru-RU').format(maxAmount)} ₽`;

      const defaultValue = Math.min(Math.max(minAmount * 2, minAmount + 100000), maxAmount);
      amountSlider.value = defaultValue;

      updateAmountDisplay();
    });
  });

  // Инициализация
  updateAmountDisplay();
  replenishmentAmountGroup.style.display = 'none'; // Скрываем поле суммы пополнения по умолчанию
});