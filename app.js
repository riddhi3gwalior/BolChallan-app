let challan = {
  party: '',
  route: 'Gujarat Local (CGST+SGST)',
  isExport: false,
  currency: '₹',
  transport: '',
  items: [],
  prevOutstanding: 0,
  advancePaid: 0
};

const ALL_INDIA_STATES = [
  'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar', 'chhattisgarh',
  'goa', 'gujarat', 'haryana', 'himachal pradesh', 'jharkhand', 'karnataka',
  'kerala', 'madhya pradesh', 'maharashtra', 'manipur', 'meghalaya', 'mizoram',
  'nagaland', 'odisha', 'punjab', 'rajasthan', 'sikkim', 'tamil nadu',
  'telangana', 'tripura', 'uttar pradesh', 'uttarakhand', 'west bengal',
  'delhi', 'chandigarh', 'jammu and kashmir', 'ladakh', 'puducherry',
  'dadra and nagar haveli', 'daman and diu', 'lakshadweep', 'andaman and nicobar'
];

const SAMPLES = {
  1: "New order for Sharma Enterprises to Maharashtra: 250 peti A4 paper at 220 rupees, 20 dozen blue gel pens at 85 rupees, send via VRL transport",
  2: "Export order for Al Noor Trading to Dubai: 100 carton cotton garments at 45 dollars, 50 box brass hardware at 30 dollars, send via DHL Air Cargo",
  3: "Previous outstanding 500 and advance paid 2000",
  4: "Read pending dispatch items for buyer",
  5: "Add fifty or fifteen peti register book"
};

function speakBack(text) {
  const replyBox = document.getElementById('replyBox');
  replyBox.style.display = 'block';
  replyBox.textContent = '🔊 BolChallan: "' + text + '"';

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = document.getElementById('langSelect').value;
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  }
}

function processCommand(rawText) {
  const text = rawText.trim();
  document.getElementById('transcript').textContent = '🗣️ Heard: "' + text + '"';
  const warnBox = document.getElementById('warnBox');
  warnBox.style.display = 'none';

  const lower = text.toLowerCase();

  if (lower.includes('dispatch') || lower.includes('read pending') || lower.includes('check')) {
    if (challan.items.length === 0) {
      speakBack("No active items in challan to dispatch. Please speak an order first.");
      return;
    }
    challan.items.forEach(item => item.checked = true);
    renderChallan();
    const summary = challan.items.map(i => `${i.qty} ${i.unit} ${i.name}`).join(', ');
    speakBack(`Dispatch checklist verified for ${challan.party || 'buyer'} (${challan.route}): ${summary}. Ready to ship.`);
    return;
  }

  if (lower.includes(' or ') && /\b(fifty|fifteen|15|50|forty|fourteen)\b/.test(lower)) {
    challan.items.push({
      name: 'Register Book (Needs Check)',
      qty: 15,
      unit: 'peti',
      rate: 0,
      checked: false,
      unclear: true
    });
    renderChallan();
    warnBox.style.display = 'block';
    warnBox.textContent = '⚠️ Market noise detected: Unclear quantity for Register Book. Did you say 15 peti or 50 peti?';
    speakBack("Did you say 15 peti or 50 peti for Register Book?");
    return;
  }

  let paymentUpdated = false;
  const outMatch = text.match(/(?:outstanding|udhaar|pending|old balance)\s*(?:is|of)?\s*(?<amt>\d+)/i);
  if (outMatch && outMatch.groups) {
    challan.prevOutstanding = parseInt(outMatch.groups.amt, 10);
    paymentUpdated = true;
  }
  const advMatch = text.match(/(?:advance|prepaid|paid)\s*(?:is|of)?\s*(?<amt>\d+)/i);
  if (advMatch && advMatch.groups) {
    challan.advancePaid = parseInt(advMatch.groups.amt, 10);
    paymentUpdated = true;
  }
  if (paymentUpdated && !/\d+\s*(peti|bori|dozen|nag|box|carton|pcs)/i.test(text)) {
    renderChallan();
    speakBack(`Payment updated. Previous balance ${challan.currency}${challan.prevOutstanding}, advance paid ${challan.currency}${challan.advancePaid}.`);
    return;
  }

  const exportMatch = text.match(/(?:to|in)\s+(?<dest>dubai|uae|usa|uk|london|singapore|germany|canada|australia|saudi|japan|europe)/i);
  const foundState = ALL_INDIA_STATES.find(st => lower.includes('to ' + st) || lower.includes('in ' + st));

  if ((exportMatch && exportMatch.groups) || lower.includes('export') || lower.includes('dollars') || lower.includes('usd')) {
    const dest = (exportMatch && exportMatch.groups) ? exportMatch.groups.dest : 'International';
    challan.route = 'Export → ' + dest.charAt(0).toUpperCase() + dest.slice(1) + ' (Zero-Rated LUT)';
    challan.isExport = true;
    challan.currency = '$';
  } else if (foundState) {
    const formattedState = foundState.replace(/\b\w/g, c => c.toUpperCase());
    const taxType = foundState === 'gujarat' ? 'Local (CGST+SGST)' : 'Inter-State (IGST)';
    challan.route = `${formattedState} — ${taxType}`;
    challan.isExport = false;
    challan.currency = '₹';
  }

  const partyMatch = text.match(/(?:for|party)\s+(?<party>[A-Za-z0-9\s]+?)(?=:|\d|,|\bto\b|\bin\b|\bvia\b|$)/i);
  if (partyMatch && partyMatch.groups) {
    challan.party = partyMatch.groups.party.trim();
  }

  const transportMatch = text.match(/(?:via|transport)\s+(?<trp>[A-Za-z0-9\s]+?)(?:,|$)/i);
  if (transportMatch && transportMatch.groups) {
    challan.transport = transportMatch.groups.trp.trim();
  }

  const itemRegex = /(?<qty>\d+)\s*(?<unit>peti|bori|dozen|nag|box|carton|pcs)\s+(?<name>[a-zA-Z0-9\s]+?)(?:\s+at\s+(?<rate>\d+)\s*(?:rupees|rs|dollars|usd)?)?(?=,|\bvia\b|\bsend\b|$)/gi;
  let match;
  let addedCount = 0;

  while ((match = itemRegex.exec(text)) !== null) {
    if (!match.groups) continue;
    const qty = parseInt(match.groups.qty, 10);
    const unit = match.groups.unit.toLowerCase();
    const name = match.groups.name.trim();
    const rate = match.groups.rate ? parseInt(match.groups.rate, 10) : 100;

    challan.items.push({ name, qty, unit, rate, checked: false, unclear: false });
    addedCount++;
  }

  renderChallan();

  if (addedCount > 0) {
    const orderTotal = challan.items.reduce((sum, i) => sum + i.qty * i.rate, 0);
    const docType = challan.isExport ? 'Export Commercial Invoice' : 'Wholesale Challan';
    speakBack(`${docType} saved for ${challan.party || 'buyer'}: ${addedCount} items, total ${challan.currency}${orderTotal}.`);
  } else {
    warnBox.style.display = 'block';
    warnBox.textContent = "⚠️ Couldn't catch item quantities clearly. Try saying: '100 carton cotton garments at 45 dollars'.";
    speakBack("Couldn't catch that clearly, tap mic to retry.");
  }
}

function renderChallan() {
  const card = document.getElementById('challanCard');
  card.className = challan.isExport ? 'challan export-mode' : 'challan';

  document.getElementById('partyName').textContent = 'Party: ' + (challan.party || '—');
  document.getElementById('transportName').textContent = (challan.isExport ? 'Freight: ' : 'Transport: ') + (challan.transport || '—');
  document.getElementById('stateInfo').textContent = 'Route: ' + challan.route;

  const listEl = document.getElementById('itemsList');
  let orderTotal = 0;
  const cur = challan.currency;

  if (challan.items.length === 0) {
    listEl.innerHTML = 'No items added yet.';
  } else {
    listEl.innerHTML = challan.items.map(item => {
      const lineTotal = item.qty * item.rate;
      orderTotal += lineTotal;
      const rowClass = item.checked ? 'item-row checked' : (item.unclear ? 'item-row unclear' : 'item-row');
      const statusIcon = item.checked ? '✅ ' : (item.unclear ? '⚠️ ' : '');
      return `
        <div class="${rowClass}">
          <span>${statusIcon}<strong>${item.qty} ${item.unit}</strong> ${item.name}</span>
          <span>${cur}${item.rate} × ${item.qty} = <strong>${cur}${lineTotal.toLocaleString('en-IN')}</strong></span>
        </div>
      `;
    }).join('');
  }

  if (challan.isExport) {
    document.getElementById('ewayInfo').textContent = '🌍 Docs: Commercial Invoice + Packing List';
  } else {
    const ewayNeeded = orderTotal >= 50000;
    document.getElementById('ewayInfo').textContent = ewayNeeded ? '🧾 E-Way Bill: REQUIRED (>₹50k)' : 'E-Way Bill: Not Needed';
  }

  const netDue = Math.max(0, orderTotal + challan.prevOutstanding - challan.advancePaid);
  document.getElementById('prevDue').textContent = cur + challan.prevOutstanding.toLocaleString('en-IN');
  document.getElementById('advancePaid').textContent = '- ' + cur + challan.advancePaid.toLocaleString('en-IN');
  document.getElementById('netBalance').textContent = cur + netDue.toLocaleString('en-IN');
  document.getElementById('grandTotal').textContent = 'Order Total: ' + cur + orderTotal.toLocaleString('en-IN');
}

function runSample(num) {
  if (num === 1 || num === 2) {
    challan.items = [];
    challan.prevOutstanding = 0;
    challan.advancePaid = 0;
  }
  processCommand(SAMPLES[num]);
}

function resetChallan() {
  challan = { party: '', route: 'Gujarat Local (CGST+SGST)', isExport: false, currency: '₹', transport: '', items: [], prevOutstanding: 0, advancePaid: 0 };
  document.getElementById('warnBox').style.display = 'none';
  document.getElementById('replyBox').style.display = 'none';
  document.getElementById('transcript').textContent = 'Challan cleared. Tap mic or click a sample scenario...';
  renderChallan();
}

const micBtn = document.getElementById('micBtn');
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  micBtn.addEventListener('click', () => {
    recognition.lang = document.getElementById('langSelect').value;
    micBtn.classList.add('listening');
    micBtn.textContent = '🔴 Listening... Speak Order';
    recognition.start();
  });

  recognition.onresult = (event) => {
    const spokenText = Array.from(event.results).map(r => Array.from(r).map(a => a.transcript).join('')).join('');
    processCommand(spokenText);
  };

  recognition.onerror = (event) => {
    document.getElementById('transcript').textContent = '⚠️ Mic error (' + event.error + '). Use sample buttons or retry.';
  };
}

function runManual() {
  const inp = document.getElementById('manualInput');
  if (inp && inp.value.trim()) {
    processCommand(inp.value);
    inp.value = '';
  }
}
