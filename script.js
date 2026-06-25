const display = document.getElementById('display');
const historyPanel = document.getElementById('historyPanel');
const historyList = document.getElementById('historyList');
const themeBtn = document.getElementById('themeBtn');
let currentInput = '0';
let resetDisplay = false;
let history = [];

function updateDisplay() {
    display.innerText = currentInput;
}

function appendNumber(number) {
    if (currentInput === '0' || resetDisplay) {
        currentInput = number;
        resetDisplay = false;
    } else {
        if (number === '.' && currentInput.includes('.')) return;
        currentInput += number;
    }
    updateDisplay();
}

function appendOperator(operator) {
    if (resetDisplay) resetDisplay = false;
    const lastChar = currentInput.slice(-1);
    
    if (['+', '-', '*', '/'].includes(lastChar)) {
        currentInput = currentInput.slice(0, -1) + operator;
    } else {
        currentInput += operator;
    }
    updateDisplay();
}

// Lógica de Porcentagem
function appendPercentage() {
    if (resetDisplay) resetDisplay = false;
    const lastChar = currentInput.slice(-1);
    
    // Não deixa colocar % logo após outro operador
    if (['+', '-', '*', '/', '.'].includes(lastChar)) return;
    
    // Converte a última parte numérica em um valor centesimal
    currentInput += '/100';
    calculate();
}

// Lógica de Raiz Quadrada
function calculateSquareRoot() {
    try {
        // Avalia o valor atual na tela primeiro
        let currentVal = eval(currentInput);
        if (currentVal < 0) {
            currentInput = 'Erro';
        } else {
            let result = Math.sqrt(currentVal);
            let formattedResult = Number(result.toFixed(4)).toString();
            addToHistory(`√(${currentInput})`, formattedResult);
            currentInput = formattedResult;
        }
    } catch (error) {
        currentInput = 'Erro';
    }
    resetDisplay = true;
    updateDisplay();
}

function clearDisplay() {
    currentInput = '0';
    updateDisplay();
}

function deleteLast() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

function calculate() {
    try {
        let expression = currentInput;
        let result = eval(expression);
        
        if (!isFinite(result)) {
            currentInput = 'Erro';
        } else {
            let formattedResult = Number(result.toFixed(4)).toString();
            addToHistory(expression, formattedResult);
            currentInput = formattedResult;
        }
    } catch (error) {
        currentInput = 'Erro';
    }
    resetDisplay = true;
    updateDisplay();
}

// Funções do Histórico
function toggleHistory() {
    historyPanel.classList.toggle('active');
}

function addToHistory(expression, result) {
    if (expression === result) return;
    // Formatação visual amigável para o histórico
    let formattedExpression = expression
        .replace(/\*/g, '×')
        .replace(/\//g, '÷')
        .replace(/\/100/g, '%');
    
    history.unshift({ expr: formattedExpression, res: result });
    renderHistory();
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<div class="empty-history">Nenhum cálculo recente</div>';
        return;
    }
    historyList.innerHTML = history.map((item, index) => `
        <div class="history-item" onclick="useHistoryItem(${index})">
            ${item.expr} =
            <span>${item.res}</span>
        </div>
    `).join('');
}

function clearHistory() {
    history = [];
    renderHistory();
}

function useHistoryItem(index) {
    currentInput = history[index].res;
    resetDisplay = false;
    updateDisplay();
    toggleHistory();
}

// Alternar entre tema claro e escuro
function toggleTheme() {
    const htmlElement = document.documentElement;
    const currentTheme = htmlElement.getAttribute('data-theme');
    
    if (currentTheme === 'dark') {
        htmlElement.setAttribute('data-theme', 'light');
        themeBtn.innerText = '🌙 Escuro';
    } else {
        htmlElement.setAttribute('data-theme', 'dark');
        themeBtn.innerText = '☀️ Claro';
    }
}

// Mapeamento do teclado
document.addEventListener('keydown', (event) => {
    const key = event.key;

    if (/[0-9.]/.test(key)) {
        appendNumber(key);
    } else if (['+', '-', '*', '/'].includes(key)) {
        appendOperator(key);
    } else if (key === '%') {
        appendPercentage();
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Backspace') {
        deleteLast();
    } else if (key === 'Escape') {
        clearDisplay();
    } else if (key.toLowerCase() === 'h') {
        toggleHistory();
    }
});
