// Phishing Against Organisation — Quiz logic
// Developed by Cyber4Guard
import { app, db } from './firebase.js';
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const startBtn = document.getElementById('startBtn');
const nameEl = document.getElementById('uName');
const emailEl = document.getElementById('uEmail');

const quizCard = document.getElementById('quizCard');
const resultCard = document.getElementById('resultCard');
const qText = document.getElementById('qText');
const progressPill = document.getElementById('progressPill');
const scoreText = document.getElementById('scoreText');
const tipsList = document.getElementById('tipsList');

const btnAccept = document.getElementById('btnAccept');
const btnDecline = document.getElementById('btnDecline');
const btnSkip = document.getElementById('btnSkip');

let questions = [];
let idx = 0;
let score = 0;
let answers = [];

async function loadQuestions() {
  const col = collection(db, 'questions');
  const q = query(col, where('active','==', true), orderBy('order'));
  const snap = await getDocs(q);
  questions = snap.docs.map(d => ({ id:d.id, ...d.data() }));
}

function showQuestion() {
  if (idx >= questions.length) return finish();
  const q = questions[idx];
  qText.textContent = q.text;
  progressPill.textContent = `${idx+1} / ${questions.length}`;
}

function record(choice){
  const q = questions[idx];
  const correct = (choice === q.correctAnswer);
  if (correct) score++;
  answers.push({ qid:q.id, selected:choice, correct });
  idx++;
  if (idx < questions.length) showQuestion(); else finish();
}

async function finish(){
  quizCard.style.display = 'none';
  const total = questions.length;
  const percent = total ? Math.round((score/total)*100) : 0;
  scoreText.textContent = `Your score: ${score} / ${total} (${percent}%)`;

  tipsList.innerHTML = '';
  const tips = percent === 100 ? ['Excellent — you spotted every red flag!']
             : percent >= 60 ? ['Good job. Verify sender domains and hover links before clicking.']
             : ['Review the basics: check sender address, avoid urgent requests, never share credentials.'];
  tips.forEach(t => { const li=document.createElement('li'); li.textContent=t; tipsList.appendChild(li); });

  const payload = {
    name: nameEl.value.trim(),
    email: emailEl.value.trim(),
    answers, score, total, percent,
    createdAt: serverTimestamp()
  };
  try { await addDoc(collection(db,'responses'), payload); } catch(e){ console.error(e); }

  resultCard.style.display = 'block';
}

startBtn?.addEventListener('click', async () => {
  if (!nameEl.value.trim() || !emailEl.value.trim()) { alert('Please enter name and email.'); return; }
  await loadQuestions();
  if (!questions.length) { alert('No active questions. Ask admin to add some.'); return; }
  document.getElementById('qTitle').textContent = `${nameEl.value.split(' ')[0]}, review this:`;
  document.getElementById('quizCard').style.display = 'block';
  showQuestion();
});

btnAccept?.addEventListener('click', ()=>record('Accept'));
btnDecline?.addEventListener('click', ()=>record('Decline'));
btnSkip?.addEventListener('click', ()=>record('Skip'));
