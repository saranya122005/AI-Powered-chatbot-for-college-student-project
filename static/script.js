let chatHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];
let userName = localStorage.getItem("userName") || "Priya";
let botName = localStorage.getItem("botName") || "Zara";

document.getElementById("userInput").addEventListener("keypress", function (event) {
    if (event.key === "Enter") sendMessage();
});
// -------------------- SMART NOTIFICATIONS --------------------

const notifications = [
    { title: "Exam Reminder", message: "📅 Semester exams start from March 15." },
    { title: "Fees Reminder", message: "💰 Last date to pay fees is March 10." },
    { title: "Library Reminder", message: "📚 Return your borrowed books within 14 days." },
    { title: "Motivation", message: "💡 'Success is the sum of small efforts repeated daily.' – Robert Collier" }
];

function showNotification(notification) {
    let chatBox = document.getElementById("chatBox");

    let notifDiv = document.createElement("div");
    notifDiv.classList.add("message", "bot");
    notifDiv.style.background = "#ffeeba";

    notifDiv.innerText = `🔔 ${notification.title}: ${notification.message}`;

    chatBox.appendChild(notifDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function sendNotifications() {
    notifications.forEach((notif, index) => {
        setTimeout(() => {
            showNotification(notif);
        }, 2000 * (index + 1));
    });
}
function quickReply(type){

let chatBox = document.getElementById("chatBox");

// show user clicked button
chatBox.innerHTML += "<p><b>You:</b> " + type + "</p>";

// TIMETABLE / SYLLABUS / EVENTS / EXAM
if(type === "timetable" || type === "syllabus" || type === "events" || type === "exam"){

    fetch("http://127.0.0.1:5000/get_info/" + type)
    .then(res => res.json())
    .then(data => {
        chatBox.innerHTML += "<p><b>Bot:</b> " + data.data + "</p>";
    });

}

// ATTENDANCE (NO PROMPT — use input box)
else if(type === "attendance"){

    let name = document.getElementById("studentName").value;

    if(name === ""){
        chatBox.innerHTML += "<p><b>Bot:</b> Please enter your name below 👇</p>";
        return;
    }

    fetch("http://127.0.0.1:5000/attendance/" + name)
    .then(res => res.json())
    .then(data => {
        chatBox.innerHTML += "<p><b>Bot:</b> Attendance: " + data.attendance + "%</p>";
    });

}

// FEES (optional if added in DB later)
else if(type === "fees"){
    chatBox.innerHTML += "<p><b>Bot:</b> Please contact office for fees details.</p>";
}

// LIBRARY
else if(type === "library"){
    chatBox.innerHTML += "<p><b>Bot:</b> Library open from 9 AM to 5 PM.</p>";
}

}

function sendMessage() {

let input = document.getElementById("userInput").value.toLowerCase();
let chatBox = document.getElementById("chatBox");

chatBox.innerHTML += "<p><b>You:</b> " + input + "</p>";

if(input.includes("timetable")){
    fetchData("timetable");
}
else if(input.includes("syllabus")){
    fetchData("syllabus");
}
else if(input.includes("exam")){
    fetchData("exam");
}
else if(input.includes("event")){
    fetchData("events");
}
else if(input.includes("attendance")){

    let name = prompt("Enter your name:");

    fetch("http://127.0.0.1:5000/attendance/" + name)
    .then(res => res.json())
    .then(data => {
        chatBox.innerHTML += "<p><b>Bot:</b> Your attendance is " + data.attendance + "%</p>";
    });

}
else{
    chatBox.innerHTML += "<p><b>Bot:</b> I don't understand</p>";
}

document.getElementById("userInput").value = "";
}
function fetchData(type){

fetch("http://127.0.0.1:5000/get_info/" + type)
.then(res => res.json())
.then(data => {

let chatBox = document.getElementById("chatBox");

chatBox.innerHTML += "<p><b>Bot:</b> " + data.data + "</p>";

});
}
function addMessage(sender, text) {
    let chatBox = document.getElementById("chatBox");
    let messageDiv = document.createElement("div");
    messageDiv.classList.add("message", sender);
    messageDiv.innerText = text;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    chatHistory.push({ sender, text });
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
}

function addBotMessage(text) {
    let chatBox = document.getElementById("chatBox");
    let messageDiv = document.createElement("div");
    messageDiv.classList.add("message", "bot");

    let textSpan = document.createElement("span");
    textSpan.innerText = text;

    let speakBtn = document.createElement("button");
    speakBtn.innerHTML = "🔊";
    speakBtn.classList.add("speak-btn");
    speakBtn.onclick = function () { speak(text); };

    messageDiv.appendChild(textSpan);
    messageDiv.appendChild(speakBtn);
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function getSmartReply(text) {

    text = text.toLowerCase();
 if (text.includes("my name is")) {
        userName = text.replace("my name is", "").trim();
        localStorage.setItem("userName", userName);
        return "😊 Nice to meet you " + userName + "!";
    }

    // Greeting
    if (text.includes("hi") || text.includes("hello")) {
        if (userName) {
            return "👋 Hello " + userName + "! I am " + botName + ".";
        } else {
            return "👋 Hello! I am " + botName + ". What is your name?";
        }
    }

    // Ask name
    if (text.includes("what is my name")) {
        if (userName) {
            return "🧠 Your name is " + userName + "!";
        } else {
            return "🤔 I don't know your name yet. Tell me by saying 'My name is ___'";
        }
    }
    
    // Exams
    if (text.includes("exam") || text.includes("test"))
                return "📅 " + userName + ", semester exams start from March 15, Prepare well!";

    // Fees
    if (text.includes("fee") || text.includes("payment"))
        return "💰" + userName + ", Last date to pay fees is March 10.";

    // Attendance
    if (text.includes("attendance"))
        return "📊 " + userName + ",Minimum attendance required is 75%.";

    // Library
    if (text.includes("library") || text.includes("book"))
        return "📚 " + userName + ",Library books must be returned within 14 days.";

    // Events
    if (text.includes("event") || text.includes("fest"))
        return "🎉 " + userName + ",Upcoming: Science Fest Feb 28, Cultural Day Mar 5.";

    // Motivation
    if (text.includes("motivate") || text.includes("sad"))
        return "💡 " + userName + ",Believe in yourself. You are capable of amazing things!";

    // Time
    if (text.includes("time"))
        return "⏰" + userName + ", Current time is: " + new Date().toLocaleTimeString();

    // Date
    if (text.includes("date"))
        return "📅 " + userName + ",Today is: " + new Date().toLocaleDateString();

    

    // College Name
    if (text.includes("college name")) {
        return "🎓 My college name is Dr. MGR Janaki College of Arts and Science for Women, Chennai.";
    }
    if (text.includes("departments")) {
return "🏫 Our college departments include: Computer Science, Commerce, English, Mathematics, Psychology, Business Administration, Visual Communication and more.";
}

// Computer Science
if (text.includes("computer science")) {
return "💻 The Computer Science department offers B.Sc Computer Science, BCA and M.Sc Computer Science with programming, AI and software development training.";
}

// Commerce
if (text.includes("commerce")) {
return "📊 The Commerce department offers B.Com, B.Com Accounting & Finance and M.Com.";
}

// English
if (text.includes("english department")) {
return "📖 The English department focuses on literature, communication skills and language development.";
}
// Admission
if (text.includes("admission")) {
return "🎓 Admissions are open for UG and PG courses. Students must apply online through the college website or visit the admission office.";
}

// Eligibility
if (text.includes("eligibility")) {
return "📑 For UG courses you must complete 12th standard. For PG courses you must complete a relevant UG degree.";
}
// 🔥 11 FULL DATA COMMAND
if(text.includes("11")){

    addBotMessage("📊 Loading your full data...");

    // MARKS
    fetch("/get_marks/" + userName)
    .then(r=>r.json())
    .then(d=>{
        let msg="📊 Marks:\n";
        d.forEach(x=> msg += x[2]+" : "+x[3]+"\n");
        addBotMessage(msg);
    });

    // ATTENDANCE
    fetch("/student/" + userName)
    .then(r=>r.json())
    .then(d=>{
        addBotMessage("📅 Attendance: "+d.attendance+"%");
    });

    // LIBRARY
    fetch("/get_library/" + userName)
    .then(r=>r.json())
    .then(d=>{
        let msg="📚 Library:\n";
        d.forEach(x=> msg+=x[0]+" return:"+x[2]+"\n");
        addBotMessage(msg);
    });

    // FEES
    fetch("/get_fees/" + userName)
    .then(r=>r.json())
    .then(d=>{
        let msg="💰 Fees:\n";
        d.forEach(x=> msg+=x[0]+"-"+x[1]+"\n");
        addBotMessage(msg);
    });

    // NOTIFICATION
    fetch("/get_notification")
    .then(r=>r.json())
    .then(d=>{
        let msg="🔔 Notifications:\n";
        d.forEach(x=> msg+=x[0]+"\n");
        addBotMessage(msg);
    });

    // PLACEMENT
    fetch("/get_placement")
    .then(r=>r.json())
    .then(d=>{
        let msg="🎓 Placement:\n";
        d.forEach(x=> msg+=x[0]+"-"+x[1]+"\n");
        addBotMessage(msg);
    });

    return;
}
    // Courses
    else if (Text.includes("courses")) {
        return "The college offers courses like B.Sc Computer Science, BCA, B.Com, BBA, B.A English, B.Sc Mathematics, B.Sc Psychology, M.Com, M.Sc Computer Science and more.";
    }

    // Principal
    else if (Text.includes("principal")) {
        return "The Principal of Dr. MGR Janaki College is Dr.Latha Rajendiran (You can update with correct name).";
    }

    // Correspondent
    else if (Text.includes("correspondent")) {
        return "The Correspondent of the college is Mr.Dr.Kumar Rajendiran";
    }

    // Departments
    else if (Text.includes("departments")) {
        return "The college has departments like Computer Science, Commerce, English, Mathematics, Psychology, Business Administration and more.";
    }

    // Culturals
    else if (Text.includes("culturals")) {
        return "The college conducts grand culturals including dance, music, drama, fashion show, debate and talent competitions.";
    }

    // Events
    else if (Text.includes("events")) {
        return "The college organizes seminars, workshops, symposiums, inter-college competitions, sports day and annual day celebrations.";
    }

    else {
        return "Please ask about courses, departments, principal, events or culturals.";
    }
    // Departments
   
}


function startListening() {
    if (!('webkitSpeechRecognition' in window)) return alert("Use Chrome");
    let recognition = new webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.start();
    recognition.onresult = function (event) {
        document.getElementById("userInput").value = event.results[0][0].transcript;
        sendMessage();
    };
}

function speak(text) {
    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}

function stopSpeaking() {
    window.speechSynthesis.cancel();
}

function clearChat() {
    document.getElementById("chatBox").innerHTML = "";
    chatHistory = [];
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
}
window.onload = function() {

    // Load old messages
    chatHistory.forEach(msg => {
        addMessage(msg.sender, msg.text);
    });

    // Show notifications after 1 second
    setTimeout(() => {
        sendNotifications();
    }, 1000);
 {

    if (userName) {
        addBotMessage("👋 Welcome back " + userName + "! I am Zara.");
    } else {
        addBotMessage("👋 Hello! I am Zara. What is your name?");
    }

};
};
let speech;

function speak(text) {
    speech = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(speech);

    // Show mute button
    document.getElementById("muteBtn").style.display = "inline-block";
}

function stopSpeaking() {
    window.speechSynthesis.cancel();

    // Hide mute button
    document.getElementById("muteBtn").style.display = "none";
}
function handleSmartReply(text) {

    text = text.toLowerCase();

    // GREETING
    if (text.includes("hi") || text.includes("hello")) {
        addBotMessage("👋 Hello " + userName + "! I am " + botName);
        return;
    }

    // ATTENDANCE (API)
    if (text.includes("attendance")) {

        let name = localStorage.getItem("studentName") || document.getElementById("studentName").value;

        if (!name) {
            addBotMessage("❗ Please enter your name below");
            return;
        }

        fetch("http://127.0.0.1:5000/attendance/" + name)
        .then(res => res.json())
        .then(data => {

            if (data.attendance === "No record found") {
                addBotMessage("❌ No record found for " + name);
            } else {
                addBotMessage("📊 " + name + ", your attendance is " + data.attendance + "%");
            }

        });

        return;
    }

    // DATABASE CALLS
   if (
    text.includes("exam") ||
    text.includes("when exam") ||
    text.includes("exams") ||
    text.includes("test") ||
    text.includes("when are exams")
) {
    fetchData("exam");
    return;
}
    if (
    text.includes("timetable") ||
    text.includes("schedule") ||
    text.includes("class time")
) {
    fetchData("timetable");
    return;
}
    if (
    text.includes("attendance") ||
    text.includes("my attendance") ||
    text.includes("present")
) {
    // your existing attendance code
}
    if (text.includes("attendance")) {

    let name = localStorage.getItem("studentName") || document.getElementById("studentName").value;

    fetch("http://127.0.0.1:5000/attendance/" + name)
    .then(res => res.json())
    .then(data => {

        let result = "📊 Monthly Attendance:\n";

        data.forEach(row => {
            result += row[0] + " : " + row[1] + "%\n";
        });

        addBotMessage(result);
    });

    return;
}
    // STATIC
    if (text.includes("fees")) {
        addBotMessage("💰 Please contact office for fees details.");
        return;
    }

    if (text.includes("library")) {
        addBotMessage("📚 Library is open from 9 AM to 5 PM.");
        return;
    }

    addBotMessage("🤖 Ask about attendance, exams, timetable or events.");
}
// 📊 MARKS
if (text.includes("marks")) {
    fetchAPI("http://127.0.0.1:5000/get_marks/" + userName, (data)=>{
        let msg = "📊 Your Marks:\n";
        data.forEach(d=>{
            msg += `${d[2]}: ${d[3]} \n`;
        });
        addBotMessage(msg);
    });
    return;
}

// 📅 ATTENDANCE
if (text.includes("attendance")) {
    fetchAPI("http://127.0.0.1:5000/attendance/" + userName, (data)=>{
        addBotMessage("📅 Attendance: " + JSON.stringify(data));
    });
    return;
}

// 📢 INFO
if (text.includes("info")) {
    fetchAPI("http://127.0.0.1:5000/get_info/exam", (data)=>{
        addBotMessage("📢 Info: " + data.data);
    });
    return;
}

// 📚 LIBRARY
if (text.includes("library")) {
    fetchAPI("http://127.0.0.1:5000/get_library/" + userName, (data)=>{
        addBotMessage("📚 Library: " + JSON.stringify(data));
    });
    return;
}

// 🏆 SPORTS
if (text.includes("sports")) {
    addBotMessage("🏆 Sports data available in admin panel");
    return;
}

// 💰 FEES
if (text.includes("fees")) {
    fetchAPI("http://127.0.0.1:5000/get_fees/" + userName, (data)=>{
        addBotMessage("💰 Fees: " + JSON.stringify(data));
    });
    return;
}

// 📅 TIMETABLE
if (text.includes("timetable")) {
    fetchAPI("http://127.0.0.1:5000/get_timetable", (data)=>{
        addBotMessage("📅 Timetable: " + JSON.stringify(data));
    });
    return;
}

// 📝 ASSIGNMENT
if (text.includes("assignment")) {
    fetchAPI("http://127.0.0.1:5000/get_assignment/" + userName, (data)=>{
        addBotMessage("📝 Assignment: " + JSON.stringify(data));
    });
    return;
}

// 🔔 NOTIFICATION
if (text.includes("notification")) {
    fetchAPI("http://127.0.0.1:5000/get_notification", (data)=>{
        addBotMessage("🔔 Notifications: " + JSON.stringify(data));
    });
    return;
}

// 🎯 PLACEMENT
if (text.includes("placement")) {
    fetchAPI("http://127.0.0.1:5000/get_placement", (data)=>{
        addBotMessage("🎯 Placement: " + JSON.stringify(data));
    });
    return;
}
window.onload = function(){

fetch("http://127.0.0.1:5000/get_info/exam")
.then(res => res.json())
.then(data => {
    document.getElementById("examBox").innerText = data.data;
});

fetch("http://127.0.0.1:5000/get_info/fees")
.then(res => res.json())
.then(data => {
    document.getElementById("feesBox").innerText = data.data;
});

}
function loadStudents(){

fetch("http://127.0.0.1:5000/all")
.then(res => res.json())
.then(data => {

    let table = document.querySelector("#studentTable tbody");
    table.innerHTML = "";

    data.students.forEach(student => {

        let row = `
        <tr>
            <td>${student[0]}</td>
            <td>${student[2]}</td>
            <td>${student[3]}</td>
            <td>${student[4]}</td>
            <td>${student[5]}</td>
            <td>${student[6]}</td>
            <td>
                <button onclick="deleteStudent('${student[0]}')">Delete</button>
            </td>
        </tr>
        `;

        table.innerHTML += row;
    });

});
}
function loadStudents(){

fetch("http://127.0.0.1:5000/all")
.then(res => res.json())
.then(data => {

    let table = document.querySelector("#studentTable tbody");
    table.innerHTML = "";

    data.students.forEach(student => {

        let row = `
<tr>
    <td>${student[0]}</td>
    <td>${student[2]}</td>
    <td>${student[3]}</td>
    <td>${student[4]}</td>
    <td>${student[5]}</td>
    <td>${student[6]}</td>
    <td>
        <button onclick="editStudent('${student[0]}')">Edit</button>
        <button onclick="deleteStudent('${student[0]}')">Delete</button>
    </td>
</tr>
`;

        table.innerHTML += row;
    });

});
}
window.onload = function(){
    loadStudents();
}
function deleteStudent(name){

fetch("http://127.0.0.1:5000/delete_student/" + name)
.then(res => res.json())
.then(data => {
    alert(data.message);
    loadStudents();
});

}
function editStudent(name){

fetch("http://127.0.0.1:5000/student/" + name)
.then(res => res.json())
.then(data => {

    document.getElementById("name").value = name;
    document.getElementById("attendance").value = data.attendance;
    document.getElementById("internal").value = data.internal;
    document.getElementById("model").value = data.model;
    document.getElementById("semester").value = data.semester;
    document.getElementById("fees").value = data.fees;

});
}
function searchStudent(){

let input = document.getElementById("search").value.toLowerCase();
let rows = document.querySelectorAll("#studentTable tbody tr");

rows.forEach(row => {
    let name = row.children[0].innerText.toLowerCase();

    if(name.includes(input)){
        row.style.display = "";
    } else {
        row.style.display = "none";
    }
});

}
body: JSON.stringify({
    name: document.getElementById("name").value,
    dob: document.getElementById("dob").value,
    email: document.getElementById("email").value,
    department: document.getElementById("department").value,
    year: document.getElementById("year").value,
    attendance: document.getElementById("attendance").value,
    internal_marks: document.getElementById("internal").value,
    model_marks: document.getElementById("model").value,
    semester_marks: document.getElementById("semester").value,
    fees: document.getElementById("fees").value
})
function addMarks(){

let name = document.getElementById("m_name").value;
let semester = document.getElementById("semester").value;
let exam = document.getElementById("exam").value;

let subjects = [
    {sub: sub1.value, mark: mark1.value},
    {sub: sub2.value, mark: mark2.value},
    {sub: sub3.value, mark: mark3.value},
    {sub: sub4.value, mark: mark4.value}
];

subjects.forEach(s => {

    if(s.sub !== "" && s.mark !== ""){

        fetch("http://127.0.0.1:5000/add_marks", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
            name: name,
            semester: semester,
            exam_type: exam,
            subject: s.sub,
            mark: s.mark
        })
        });

    }

});

alert("All subjects added successfully");

}
function showMarks(){

let studentName = "{{ student_name }}";

fetch("http://127.0.0.1:5000/get_marks/" + studentName)
.then(res => res.json())
.then(data => {

    let html = "";

    for(let sem = 1; sem <= 6; sem++){

        let semData = data.filter(d => d[0] == sem);

        if(semData.length === 0) continue;

        html += `<h2>📚 Semester ${sem}</h2>`;

        ["Internal1","Internal2","Model","Semester"].forEach(type => {

            let examData = semData.filter(d => d[1] === type);

            if(examData.length > 0){

                html += `<h3>${type}</h3><ul>`;

                let total = 0;

                examData.forEach(d=>{
                    html += `<li>${d[2]} : ${d[3]}</li>`;
                    total += parseInt(d[3]);
                });

                html += `<b>Total: ${total}</b></ul>`;
            }

        });

    }

    document.getElementById("marksSection").innerHTML = html;
    document.getElementById("marksSection").style.display = "block";

});
}
// ---------------- SECTION SWITCH ----------------
function showSection(section){

let sections = [
"studentSection","marksSection","attendanceSection","infoSection",
"librarySection","sportsSection","feesSection","timetableSection",
"assignmentSection","notificationSection","placementSection"
];


sections.forEach(id=>{
    let el = document.getElementById(id);
    if(el){
        el.style.display = "none";
    }
});

// click பண்ணின section மட்டும் show
let active = document.getElementById(section + "Section");

if(active){
    active.style.display = "block";
}

}

// ---------------- STUDENT ----------------
function addStudentDetails(){
fetch("http://127.0.0.1:5000/add_student_details",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:document.getElementById("s_name").value,
regno:document.getElementById("regno").value,
dept:document.getElementById("dept").value,
year:document.getElementById("year").value,
section:document.getElementById("section").value,
shift:document.getElementById("shift").value
})
}).then(res=>res.json()).then(d=>alert(d.message));
}

// ---------------- MARKS ----------------
function addMarks(){

let name = document.getElementById("m_name").value;
let semester = document.getElementById("semester").value;
let exam = document.getElementById("exam").value;

let subjects = [
    {sub: document.getElementById("sub1").value, mark: document.getElementById("mark1").value},
    {sub: document.getElementById("sub2").value, mark: document.getElementById("mark2").value},
    {sub: document.getElementById("sub3").value, mark: document.getElementById("mark3").value},
    {sub: document.getElementById("sub4").value, mark: document.getElementById("mark4").value}
];

subjects.forEach(s=>{
    if(s.sub !== "" && s.mark !== ""){
        fetch("http://127.0.0.1:5000/add_marks",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
            name:name,
            semester:semester,
            exam_type:exam,
            subject:s.sub,
            mark:s.mark
        })
        });
    }
});

alert("Marks Added");
}

// ---------------- ATTENDANCE ----------------
function addAttendance(){

fetch("http://127.0.0.1:5000/add_student",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:document.getElementById("att_name").value,
dob:"",
email:"",
department:"",
year:"",
attendance:document.getElementById("attendance").value,
internal_marks:0,
model_marks:0,
semester_marks:0,
fees:""
})
}).then(res=>res.json()).then(d=>alert(d.message));

}

// ---------------- INFO ----------------
function addInfo(){

fetch("http://127.0.0.1:5000/add_info",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
type:document.getElementById("type").value,
content:document.getElementById("content").value
})
}).then(res=>res.json()).then(d=>alert(d.message));

}

// ---------------- LIBRARY ----------------
function addLibrary(){

fetch("http://127.0.0.1:5000/add_library",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:document.getElementById("lib_name").value,
book:document.getElementById("book").value,
issue:document.getElementById("issue").value,
return_date:document.getElementById("return").value
})
}).then(res=>res.json()).then(d=>alert(d.message));

}

// ---------------- SPORTS ----------------
function addSports(){

fetch("http://127.0.0.1:5000/add_sports",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
sport:document.getElementById("sport_name").value,
event:document.getElementById("event").value,
date:document.getElementById("date").value
})
}).then(res=>res.json()).then(d=>alert(d.message));

}

// ---------------- FEES ----------------
function addFees(){

fetch("http://127.0.0.1:5000/add_fees",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:document.getElementById("f_name").value,
amount:document.getElementById("amount").value,
status:document.getElementById("status").value
})
}).then(res=>res.json()).then(d=>alert(d.msg));

}

// ---------------- TIMETABLE ----------------
function addTimetable(){

fetch("http://127.0.0.1:5000/add_timetable",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
day:document.getElementById("day").value,
subject:document.getElementById("subject").value,
time:document.getElementById("time").value
})
}).then(res=>res.json()).then(d=>alert(d.msg));

}

// ---------------- ASSIGNMENT ----------------
function addAssignment(){

fetch("http://127.0.0.1:5000/add_assignment",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:document.getElementById("a_name").value,
title:document.getElementById("title").value,
due:document.getElementById("due").value
})
}).then(res=>res.json()).then(d=>alert(d.msg));

}

// ---------------- NOTIFICATION ----------------
function addNotification(){

fetch("http://127.0.0.1:5000/add_notification",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
note:document.getElementById("note").value
})
}).then(res=>res.json()).then(d=>alert(d.msg));

}

// ---------------- PLACEMENT ----------------
function addPlacement(){

fetch("http://127.0.0.1:5000/add_placement",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
company:document.getElementById("company").value,
date:document.getElementById("date").value
})
}).then(res=>res.json()).then(d=>alert(d.msg));

}
function fetchAPI(url, callback){
    fetch(url)
    .then(res => res.json())
    .then(data => callback(data));
}