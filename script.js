// script.js
const rowsContainer = document.getElementById('rowsContainer');
const addRowBtn = document.getElementById('addRow');
const calcBtn = document.getElementById('calcBtn');
const exportBtn = document.getElementById('exportBtn');
const resetBtn = document.getElementById('resetBtn');
const results = document.getElementById('results');
const summary = document.getElementById('summary');
const breakdown = document.getElementById('breakdown');
const rowTpl = document.getElementById('rowTpl').content;

function addRow(subject='', obtained='', max='100'){
  const clone = document.importNode(rowTpl, true);
  const row = clone.querySelector('.row');
  const subjInput = row.querySelector('.subject');
  const obtInput = row.querySelector('.obtained');
  const maxInput = row.querySelector('.max');
  const removeBtn = row.querySelector('.remove');

  subjInput.value = subject;
  obtInput.value = obtained;
  maxInput.value = max;

  removeBtn.addEventListener('click', () => {
    row.remove();
  });

  rowsContainer.appendChild(row);
  // focus the subject field of new row
  subjInput.focus();
}

// mapping percentage to grade
function getGrade(pct){
  if(pct >= 90) return 'A';
  if(pct >= 75) return 'B';
  if(pct >= 60) return 'C';
  if(pct >= 50) return 'D';
  if(pct >= 35) return 'E';
  return 'F';
}

function calculate(){
  const rows = Array.from(rowsContainer.querySelectorAll('.row'));
  if(rows.length === 0){
    summary.textContent = 'Please add at least one subject.';
    breakdown.innerHTML = '';
    return;
  }

  let totalObt = 0;
  let totalMax = 0;
  const details = [];

  for(const r of rows){
    const subj = r.querySelector('.subject').value.trim() || 'Subject';
    const obt = parseFloat(r.querySelector('.obtained').value) || 0;
    const max = parseFloat(r.querySelector('.max').value) || 0;

    if(max <= 0){
      summary.textContent = `Invalid max marks for "${subj}". Please use a positive number.`;
      return;
    }
    // clamp obtained to [0, max]
    const obtClamped = Math.max(0, Math.min(obt, max));

    const pct = (obtClamped / max) * 100;
    const grade = getGrade(pct);
    const pass = pct >= 35;

    details.push({subj, obt:obtClamped, max, pct, grade, pass});
    totalObt += obtClamped;
    totalMax += max;
  }

  const overallPct = (totalMax === 0) ? 0 : (totalObt / totalMax) * 100;
  const overallGrade = getGrade(overallPct);
  const overallPass = details.every(d => d.pass);

  summary.innerHTML = `
    <strong>Total:</strong> ${totalObt} / ${totalMax} &nbsp; 
    <strong>Percentage:</strong> ${overallPct.toFixed(2)}% &nbsp; 
    <strong>Grade:</strong> ${overallGrade} &nbsp; 
    <strong>Status:</strong> <span class="${overallPass ? 'break-pass' : 'break-fail'}">${overallPass ? 'PASS' : 'FAIL'}</span>
  `;

  breakdown.innerHTML = details.map(d => {
    const cls = d.pass ? 'break-pass' : 'break-fail';
    return `<li><strong>${escapeHtml(d.subj)}</strong>: ${d.obt} / ${d.max} → ${d.pct.toFixed(2)}% — <span class="${cls}">${d.grade}${d.pass ? '' : ' (Fail)'}</span></li>`;
  }).join('');
}

// simple escaping to avoid injection when we render subject names
function escapeHtml(s){
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function exportCSV(){
  const rows = Array.from(rowsContainer.querySelectorAll('.row'));
  if(rows.length === 0){
    alert('No data to export. Add some subjects first.');
    return;
  }

  const lines = [['Subject','Obtained','Max','Percentage','Grade','Pass']];
  for(const r of rows){
    const subj = r.querySelector('.subject').value.trim() || 'Subject';
    const obt = parseFloat(r.querySelector('.obtained').value) || 0;
    const max = parseFloat(r.querySelector('.max').value) || 0;
    const pct = max > 0 ? ((Math.max(0, Math.min(obt, max)) / max) * 100).toFixed(2) : '0';
    const grade = getGrade(parseFloat(pct));
    const pass = (parseFloat(pct) >= 35) ? 'PASS' : 'FAIL';
    lines.push([subj, obt, max, pct, grade, pass]);
  }

  const csv = lines.map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'marks.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function resetAll(){
  rowsContainer.innerHTML = '';
  summary.textContent = 'No calculation yet.';
  breakdown.innerHTML = '';
  // add two empty rows to start
  addRow('Maths');
  addRow('English');
}

// initial wiring
addRowBtn.addEventListener('click', () => addRow());
calcBtn.addEventListener('click', calculate);
exportBtn.addEventListener('click', exportCSV);
resetBtn.addEventListener('click', resetAll);

// start with two rows
resetAll();
