// Kalkulator Interaktif - app.js
(() => {
  const expressionEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');
  const historyEl = document.getElementById('history');
  const memoryIndicator = document.getElementById('memory-indicator');

  let expr = '';
  let lastResult = null;
  let history = [];
  let memory = 0;

  function updateMemoryIndicator(){
    memoryIndicator.style.opacity = memory !== 0 ? '1' : '0';
  }

  function updateDisplay(){
    expressionEl.textContent = expr === '' ? '0' : expr;
    resultEl.textContent = lastResult === null ? '0' : String(lastResult);
    renderHistory();
    updateMemoryIndicator();
  }

  function pushHistory(expression, value){
    history.unshift({expression, value});
    if(history.length>5) history.pop();
  }

  function renderHistory(){
    historyEl.innerHTML = '';
    history.forEach(h =>{
      const li = document.createElement('li');
      li.innerHTML = `<strong>${h.value}</strong><small>${h.expression}</small>`;
      historyEl.appendChild(li);
    })
  }

  // Tokenize with support unary minus
  function tokenize(s){
    const tokens = [];
    let i=0;
    while(i<s.length){
      const ch = s[i];
      if(ch===' '){ i++; continue }
      if((ch>='0' && ch<='9') || ch==='.'){
        let num = ch; i++;
        while(i<s.length && ((s[i]>='0' && s[i]<='9') || s[i]==='.')){ num+=s[i]; i++ }
        tokens.push({type:'number', value:parseFloat(num)});
        continue;
      }
      if(ch==='+'||ch==='-'||ch==='*'||ch==='/'||ch==='('||ch===')'){
        // handle unary minus
        if(ch==='-' ){
          const prev = tokens[tokens.length-1];
          if(!prev || (prev.type==='op' && prev.value!==' )')){
            // unary minus, parse number after if possible
            // try to read number
            let j=i+1; let num='-';
            while(j<s.length && s[j]===' ') j++;
            while(j<s.length && ((s[j]>='0' && s[j]<='9') || s[j]==='.')){ num+=s[j]; j++ }
            if(num!=='-'){
              tokens.push({type:'number', value:parseFloat(num)});
              i=j; continue;
            }
          }
        }
        tokens.push({type:'op', value:ch});
        i++; continue;
      }
      // fallback: skip
      i++;
    }
    return tokens;
  }

  function toRPN(tokens){
    const out=[]; const ops=[];
    const prec = {'+':1,'-':1,'*':2,'/':2};
    tokens.forEach(t=>{
      if(t.type==='number') out.push(t);
      else if(t.type==='op'){
        const v = t.value;
        if(v==='('){ ops.push(v); }
        else if(v===')'){
          while(ops.length && ops[ops.length-1] !== '(') out.push({type:'op', value:ops.pop()});
          ops.pop();
        } else {
          while(ops.length && ops[ops.length-1] !== '(' && prec[ops[ops.length-1]] >= prec[v]){
            out.push({type:'op', value:ops.pop()});
          }
          ops.push(v);
        }
      }
    });
    while(ops.length) out.push({type:'op', value:ops.pop()});
    return out;
  }

  function evalRPN(rpn){
    const st=[];
    for(const t of rpn){
      if(t.type==='number') st.push(t.value);
      else if(t.type==='op'){
        const b = st.pop(); const a = st.pop();
        if(t.value==='+') st.push(a+b);
        else if(t.value==='-') st.push(a-b);
        else if(t.value==='*') st.push(a*b);
        else if(t.value==='/'){
          if(b===0) throw new Error('Division by zero');
          st.push(a/b);
        }
      }
    }
    return st.pop();
  }

  function safeEvaluate(sraw){
    if(!sraw || sraw.trim()==='') return 0;
    // replace visual operators
    const s = sraw.replace(/×/g,'*').replace(/÷/g,'/');
    const tokens = tokenize(s);
    const rpn = toRPN(tokens);
    return evalRPN(rpn);
  }

  function onEquals(){
    try{
      const value = safeEvaluate(expr);
      lastResult = Number.isFinite(value) ? parseFloat(value.toFixed(12)) : value;
      pushHistory(expr === '' ? String(lastResult) : expr, lastResult);
    }catch(err){
      lastResult = err.message || 'Error';
    }
    updateDisplay();
  }

  function appendChar(ch){
    // prevent invalid multiple operators
    const last = expr[expr.length-1];
    if(['+','-','×','÷','*','/'].includes(ch)){
      if(!expr && ch!=='-') return; // cannot start with operator except unary -
      if(['+','-','×','÷','*','/'].includes(last)){
        // replace last operator
        expr = expr.slice(0,-1) + ch; updateDisplay(); return;
      }
      expr += ch; updateDisplay(); return;
    }
    // digit or dot
    expr += ch; updateDisplay();
  }

  function clearAll(){ expr=''; lastResult=null; updateDisplay(); }
  function clearEntry(){ expr = expr.slice(0,-1); updateDisplay(); }

  // Memory functions
  function memoryAdd(){
    const v = lastResult !== null ? lastResult : (expr? safeEvaluate(expr):0);
    if(typeof v === 'number' && Number.isFinite(v)) memory += v;
    updateMemoryIndicator(); updateDisplay();
  }
  function memorySub(){
    const v = lastResult !== null ? lastResult : (expr? safeEvaluate(expr):0);
    if(typeof v === 'number' && Number.isFinite(v)) memory -= v;
    updateMemoryIndicator(); updateDisplay();
  }
  function memoryRecall(){
    expr += String(memory); updateDisplay();
  }
  function memoryClear(){ memory = 0; updateMemoryIndicator(); updateDisplay(); }

  // Click handlers
  document.addEventListener('click', (e)=>{
    const b = e.target.closest('button'); if(!b) return;
    const val = b.getAttribute('data-value');
    const action = b.getAttribute('data-action');
    if(val) appendChar(val);
    else if(action){
      if(action==='equals') onEquals();
      else if(action==='c') clearAll();
      else if(action==='ce') clearEntry();
      else if(action==='mplus') memoryAdd();
      else if(action==='mminus') memorySub();
      else if(action==='mr') memoryRecall();
      else if(action==='mc') memoryClear();
    }
  });

  // Keyboard support
  window.addEventListener('keydown', (ev)=>{
    const key = ev.key;
    if((/^[0-9]$/).test(key)) { appendChar(key); ev.preventDefault(); return }
    if(key === '.') { appendChar('.'); ev.preventDefault(); return }
    if(key === 'Enter') { onEquals(); ev.preventDefault(); return }
    if(key === 'Backspace') { clearEntry(); ev.preventDefault(); return }
    if(key === 'Delete') { clearAll(); ev.preventDefault(); return }
    if(key === '+' || key === '-' || key === '*' || key === '/'){
      const m = key === '*' ? '×' : (key === '/' ? '÷' : key);
      appendChar(m); ev.preventDefault(); return
    }
    if(key.toLowerCase() === 'm'){
      // toggle memory recall on 'm' press
      memoryRecall(); ev.preventDefault(); return
    }
  });

  // Initialize
  updateDisplay();

})();
