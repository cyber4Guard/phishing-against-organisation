// Phishing Against Organisation — Admin
// Developed by Cyber4Guard
import { app, auth, db } from './firebase.js';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const aEmail = document.getElementById('aEmail');
const aPass = document.getElementById('aPass');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const adminPanels = document.getElementById('adminPanels');
const authBox = document.getElementById('authBox');

const qForm = document.getElementById('qForm');
const qTextInput = document.getElementById('qTextInput');
const qAnswerInput = document.getElementById('qAnswerInput');
const qOrderInput = document.getElementById('qOrderInput');
const qResetBtn = document.getElementById('qResetBtn');
const seedBtn = document.getElementById('seedBtn');
const qTableBody = document.querySelector('#qTable tbody');

const rTableBody = document.querySelector('#rTable tbody');

let editId = null;

function requireAuth(show){ 
  adminPanels.style.display = show ? 'block':'none'; 
  logoutBtn.style.display = show ? 'inline-block':'none'; 
}

loginBtn?.addEventListener('click', async ()=>{
  try{ await signInWithEmailAndPassword(auth, aEmail.value, aPass.value); }catch(e){ alert(e.message); }
});

logoutBtn?.addEventListener('click', async ()=>{ await signOut(auth); });

onAuthStateChanged(auth, async (user)=>{
  if (user) {
    authBox.style.display='none';
    requireAuth(true);
    await loadQuestions();
    await loadResponses();
  } else {
    authBox.style.display='flex';
    requireAuth(false);
    qTableBody.innerHTML='';
    rTableBody.innerHTML='';
  }
});

qForm?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const data = {
    text: qTextInput.value.trim(),
    correctAnswer: qAnswerInput.value,
    order: Number(qOrderInput.value)||0,
    active: true,
    updatedAt: serverTimestamp()
  };
  if (!data.text) { alert('Enter question text'); return; }

  try {
    if (editId) {
      await updateDoc(doc(db,'questions', editId), data);
    } else {
      data.createdAt = serverTimestamp();
      await addDoc(collection(db,'questions'), data);
    }
    await loadQuestions();
    clearForm();
  } catch(e){ alert(e.message); }
});

qResetBtn?.addEventListener('click', clearForm);
seedBtn?.addEventListener('click', seedSample);

function clearForm(){ editId=null; qTextInput.value=''; qAnswerInput.value='Decline'; qOrderInput.value='0'; }

async function loadQuestions(){
  qTableBody.innerHTML = '';
  const snap = await getDocs(query(collection(db,'questions'), orderBy('order')));
  snap.forEach(d=>{
    const q = d.data();
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${q.order ?? ''}</td>
      <td>${q.text ?? ''}</td>
      <td>${q.correctAnswer ?? ''}</td>
      <td><span class="pill">${q.active? 'Active':'Disabled'}</span></td>
      <td>
        <button class="btn btn-ghost" data-edit="${d.id}">Edit</button>
        <button class="btn btn-bad" data-del="${d.id}">Delete</button>
      </td>`;
    qTableBody.appendChild(tr);
  });
  qTableBody.querySelectorAll('[data-edit]').forEach(btn=>btn.addEventListener('click', ()=>editQuestion(btn.dataset.edit)));
  qTableBody.querySelectorAll('[data-del]').forEach(btn=>btn.addEventListener('click', ()=>delQuestion(btn.dataset.del)));
}

async function editQuestion(id){
  const snap = await getDocs(query(collection(db,'questions'), orderBy('order')));
  for (const d of snap.docs){
    if (d.id===id){ 
      const q=d.data(); 
      editId=id; qTextInput.value=q.text||''; qAnswerInput.value=q.correctAnswer||'Decline'; qOrderInput.value=q.order||0; 
      break; 
    }
  }
}

async function delQuestion(id){
  if (!confirm('Delete this question?')) return;
  try{ await deleteDoc(doc(db,'questions', id)); await loadQuestions(); }catch(e){ alert(e.message); }
}

async function loadResponses(){
  rTableBody.innerHTML = '';
  const snap = await getDocs(query(collection(db,'responses'), orderBy('createdAt','desc')));
  snap.forEach(d=>{
    const r = d.data();
    const when = r.createdAt?.toDate ? r.createdAt.toDate().toLocaleString() : '';
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${when}</td><td>${r.name||''}</td><td>${r.email||''}</td><td>${r.score||0}</td><td>${r.total||0}</td><td>${r.percent||0}%</td>`;
    rTableBody.appendChild(tr);
  });
}

async function seedSample(){
  if (!confirm('Add sample phishing questions?')) return;
  const samples = [
    { text: "Email claims unusual sign-in and asks to verify password via a link.", correctAnswer: "Decline", order: 1, active: true },
    { text: "Sender uses domain support@micros0ft.com. Proceed?", correctAnswer: "Decline", order: 2, active: true },
    { text: "Internal IT reminds you to update VPN; URL is vpn.company-internal.com. Trust?", correctAnswer: "Accept", order: 3, active: true },
    { text: "Urgent wire transfer request from CEO with typo-filled message.", correctAnswer: "Decline", order: 4, active: true }
  ];
  try{
    for (const s of samples){
      await addDoc(collection(db,'questions'), { ...s, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
    await loadQuestions();
    alert('Sample questions added.');
  }catch(e){ alert(e.message); }
}
