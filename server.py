
from flask import Flask, request, jsonify, render_template, redirect, session
from flask_cors import CORS
import sqlite3

def normalize(name):
    return name.strip().lower()

app = Flask(__name__, template_folder="templates")
app.secret_key = "secret123"
CORS(app)

# ---------- DATABASE ----------
def init_db():
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("""
  CREATE TABLE IF NOT EXISTS students(
    name TEXT PRIMARY KEY,
    dob TEXT,
    email TEXT,
    phone TEXT,
    department TEXT,
    section TEXT,
    year TEXT,
    join_year TEXT,
    admission_no TEXT,
    attendance INTEGER,
    internal_marks INTEGER,
    model_marks INTEGER,
    semester_marks INTEGER,
    total_percentage INTEGER,
    fees TEXT
)
""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS marks(
        name TEXT, semester INTEGER, exam_type TEXT, subject TEXT, mark INTEGER
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS library(
        name TEXT, book TEXT, issue TEXT, return_date TEXT
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS fees(
        name TEXT, amount TEXT, status TEXT
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS timetable(
        day TEXT, subject TEXT, time TEXT
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS assignment(
        name TEXT, title TEXT, due TEXT
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS notification(note TEXT)""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS placement(
        company TEXT, date TEXT
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS sports(
        sport TEXT, event TEXT, date TEXT
    )""")
    cursor.execute("""
CREATE TABLE IF NOT EXISTS info(
    type TEXT,
    content TEXT
)
""")
    cursor.execute("""
CREATE TABLE IF NOT EXISTS attendance_month(
    name TEXT,
    semester TEXT,
    month TEXT,
    percentage INTEGER
)
""")

    conn.commit()
    conn.close()


init_db()

# ---------- ROUTES ----------
@app.route("/")
def home():
    return "Server Running"

@app.route("/chatbot")
def chatbot():
    return render_template("index.html")

@app.route("/admin")
def admin():
    return render_template("admin.html")

@app.route("/dashboard/<name>")
def dashboard(name):
    return render_template("dashboard.html", student_name=name)
@app.route("/login", methods=["GET","POST"])
def login():

    if request.method == "POST":
        username = request.form["username"]
        password = request.form["password"]
        role = request.form["role"]

        session['userName'] = username
        session['role'] = role

        # ADMIN
        if role == "admin":
            if username == "admin" and password == "1234":
                return redirect("/admin")
            else:
                return render_template("login.html", error="Invalid Admin Login")

        # STUDENT
        elif role == "student":
            return redirect(f"/dashboard/{username}")

    return render_template("login.html")
# ---------- ADD STUDENT ----------
@app.route("/add_student", methods=["POST"])
def add_student():
    data = request.json
    name = normalize(data["name"])

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("""
    INSERT OR REPLACE INTO students VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    """, (
        name,
        data["dob"],
        data["email"],
        data["phone"],
        data["department"],
        data["section"],
        data["year"],
        data["join_year"],
        data["admission_no"],
        data["attendance"],
        data["internal_marks"],
        data["model_marks"],
        data["semester_marks"],
        data["total_percentage"],
        data["fees"]
    ))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Student Added"})
# ---------- COMMON FETCH ----------
@app.route("/student/<name>")
def get_student(name):
    name = normalize(name)

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM students WHERE name=?", (name,))
    d = cursor.fetchone()
    conn.close()

    if d:
        return jsonify({
            "name": d[0],
            "dob": d[1],
            "email": d[2],
            "phone": d[3],
            "department": d[4],
            "section": d[5],
            "year": d[6],
            "join_year": d[7],
            "admission_no": d[8],
            "attendance": d[9],
            "internal": d[10],
            "model": d[11],
            "semester": d[12],
            "total": d[13],
            "fees": d[14]
        })
    return jsonify({"error": "No data"})

@app.route("/get_attendance/<name>")
def get_attendance(name):
    name = normalize(name)

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("SELECT attendance FROM students WHERE name=?", (name,))
    d = cursor.fetchone()

    conn.close()

    return jsonify({"attendance": d[0] if d else 0})
# ✅ UPDATE ATTENDANCE ONLY (SAFE)
@app.route("/update_attendance", methods=["POST"])
def update_attendance():
    data = request.json
    name = normalize(data["name"])
    att = data["attendance"]

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("UPDATE students SET attendance=? WHERE name=?", (att, name))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Attendance Updated"})
@app.route("/add_month_attendance", methods=["POST"])
def add_month_attendance():
    data = request.json

    name = data["name"].lower().strip()
    semester = data["semester"]
    month = data["month"]
    percentage = int(data["percentage"])

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    # 🔥 CHECK already exists
    cursor.execute("""
    SELECT * FROM attendance_month
    WHERE name=? AND semester=? AND month=?
    """, (name, semester, month))

    existing = cursor.fetchone()

    if existing:
        # 🔥 UPDATE
        cursor.execute("""
        UPDATE attendance_month
        SET percentage=?
        WHERE name=? AND semester=? AND month=?
        """, (percentage, name, semester, month))
    else:
        # 🔥 INSERT
        cursor.execute("""
        INSERT INTO attendance_month(name, semester, month, percentage)
        VALUES(?,?,?,?)
        """, (name, semester, month, percentage))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Saved"})
@app.route("/get_month_attendance/<name>/<semester>")
def get_month_attendance(name, semester):

    name = name.lower().strip()

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("""
    SELECT month, percentage
    FROM attendance_month
    WHERE name=? AND semester=?
    """, (name, semester))

    data = cursor.fetchall()
    conn.close()

    return jsonify(data)
# ---------- MARKS ----------
@app.route("/add_marks", methods=["POST"])
def add_marks():
    d = request.json
    name = normalize(d["name"])
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()
    cursor.execute("INSERT INTO marks VALUES (?,?,?,?,?)",
                   (name, d["semester"], d["exam_type"], d["subject"], d["mark"]))
    conn.commit()
    conn.close()
    return jsonify({"msg": "Marks Added"})

@app.route("/get_marks/<name>")
def get_marks(name):
    name = normalize(name)
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()
    cursor.execute("SELECT semester, exam_type, subject, mark FROM marks WHERE name=?", (name,))
    d = cursor.fetchall()
    conn.close()
    return jsonify(d)

@app.route("/delete_mark", methods=["POST"])
def delete_mark():
    data = request.json
    name = normalize(data["name"])

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("DELETE FROM marks WHERE name=? AND subject=?", (name, data["subject"]))

    conn.commit()
    conn.close()

    return jsonify({"msg":"Deleted"})

# ---------- LIBRARY ----------
@app.route("/add_library", methods=["POST"])
def add_library():
    d = request.json
    name = normalize(d["name"])
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()
    cursor.execute("INSERT INTO library VALUES (?,?,?,?)",
                   (name, d["book"], d["issue"], d["return_date"]))
    conn.commit()
    conn.close()
    return jsonify({"msg": "Library Added"})

@app.route("/get_library/<name>")
def get_library(name):
    name = normalize(name)
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()
    cursor.execute("SELECT book, issue, return_date FROM library WHERE name=?", (name,))
    d = cursor.fetchall()
    conn.close()
    return jsonify(d)

# ---------- FEES ----------
@app.route("/add_fees", methods=["POST"])
def add_fees():
    d = request.json
    name = normalize(d["name"])
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()
    cursor.execute("INSERT INTO fees VALUES (?,?,?)",
                   (name, d["amount"], d["status"]))
    conn.commit()
    conn.close()
    return jsonify({"msg": "Fees Added"})

@app.route("/get_fees/<name>")
def get_fees(name):
    name = normalize(name)
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()
    cursor.execute("SELECT amount, status FROM fees WHERE name=?", (name,))
    d = cursor.fetchall()
    conn.close()
    return jsonify(d)

@app.route("/add_sports", methods=["POST"])
def add_sports():
    data = request.json

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("INSERT INTO sports VALUES (?,?,?)",
                   (data["sport"], data["event"], data["date"]))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Sports Added"})

@app.route("/get_sports")
def get_sports():
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM sports")
    data = cursor.fetchall()

    conn.close()
    return jsonify(data)

@app.route("/add_info", methods=["POST"])
def add_info():
    data = request.json

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("INSERT INTO info VALUES (?,?)",
                   (data["type"], data["content"]))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Info Added"})
@app.route("/get_info/<type>")
def get_info(type):

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("SELECT content FROM info WHERE type=?", (type,))
    data = cursor.fetchall()

    conn.close()

    if data:
        return jsonify({"data": data[0][0]})
    else:
        return jsonify({"data": "No Info Available"})

# ---------- EXTRA ----------

@app.route("/add_timetable", methods=["POST"])
def add_timetable():
    data = request.json

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("INSERT INTO timetable VALUES (?,?,?)",
                   (data["day"], data["subject"], data["time"]))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Timetable Added"})


@app.route("/get_timetable")
def get_timetable():
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM timetable")
    data = cursor.fetchall()

    conn.close()
    return jsonify(data)

@app.route("/add_assignment", methods=["POST"])
def add_assignment():
    data = request.json

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("INSERT INTO assignment VALUES (?,?,?)",
                   (normalize(data["name"]), data["title"], data["due"]))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Assignment Added"})


@app.route("/get_assignment/<name>")
def get_assignment(name):
    name = normalize(name)

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("SELECT title, due FROM assignment WHERE name=?", (name,))
    data = cursor.fetchall()

    conn.close()
    return jsonify(data)


@app.route("/add_notification", methods=["POST"])
def add_notification():
    data = request.json

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("INSERT INTO notification VALUES (?)", (data["note"],))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Notification Added"})


@app.route("/get_notification")
def get_notification():
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("SELECT note FROM notification")
    data = cursor.fetchall()

    conn.close()
    return jsonify(data)

@app.route("/add_placement", methods=["POST"])
def add_placement():
    data = request.json

    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("INSERT INTO placement VALUES (?,?)",
                   (data["company"], data["date"]))

    conn.commit()
    conn.close()

    return jsonify({"msg": "Placement Added"})


@app.route("/get_placement")
def get_placement():
    conn = sqlite3.connect("attendance.db")
    cursor = conn.cursor()

    cursor.execute("SELECT company, date FROM placement")
    data = cursor.fetchall()

    conn.close()
    return jsonify(data)

# ---------- RUN ----------
if __name__ == "__main__":
    app.run(debug=True)