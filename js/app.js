import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, addDoc, collection, query, where, orderBy, onSnapshot, updateDoc, serverTimestamp, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig, ADMIN_EMAIL } from "./firebase-config.js";

const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const $ = id => document.getElementById(id);
let mode = "login", currentUser = null, stopStudentListener = null, stopAdminListener = null, toastTimer;
const prices = {Single:3000, Double:4500, AC:1000, breakfast:300, lunch:450, dinner:450};
const money = n => "Rs. " + Number(n).toLocaleString("en-PK");
const safe = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2800)}
function show(view){["auth-view","student-view","admin-view"].forEach(id=>$(id).classList.toggle("hidden",id!==view))}
function setMode(next){
  mode=next;
  document.querySelectorAll(".auth-tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===mode));
  $("name-wrap").classList.toggle("hidden",mode!=="register");
  $("full-name").required=mode==="register";
  $("password").autocomplete=mode==="login"?"current-password":"new-password";
  $("auth-title").textContent=mode==="login"?"Welcome back":"Create your account";
  $("auth-subtitle").textContent=mode==="login"?"Login to manage your hostel booking.":"Join StayNest and book your room.";
  $("auth-submit").value=mode==="login"?"Login to account":"Create account";
  $("auth-switch").innerHTML=mode==="login"
    ? 'New to StayNest? <button type="button" class="auth-switch-btn" data-tab="register">Create an account</button>'
    : 'Already have an account? <button type="button" class="auth-switch-btn" data-tab="login">Login</button>';
  $("auth-message").textContent="";
  document.dispatchEvent(new CustomEvent("staynest:mode",{detail:mode}));
}
document.addEventListener("click",e=>{
  const tab=e.target.closest("[data-tab]");
  if(tab) setMode(tab.dataset.tab);
});
setMode("login");
$("auth-form").addEventListener("submit",async e=>{
  e.preventDefault();
  $("auth-message").textContent="";
  $("auth-message").style.color="#d45c65";
  try{
    if(!$("terms").checked) throw Error("Please agree to the hostel terms to continue.");
    if(mode==="register"){
      const name=$("full-name").value.trim();
      if(name.length<4) throw Error("Please enter your full name (at least 4 characters).");
      const cred=await createUserWithEmailAndPassword(auth,$("email").value.trim(),$("password").value);
      await updateProfile(cred.user,{displayName:name});
      await setDoc(doc(db,"users",cred.user.uid),{uid:cred.user.uid,fullName:name,email:cred.user.email,role:"student",createdAt:serverTimestamp()});
      toast("Account created successfully");
    }else{
      await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value);
    }
  }catch(err){
    $("auth-message").textContent=err.message.replace("Firebase: ","");
    $("auth-message").style.color="#d45c65";
  }
});
$("logout-btn").addEventListener("click",()=>signOut(auth));
function getNights(){const a=$("checkin").value,b=$("checkout").value;if(!a||!b)return 1;return Math.max(1,Math.ceil((new Date(b)-new Date(a))/86400000))}
function calc(){const room=document.querySelector('input[name="room"]:checked')?.value||"Single",condition=$("room-condition").value,n=getNights();let per=prices[room]+(condition==="AC"?prices.AC:0),meals=0;["breakfast","lunch","dinner"].forEach(k=>{if($(k).checked)meals+=prices[k]});const total=(per+meals)*n;$("total-price").textContent=money(total);$("price-detail").textContent=`${n} night${n===1?"":"s"} · ${room} room · ${condition} · meals ${money(meals)}/day`;return {room,condition,n,meals,total,per}}
["room-condition","checkin","checkout","breakfast","lunch","dinner"].forEach(id=>$(id).addEventListener("change",calc));document.querySelectorAll('input[name="room"]').forEach(x=>x.addEventListener("change",calc));
const today=new Date();$("checkin").min=today.toISOString().slice(0,10);$("checkin").value=today.toISOString().slice(0,10);const tomorrow=new Date(today);tomorrow.setDate(today.getDate()+1);$("checkout").min=tomorrow.toISOString().slice(0,10);$("checkout").value=tomorrow.toISOString().slice(0,10);calc();
$("checkin").addEventListener("change",()=>{const d=new Date($("checkin").value+"T00:00:00");d.setDate(d.getDate()+1);$("checkout").min=d.toISOString().slice(0,10);if(new Date($("checkout").value)<=new Date($("checkin").value)){ $("checkout").value=d.toISOString().slice(0,10);calc();}});
$("booking-form").addEventListener("submit",async e=>{e.preventDefault();$("booking-message").textContent="";if(!$("checkin").value||!$("checkout").value||new Date($("checkout").value)<=new Date($("checkin").value)){$("booking-message").textContent="Check-out date must be after check-in.";return}try{const c=calc(),food={breakfast:$("breakfast").checked,lunch:$("lunch").checked,dinner:$("dinner").checked};await addDoc(collection(db,"bookings"),{studentId:currentUser.uid,studentName:currentUser.displayName||"Student",email:currentUser.email,roomType:c.room,roomCondition:c.condition,bathroom:$("bathroom").value,food,checkIn:$("checkin").value,checkOut:$("checkout").value,totalDays:c.n,roomPricePerNight:c.per,mealPricePerDay:c.meals,totalPrice:c.total,status:"Pending",assignedRoom:"",adminMessage:"",createdAt:serverTimestamp()});$("booking-message").style.color="#25966a";$("booking-message").textContent="Request sent! The admin will review your booking.";toast("Booking request submitted");}catch(err){$("booking-message").style.color="#d45c65";$("booking-message").textContent=err.message}});
function renderStudent(snap){const el=$("my-bookings");if(snap.empty){el.innerHTML='<div class="empty-state">No bookings yet. Your first stay is one step away.</div>';return}el.innerHTML=snap.docs.map(d=>{const b=d.data(),status=(b.status||"Pending").toLowerCase();return `<article class="booking-item"><div class="booking-item-top"><b>${safe(b.roomType)} · ${safe(b.roomCondition)}</b><span class="status ${status}">${safe(b.status)}</span></div><p>${safe(b.checkIn)} → ${safe(b.checkOut)} · ${money(b.totalPrice)}<br>${safe(b.bathroom)} bathroom${b.assignedRoom?`<br><b>Room: ${safe(b.assignedRoom)}</b>`:""}${b.adminMessage?`<br>Admin: ${safe(b.adminMessage)}`:""}</p></article>`}).join("")}
function renderAdmin(snap){const docs=snap.docs,all=docs.map(d=>({id:d.id,...d.data()}));$("stat-total").textContent=all.length;$("stat-pending").textContent=all.filter(x=>x.status==="Pending").length;$("stat-approved").textContent=all.filter(x=>x.status==="Approved").length;const names=new Set(all.map(x=>x.studentId));$("stat-students").textContent=names.size;const el=$("admin-bookings");if(!all.length){el.innerHTML='<div class="empty-state">No booking requests yet.</div>';return}el.innerHTML=all.map(b=>`<article class="admin-row"><div><b>${safe(b.studentName)}</b><small>${safe(b.email)}</small></div><div><b>${safe(b.roomType)} · ${safe(b.roomCondition)}</b><small>${safe(b.checkIn)} → ${safe(b.checkOut)}</small></div><div><b>${money(b.totalPrice)}</b><small>${safe(b.totalDays)} night(s) · ${safe(b.status)}</small></div><div class="admin-actions">${b.status==="Pending"?`<button class="btn-mini approve" data-action="approve" data-id="${b.id}">Approve</button><button class="btn-mini reject" data-action="reject" data-id="${b.id}">Reject</button>`:`<span class="status ${(b.status||"").toLowerCase()}">${safe(b.status)}</span>`}</div></article>`).join("")}
$("admin-bookings").addEventListener("click",async e=>{const btn=e.target.closest("button[data-action]");if(!btn)return;try{const status=btn.dataset.action==="approve"?"Approved":"Rejected";let room="";if(status==="Approved"){room=prompt("Enter assigned room number (optional):")||""}await updateDoc(doc(db,"bookings",btn.dataset.id),{status,assignedRoom:room,adminMessage:status==="Approved"?"Your booking has been approved.":"Please contact the hostel admin for more information."});toast(`Booking ${status.toLowerCase()}`)}catch(err){toast(err.message)}});
async function enter(user){currentUser=user;$("user-label").textContent=user.email;$("logout-btn").classList.remove("hidden");const isAdmin=user.email.toLowerCase()===ADMIN_EMAIL.toLowerCase();if(isAdmin){show("admin-view");if(stopAdminListener)stopAdminListener();const q=query(collection(db,"bookings"),orderBy("createdAt","desc"));stopAdminListener=onSnapshot(q,renderAdmin,err=>toast(err.message));}else{show("student-view");$("student-name").textContent=(user.displayName||"there").split(" ")[0];if(stopStudentListener)stopStudentListener();const q=query(collection(db,"bookings"),where("studentId","==",user.uid),orderBy("createdAt","desc"));stopStudentListener=onSnapshot(q,renderStudent,err=>toast(err.message));}}
onAuthStateChanged(auth,user=>{if(!user){currentUser=null;$("user-label").textContent="";$("logout-btn").classList.add("hidden");if(stopStudentListener)stopStudentListener();if(stopAdminListener)stopAdminListener();show("auth-view")}else enter(user)});
