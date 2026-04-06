// ================== USER DATA ==================
let chatHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];
let userName = localStorage.getItem("studentName") || "Student";
let botName = "Zara";
// ✅ FIX (IMPORTANT)
let cleanUser = userName.toLowerCase().trim();
// ================== ON LOAD ==================
document.addEventListener("DOMContentLoaded", function () {

    let inputBox = document.getElementById("userInput");
    if (inputBox) {
        inputBox.addEventListener("keypress", function (e) {
            if (e.key === "Enter") sendMessage();
        });
    }
    // ✅ Welcome message
    addBotMessage("👋 Hello " + userName + "! I am " + botName);
    // ✅ Load old chat
    loadChatHistory();

    // ✅ Auto notifications
    setTimeout(sendNotifications, 2000);
    let hour = new Date().getHours();
let greet = "Hello";
if(hour < 12) greet = "Good Morning ☀️";
else if(hour < 18) greet = "Good Afternoon 🌤";
else greet = "Good Evening 🌙";
addBotMessage(greet + " " + userName + "!");
});
// ================== QUICK BUTTON ==================
function quickReply(text) {
    document.getElementById("userInput").value = text;
    sendMessage();
}
// ================== SEND MESSAGE ==================
function sendMessage() {

    let inputBox = document.getElementById("userInput");
    let input = inputBox.value.trim();

    if (!input) return;

    addMessage("user", input);
    inputBox.value = "";

    setTimeout(() => {
        let reply = getSmartReply(input.toLowerCase());
        if (reply) addBotMessage(reply);
    }, 500);
}
// ================== ADD MESSAGE ==================
function addMessage(sender, text) {
    let chatBox = document.getElementById("chatBox");
    let msg = document.createElement("div");
    msg.classList.add("message", sender);
    msg.innerText = text;

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;

    chatHistory.push({ sender, text });
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
}
// ================== BOT MESSAGE ==================
function addBotMessage(text) {

    let chatBox = document.getElementById("chatBox");

    let msg = document.createElement("div");
    msg.classList.add("message", "bot");

    let span = document.createElement("span");
    span.innerText = text;

    let btn = document.createElement("button");
    btn.innerHTML = "🔊";
    btn.onclick = () => speak(text);

    msg.appendChild(span);
    msg.appendChild(btn);

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;

    chatHistory.push({ sender: "bot", text });
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
}
// ================== LOAD HISTORY ==================
function loadChatHistory() {
    let chatBox = document.getElementById("chatBox");

    chatHistory.forEach(msg => {
        let div = document.createElement("div");
        div.classList.add("message", msg.sender);
        div.innerText = msg.text;
        chatBox.appendChild(div);
    });

    chatBox.scrollTop = chatBox.scrollHeight;
}

// ================== SMART REPLY ==================
function getSmartReply(text){

text = text.toLowerCase();

// 👋 GREETING
if(text.includes("hi") || text.includes("hello"))
return "👋 Hello " + userName + "! How's your day going in college?";

// 👤 NAME
if(text.includes("my name") || text.includes("who am i")){
return "👤 Your name is " + userName;
}
// 📧 EMAIL
if(text.includes("email")){
fetch("/student/"+userName)
.then(r=>r.json())
.then(d=>{
addBotMessage("📧 Your Email: " + d.email);
});
return;
}
// 📱 PHONE
if(text.includes("phone")){
fetch("/student/"+userName)
.then(r=>r.json())
.then(d=>{
addBotMessage("📱 Phone: " + d.phone);
});
return;
}
// 🏫 DEPARTMENT
if(text.includes("department")){
fetch("/student/"+userName)
.then(r=>r.json())
.then(d=>{
addBotMessage("🏫 Department: " + d.department);
});
return;
}
// 📊 ATTENDANCE
// 📊 ATTENDANCE SMART
if(text.includes("attendance")){
fetch("/get_attendance/"+userName)
.then(r=>r.json())
.then(d=>{
let msg = "📊 Attendance: " + d.attendance + "%";

if(d.attendance < 50){
msg += "\n🚨 Critical! You may get detained!";
}
else if(d.attendance < 75){
msg += "\n⚠ Warning! Attend more classes!";
}
else{
msg += "\n✅ Good attendance!";
}

addBotMessage(msg);
});
return;
}
if (text.includes("sem1 attendance")) {

fetch("/get_month_attendance/" + userName + "/sem1")
.then(r => r.json())
.then(d => {

let msg = "📊 Sem 1 Attendance:\n";
let total = 0;

d.forEach(x => {
msg += x[0] + " : " + x[1] + "%\n";
total += x[1];
});

let avg = d.length ? (total/d.length).toFixed(2) : 0;

msg += "\n🎯 Avg: " + avg + "%";

addBotMessage(msg);
});

return;
}
// 📚 MARKS
if(text.includes("mark")){
fetch("/get_marks/"+userName)
.then(r=>r.json())
.then(d=>{
let msg="📚 Your Marks:\n";
d.forEach(x=> msg+=x[2]+" : "+x[3]+"\n");
addBotMessage(msg);
});
return;
}
// 💰 FEES
if(text.includes("fees")){
fetch("/get_fees/"+userName)
.then(r=>r.json())
.then(d=>{
let msg="💰 Fees:\n";
d.forEach(x=> msg+=x[0]+" - "+x[1]+"\n");
addBotMessage(msg);
});
return;
}
// 📅 TIMETABLE
if(text.includes("timetable")){
fetch("/get_timetable")
.then(r=>r.json())
.then(d=>{
let msg="📅 Timetable:\n";
d.forEach(x=> msg+=x[0]+"-"+x[1]+"-"+x[2]+"\n");
addBotMessage(msg);
});
return;
}
// 📖 LIBRARY
if(text.includes("library")){
fetch("/get_library/"+userName)
.then(r=>r.json())
.then(d=>{
let msg="📖 Library:\n";
d.forEach(x=> msg+=x[0]+" return:"+x[2]+"\n");
addBotMessage(msg);
});
return;
}
// 🎯 PLACEMENT
if(text.includes("placement")){
fetch("/get_placement")
.then(r=>r.json())
.then(d=>{
let msg="🎯 Placement:\n";
d.forEach(x=> msg+=x[0]+"-"+x[1]+"\n");
addBotMessage(msg);
});
return;
}
// 🔔 NOTIFICATION
if(text.includes("notification")){
fetch("/get_notification")
.then(r=>r.json())
.then(d=>{
let msg="🔔 Notifications:\n";
d.forEach(x=> msg+=x[0]+"\n");
addBotMessage(msg);
});
return;
}
function getBotReply(msg){

msg = msg.toLowerCase();

// 🎓 COLLEGE FULL DETAILS
if(msg.includes("college") || msg.includes("about college") || msg.includes("mjr") || msg.includes("janaki")){

return `🏫 Dr. MGR Janaki College of Arts and Science for Women, Chennai.

✨ Our college is a reputed institution dedicated to women's education.

📚 Courses: UG & PG programs in Arts and Science  
👩‍🏫 Faculty: Highly experienced and supportive staff  
💻 Facilities: Modern labs, library, and campus infrastructure  
🎯 Placement: Good placement support and career guidance  
🌸 Environment: Safe and student-friendly campus  

💡 Our college focuses on both academic excellence and overall personality development.`;

}

// 📊 EXAM INFO
if(msg.includes("exam")){
return "📝 Exams include Internal Tests, Model Exams, and Semester Exams. Prepare well and manage your time!";
}

// 💰 FEES
if(msg.includes("fees")){
return "💰 Fees can be paid online or in admin office. Please check your dashboard for status.";
}

// 📝 ASSIGNMENT
if(msg.includes("assignment")){
return "📝 Complete your assignments before the due date. Late submission may reduce marks.";
}

// 📢 GENERAL HELP
if(msg.includes("help")){
return "🤖 You can ask about marks, attendance, fees, assignments, or college info!";
}

// ❤️ DEFAULT
return "😊 I'm here to help! Ask me anything about your college.";
}
// 🧠 AI SUGGESTION
if(text.includes("what should i do") || text.includes("suggest") || text.includes("help me")){
fetch("/get_attendance/"+userName)
.then(r=>r.json())
.then(d=>{
let msg = "📌 Suggestions:\n";
if(d.attendance < 75){
msg += "👉 Attend classes regularly\n";
}
msg += "👉 Study 2 hours daily\n";
msg += "👉 Complete assignments\n";
msg += "👉 Revise before exams";
addBotMessage(msg);
});
return;
}
// 😂 FUN MODE
if(text.includes("joke")){
return "😂 Why student bring ladder? To go to next level!";
}
if(text.includes("motivate")){
return "🔥 You can do it! Believe in yourself!";
}
// 🤖 DEFAULT
return "🤖 You can ask: name, email, marks, attendance, fees, timetable";
}
// ================== VOICE ==================
let isListening = false;
let recognition;

function startListening(){

    if(!('webkitSpeechRecognition' in window)){
        alert("Use Chrome browser");
        return;
    }

    // 🎤 TOGGLE LOGIC
    if(isListening){
        recognition.stop();
        isListening = false;
        alert("🎤 Mic Off");
        return;
    }

    recognition = new webkitSpeechRecognition();
    recognition.lang = "en-IN";
    recognition.start();

    isListening = true;
    alert("🎤 Mic On");

    recognition.onresult = function(e){
        let text = e.results[0][0].transcript;
        document.getElementById("userInput").value = text;
        sendMessage();
    };

    recognition.onend = function(){
        isListening = false;
    };
}
// ================== SPEAK ==================
let voices = [];

window.speechSynthesis.onvoiceschanged = () => {
    voices = speechSynthesis.getVoices();
};

function speak(text){

    let speech = new SpeechSynthesisUtterance(text);

    // 🎯 Female voice select
    let femaleVoice = voices.find(v =>
        v.name.toLowerCase().includes("female") ||
        v.name.toLowerCase().includes("zira") ||   // Windows
        v.name.toLowerCase().includes("samantha")  // Mac
    );

    if(femaleVoice){
        speech.voice = femaleVoice;
    }

    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 1.2; // soft female tone

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

function stopSpeaking(){
    window.speechSynthesis.cancel();
}
// ================== CLEAR ==================
function clearChat(){
    document.getElementById("chatBox").innerHTML = "";
    chatHistory = [];
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
}
// ================== NOTIFICATIONS ==================
function sendNotifications(){
    fetch("/get_notification")
    .then(res => res.json())
    .then(data => {
        data.forEach((n, i) => {
            setTimeout(()=>{
                addBotMessage("🔔 " + n[0]);
            }, 2000 * (i+1));
        });
    });
}
// ✅ GET NAME FROM DASHBOARD
let studentName = localStorage.getItem("studentName") || "Student";

// example use
document.getElementById("chatHeader").innerText = "Hi " + studentName + " 👋";
function goBack(){
    window.history.back();
}
let botReply = getBotReply(msg);
addMessage(botReply, "bot");