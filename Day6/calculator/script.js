const result = document.querySelector("#result");
const history = document.querySelector("#history");
const keypad = document.querySelector(".keypad");

const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };
let display = "0";
let firstOperand = null;
let operator = null;
let startNewNumber = false;
let hasError = false;

function render() {
  result.textContent = display;
  history.textContent = operator ? `${firstOperand} ${symbols[operator]}` : "\u00a0";
}

function clear() {
  display = "0";
  firstOperand = null;
  operator = null;
  startNewNumber = false;
  hasError = false;
}

function inputNumber(number) {
  if (hasError) clear();
  if (startNewNumber) {
    display = number;
    startNewNumber = false;
  } else if (display === "0") {
    display = number;
  } else if (display.replace("-", "").replace(".", "").length < 15) {
    display += number;
  }
}

function calculate(left, right, operation) {
  switch (operation) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    case "/": return left / right;
  }
}

function showCalculation(value) {
  if (!Number.isFinite(value)) {
    display = "Error";
    firstOperand = null;
    operator = null;
    hasError = true;
    startNewNumber = true;
    return false;
  }
  display = String(Number(value.toPrecision(12)));
  return true;
}

function chooseOperator(nextOperator) {
  if (hasError) return;
  const value = Number(display);
  if (operator && !startNewNumber) {
    if (!showCalculation(calculate(firstOperand, value, operator))) return;
  }
  firstOperand = Number(display);
  operator = nextOperator;
  startNewNumber = true;
}

function equals() {
  if (hasError || operator === null || startNewNumber) return;
  const value = calculate(firstOperand, Number(display), operator);
  if (showCalculation(value)) {
    firstOperand = null;
    operator = null;
    startNewNumber = true;
  }
}

function performAction(action) {
  if (action === "clear") {
    clear();
    return;
  }
  if (hasError) return;
  switch (action) {
    case "decimal":
      if (startNewNumber) {
        display = "0.";
        startNewNumber = false;
      } else if (!display.includes(".") && !display.includes("e")) {
        display += ".";
      }
      break;
    case "sign":
      if (startNewNumber && operator) {
        display = "0";
        startNewNumber = false;
      }
      if (Number(display) !== 0) display = String(-Number(display));
      break;
    case "percent":
      showCalculation(Number(display) / 100);
      if (operator) startNewNumber = false;
      break;
    case "backspace":
      if (!startNewNumber) {
        display = display.length > 1 ? display.slice(0, -1) : "0";
        if (display === "-") display = "0";
      }
      break;
    case "equals":
      equals();
      break;
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.number !== undefined) inputNumber(button.dataset.number);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else performAction(button.dataset.action);
  render();
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^[0-9]$/.test(event.key)) inputNumber(event.key);
  else if (Object.hasOwn(symbols, event.key)) chooseOperator(event.key);
  else if (event.key === ".") performAction("decimal");
  else if (event.key === "Enter" || event.key === "=") performAction("equals");
  else if (event.key === "Backspace") performAction("backspace");
  else if (event.key === "Escape" || event.key === "Delete") performAction("clear");
  else if (event.key === "%") performAction("percent");
  else return;
  event.preventDefault();
  render();
});
