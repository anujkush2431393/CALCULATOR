import React, { useState, useEffect } from 'react';
import { Menu, X, Delete } from 'lucide-react';

type Operator = '+' | '−' | '×' | '÷' | '^' | null;

interface HistoryItem {
  id: string;
  expression: string;
  result: string;
}

export default function App() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [current, setCurrent] = useState('0');
  const [previous, setPrevious] = useState<string | null>(null);
  const [operator, setOperator] = useState<Operator>(null);
  const [historyEq, setHistoryEq] = useState('');
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);
  const [isScientific, setIsScientific] = useState(false);
  const [isRadians, setIsRadians] = useState(true);

  const [historyData, setHistoryData] = useState<HistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem('calc_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('calc_history', JSON.stringify(historyData));
  }, [historyData]);

  const addToHistory = (expression: string, result: string) => {
    setHistoryData(prev => [
      { id: Date.now().toString() + Math.random().toString(), expression, result },
      ...prev
    ]);
  };

  const formatNumber = (numStr: string) => {
    if (!numStr) return '';
    if (numStr === '-') return '-0';
    if (numStr === 'Error') return 'Error';
    
    const parts = numStr.split('.');
    const integerPart = parts[0];
    const decimalPart = parts.length > 1 ? '.' + parts[1] : '';
    
    let num = parseFloat(integerPart.replace(/,/g, ''));
    if (isNaN(num)) return numStr;
    
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 10 }).format(num) + decimalPart;
  };

  const handleDigit = (digit: string) => {
    triggerHaptic();
    if (waitingForNewValue) {
      setCurrent(digit);
      setWaitingForNewValue(false);
    } else {
      setCurrent(current === '0' ? digit : current + digit);
    }
  };

  const handleDecimal = () => {
    triggerHaptic();
    if (waitingForNewValue) {
      setCurrent('0.');
      setWaitingForNewValue(false);
    } else if (!current.includes('.')) {
      setCurrent(current + '.');
    }
  };

  const handleClear = () => {
    triggerHaptic();
    setCurrent('0');
    setPrevious(null);
    setOperator(null);
    setHistoryEq('');
    setWaitingForNewValue(false);
  };

  const handleBackspace = () => {
    triggerHaptic();
    if (waitingForNewValue || current === 'Error') return;
    if (current.length > 1) {
      const newCurrent = current.slice(0, -1);
      setCurrent(newCurrent === '-' || newCurrent === '' ? '0' : newCurrent);
    } else {
      setCurrent('0');
    }
  };

  const handleToggleSign = () => {
    triggerHaptic();
    if (current !== '0' && current !== 'Error') {
      setCurrent(current.startsWith('-') ? current.slice(1) : '-' + current);
    }
  };

  const handlePercent = () => {
    triggerHaptic();
    const val = parseFloat(current);
    if (!isNaN(val)) {
      setCurrent((val / 100).toString());
      setWaitingForNewValue(true);
    }
  };

  const handleConstant = (val: number, symbol: string) => {
    triggerHaptic();
    setCurrent(val.toString());
    setWaitingForNewValue(true);
    setHistoryEq(symbol);
  };

  const factorial = (n: number): number => {
    if (n < 0 || !Number.isInteger(n)) return NaN;
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  };

  const handleUnaryOp = (op: string) => {
    triggerHaptic();
    if (current === 'Error') return;
    const val = parseFloat(current);
    if (isNaN(val)) return;

    let result = val;
    switch (op) {
      case 'sin': result = isRadians ? Math.sin(val) : Math.sin(val * Math.PI / 180); break;
      case 'cos': result = isRadians ? Math.cos(val) : Math.cos(val * Math.PI / 180); break;
      case 'tan': result = isRadians ? Math.tan(val) : Math.tan(val * Math.PI / 180); break;
      case 'log': result = Math.log10(val); break;
      case 'ln': result = Math.log(val); break;
      case '√': result = Math.sqrt(val); break;
      case 'x²': result = val * val; break;
      case 'x!': result = factorial(val); break;
    }

    if (isNaN(result) || !isFinite(result)) {
      setCurrent('Error');
    } else {
      const resultStr = parseFloat(result.toPrecision(12)).toString();
      setCurrent(resultStr);
      const expression = `${op}(${val}) =`;
      setHistoryEq(expression);
      addToHistory(expression, formatNumber(resultStr));
    }
    setWaitingForNewValue(true);
  };

  const performOp = (prevNum: number, currNum: number, op: Operator) => {
    switch (op) {
      case '+': return prevNum + currNum;
      case '−': return prevNum - currNum;
      case '×': return prevNum * currNum;
      case '÷': return currNum === 0 ? NaN : prevNum / currNum;
      case '^': return Math.pow(prevNum, currNum);
      default: return currNum;
    }
  };

  const handleOperator = (op: Operator) => {
    triggerHaptic();
    if (current === 'Error') return;

    if (!operator) {
      setPrevious(current);
      setHistoryEq(`${formatNumber(current)} ${op}`);
      setWaitingForNewValue(true);
      setOperator(op);
    } else if (operator && !waitingForNewValue) {
      const prevNum = parseFloat(previous || '0');
      const currNum = parseFloat(current);
      const result = performOp(prevNum, currNum, operator);
      
      if (isNaN(result) || !isFinite(result)) {
        setCurrent('Error');
      } else {
        const resultStr = parseFloat(result.toPrecision(12)).toString();
        setCurrent(resultStr);
        setPrevious(resultStr);
        setHistoryEq(`${formatNumber(resultStr)} ${op}`);
      }
      setWaitingForNewValue(true);
      setOperator(op);
    } else {
      setOperator(op);
      setHistoryEq(`${formatNumber(previous || '0')} ${op}`);
    }
  };

  const handleEqual = () => {
    triggerHaptic();
    if (!operator || !previous || current === 'Error') return;
    
    const prevNum = parseFloat(previous);
    const currNum = parseFloat(current);
    const result = performOp(prevNum, currNum, operator);
    
    if (isNaN(result) || !isFinite(result)) {
      setCurrent('Error');
      setHistoryEq('');
    } else {
      const resultStr = parseFloat(result.toPrecision(12)).toString();
      const expression = `${formatNumber(previous)} ${operator} ${formatNumber(current)} =`;
      setHistoryEq(expression);
      setCurrent(resultStr);
      addToHistory(expression, formatNumber(resultStr));
    }
    
    setOperator(null);
    setPrevious(null);
    setWaitingForNewValue(true);
  };

  const triggerHaptic = () => {
    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(10);
    }
  };

  const displayString = current === 'Error' ? 'Error' : formatNumber(current);
  const displayClass = displayString.length > 7 ? 'text-[48px] md:text-[64px] leading-[1] tracking-[-0.01em]' : 'text-[80px] md:text-[100px] leading-[1] tracking-[-0.02em] font-light';

  const btnClass = "rounded-full flex items-center justify-center border border-white/5 active:scale-95 transition-all text-lg md:text-2xl";
  const numBtnClass = `${btnClass} bg-surface-container-high text-on-surface hover:bg-surface-variant font-inter font-normal`;
  const opBtnClass = `${btnClass} bg-secondary-container text-on-secondary-container hover:brightness-110 font-inter font-medium`;
  const fnBtnClass = `${btnClass} bg-surface-variant text-on-surface-variant hover:bg-surface-bright font-inter`;
  const sciBtnClass = `${btnClass} bg-surface-container text-on-surface-variant hover:bg-surface-variant text-base md:text-lg`;

  return (
    <div className="min-h-screen flex flex-col overflow-hidden bg-surface relative">
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" 
        style={{ backgroundImage: 'radial-gradient(#fff 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}
      />

      <header className="flex justify-between items-center w-full px-[var(--spacing-edge)] h-[72px] fixed top-0 z-50">
        <button 
          onClick={() => setIsDrawerOpen(true)}
          className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-surface-variant transition-transform duration-100 active:scale-95 text-on-surface-variant relative z-10"
        >
          <Menu size={24} />
        </button>
        
        {/* Mode Switcher moved to header for compact layout if needed, but keeping original layout */}
        <div className="hidden">
           <div className="font-geist text-[var(--text-label-caps)] font-semibold text-on-surface-variant uppercase tracking-[0.1em] relative z-10">
            Precision
           </div>
        </div>

        <div className="bg-surface-container p-1 rounded-full flex items-center relative z-10">
          <button 
            onClick={() => setIsScientific(false)}
            className={`px-4 py-1.5 rounded-full font-geist text-[var(--text-label-caps)] font-semibold tracking-[0.1em] transition-all ${!isScientific ? 'bg-surface-variant text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            BASIC
          </button>
          <button 
             onClick={() => setIsScientific(true)}
            className={`px-4 py-1.5 rounded-full font-geist text-[var(--text-label-caps)] font-semibold tracking-[0.1em] transition-all ${isScientific ? 'bg-surface-variant text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            SCIENTIFIC
          </button>
        </div>

        <div className="w-12 h-12 relative z-10 pointer-events-none"></div>
      </header>

      <div 
        className={`fixed inset-0 bg-black/60 z-[60] transition-opacity duration-300 ${isDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
        onClick={() => setIsDrawerOpen(false)}
      />

      <aside className={`fixed inset-y-0 left-0 w-80 rounded-r-xl bg-surface-container-low z-[70] transform transition-transform duration-300 ease-in-out flex flex-col gap-[var(--spacing-keypad)] p-[var(--spacing-edge)] ${isDrawerOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between mb-2 pb-4 border-b border-white/5 shrink-0">
          <span className="font-geist text-[var(--text-label-caps)] font-semibold text-on-surface-variant tracking-[0.1em]">HISTORY</span>
          <button className="text-on-surface-variant hover:text-on-surface transition-colors" onClick={() => setIsDrawerOpen(false)}>
            <X size={24} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2 pb-4" style={{ scrollbarWidth: 'none' }}>
          {historyData.length === 0 ? (
            <div className="text-on-surface-variant opacity-50 text-center mt-10 font-inter">No history yet</div>
          ) : (
            historyData.map(item => (
              <div 
                key={item.id} 
                className="p-4 hover:bg-surface-variant active:bg-surface-bright rounded-lg cursor-pointer transition-colors"
                onClick={() => {
                  setCurrent(item.result.replace(/,/g, ''));
                  setIsDrawerOpen(false);
                }}
              >
                <div className="text-on-surface-variant text-sm mb-1">{item.expression}</div>
                <div className="text-on-surface text-xl">{item.result}</div>
              </div>
            ))
          )}
        </div>

        {historyData.length > 0 && (
          <div className="pt-4 border-t border-white/5 shrink-0 mt-auto">
            <button 
              onClick={() => setHistoryData([])}
              className="w-full py-3 rounded-full font-geist text-[var(--text-label-caps)] font-semibold text-on-surface-variant bg-surface-variant hover:bg-surface-bright active:scale-[0.98] transition-all tracking-[0.1em]"
            >
              CLEAR HISTORY
            </button>
          </div>
        )}
      </aside>

      <main className="flex-1 flex flex-col pt-[72px] relative z-10 h-[100dvh]">
        <section className="flex-1 flex flex-col justify-end items-end px-[var(--spacing-edge)] pb-[var(--spacing-display-pb)] min-h-[120px]">
          <div className="text-on-surface-variant text-[var(--text-history-item)] leading-[24px] mb-2 h-6 overflow-hidden transition-all duration-300 truncate max-w-full">
            {historyEq}
          </div>
          <div className={`${displayClass} text-on-surface truncate w-full text-right transition-all duration-200 origin-right break-all`}>
            {displayString}
          </div>
        </section>

        <section className="bg-surface-container-lowest p-[var(--spacing-edge)] pb-10 rounded-t-[32px] border-t border-white/5 shadow-2xl shrink-0">
          <div className={`grid ${isScientific ? 'grid-cols-5 gap-2 md:gap-[var(--spacing-keypad)]' : 'grid-cols-4 gap-[var(--spacing-keypad)]'} max-w-xl mx-auto auto-rows-[60px] md:auto-rows-[72px]`}>
            
            {isScientific && (
              <>
                <button onClick={() => handleUnaryOp('sin')} className={sciBtnClass}>sin</button>
                <button onClick={() => handleUnaryOp('cos')} className={sciBtnClass}>cos</button>
                <button onClick={() => handleUnaryOp('tan')} className={sciBtnClass}>tan</button>
                <button onClick={() => handleUnaryOp('log')} className={sciBtnClass}>log</button>
                <button onClick={() => handleUnaryOp('ln')} className={sciBtnClass}>ln</button>

                <button onClick={() => handleConstant(Math.PI, 'π')} className={sciBtnClass}>π</button>
                <button onClick={() => handleConstant(Math.E, 'e')} className={sciBtnClass}>e</button>
                <button onClick={() => handleOperator('^')} className={`${sciBtnClass} ${operator === '^' && waitingForNewValue ? 'ring-2 ring-primary-container' : ''}`}>^</button>
                <button onClick={() => {}} className={sciBtnClass}>(</button>
                <button onClick={() => {}} className={sciBtnClass}>)</button>
              </>
            )}

            {/* Standard Keypad Rows (adapted for 4 vs 5 cols) */}
            
            {/* Row: AC / Clear, ..., %, Div */}
            <button onClick={handleClear} className={`${fnBtnClass} text-xl md:text-2xl`}>
              {current === '0' && previous === null ? 'AC' : 'C'}
            </button>
            <button onClick={isScientific ? handleBackspace : handleToggleSign} className={fnBtnClass}>
              {isScientific ? <Delete size={24} /> : '+/-'}
            </button>
            <button onClick={handlePercent} className={fnBtnClass}>%</button>
            <button onClick={() => handleOperator('÷')} className={`${opBtnClass} text-3xl ${operator === '÷' && waitingForNewValue ? 'bg-surface text-secondary-container border border-secondary-container' : ''}`}>÷</button>
            {isScientific && <button onClick={() => handleUnaryOp('√')} className={sciBtnClass}>√</button>}

            {/* Row: 7, 8, 9, Mult */}
            <button onClick={() => handleDigit('7')} className={`${numBtnClass} text-2xl md:text-3xl`}>7</button>
            <button onClick={() => handleDigit('8')} className={`${numBtnClass} text-2xl md:text-3xl`}>8</button>
            <button onClick={() => handleDigit('9')} className={`${numBtnClass} text-2xl md:text-3xl`}>9</button>
            <button onClick={() => handleOperator('×')} className={`${opBtnClass} text-3xl ${operator === '×' && waitingForNewValue ? 'bg-surface text-secondary-container border border-secondary-container' : ''}`}>×</button>
            {isScientific && <button onClick={() => handleUnaryOp('x²')} className={sciBtnClass}>x²</button>}

            {/* Row: 4, 5, 6, Sub */}
            <button onClick={() => handleDigit('4')} className={`${numBtnClass} text-2xl md:text-3xl`}>4</button>
            <button onClick={() => handleDigit('5')} className={`${numBtnClass} text-2xl md:text-3xl`}>5</button>
            <button onClick={() => handleDigit('6')} className={`${numBtnClass} text-2xl md:text-3xl`}>6</button>
            <button onClick={() => handleOperator('−')} className={`${opBtnClass} text-3xl ${operator === '−' && waitingForNewValue ? 'bg-surface text-secondary-container border border-secondary-container' : ''}`}>−</button>
            {isScientific && <button onClick={() => handleUnaryOp('x!')} className={sciBtnClass}>x!</button>}

            {/* Row: 1, 2, 3, Add */}
            <button onClick={() => handleDigit('1')} className={`${numBtnClass} text-2xl md:text-3xl`}>1</button>
            <button onClick={() => handleDigit('2')} className={`${numBtnClass} text-2xl md:text-3xl`}>2</button>
            <button onClick={() => handleDigit('3')} className={`${numBtnClass} text-2xl md:text-3xl`}>3</button>
            <button onClick={() => handleOperator('+')} className={`${opBtnClass} text-3xl ${operator === '+' && waitingForNewValue ? 'bg-surface text-secondary-container border border-secondary-container' : ''}`}>+</button>
            {isScientific && (
              <button onClick={() => setIsRadians(!isRadians)} className={sciBtnClass}>
                {isRadians ? 'Rad' : 'Deg'}
              </button>
            )}

            {/* Row: 0, Dot, Equal */}
            <button onClick={() => handleDigit('0')} className={`${numBtnClass} text-2xl md:text-3xl col-span-2 px-8 justify-start`}>0</button>
            <button onClick={handleDecimal} className={`${numBtnClass} text-3xl`}>.</button>
            <button onClick={handleEqual} className={`${btnClass} bg-primary-container text-on-primary-container font-medium text-3xl ${isScientific ? 'col-span-2' : ''}`}>=</button>

          </div>
          
          <div className="w-full flex justify-center pt-6 pb-2">
            <div className="w-32 h-1 bg-surface-variant rounded-full opacity-40"></div>
          </div>
        </section>
      </main>
    </div>
  );
}

