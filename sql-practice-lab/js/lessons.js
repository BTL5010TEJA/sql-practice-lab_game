/* Lesson content. To add a lesson, add an object to LESSONS (see README). */
const BASE = `
PRAGMA foreign_keys = ON;
CREATE TABLE departments (
  dept_id   INTEGER PRIMARY KEY,
  dept_name TEXT NOT NULL UNIQUE
);
CREATE TABLE students (
  student_id INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  city       TEXT,
  dept_id    INTEGER REFERENCES departments(dept_id),
  joined     DATE
);
CREATE TABLE courses (
  course_id INTEGER PRIMARY KEY,
  title     TEXT NOT NULL,
  credits   INTEGER CHECK (credits > 0)
);
CREATE TABLE enrollments (
  student_id INTEGER REFERENCES students(student_id),
  course_id  INTEGER REFERENCES courses(course_id),
  score      INTEGER CHECK (score BETWEEN 0 AND 100),
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO departments VALUES (1,'Computer Science'),(2,'Business Systems'),(3,'Electronics'),(4,'Mechanical');
INSERT INTO students VALUES
 (1,'Ravi','Hyderabad',1,'2023-07-10'),(2,'Priya','Bengaluru',2,'2023-07-12'),
 (3,'Arjun','Chennai',1,'2023-08-01'),(4,'Sneha','Hyderabad',3,'2024-01-15'),
 (5,'Kiran','Rajahmundry',2,'2024-02-20'),(6,'Meena','Bengaluru',1,'2024-03-05'),
 (7,'Rahul',NULL,3,'2024-06-11'),(8,'Divya','Vizag',2,'2024-07-01');
INSERT INTO courses VALUES (101,'SQL Basics',3),(102,'Python',4),(103,'Power BI',2),(104,'Data Structures',4),(105,'Cloud Fundamentals',3);
INSERT INTO enrollments VALUES
 (1,101,85),(1,102,72),(1,104,64),(2,101,90),(2,103,88),(3,101,58),(3,102,81),
 (4,102,93),(4,104,77),(5,101,69),(5,103,74),(6,101,95),(6,102,88),(6,103,79),(7,104,55);
`;
const FRIENDS = `CREATE TABLE IF NOT EXISTS friends (id INTEGER PRIMARY KEY, name TEXT, city TEXT);`;

const LESSONS = [
{id:'create',lv:'Beginner',t:'Tables and CREATE TABLE',
c:`<p>A database keeps data in <b>tables</b>, like sheets in Excel. Each <b>row</b> is one record (one friend, one student). Each <b>column</b> is one piece of information about it (name, city), and every column has a <b>data type</b>.</p>
<table class="tb"><tr><th>Type</th><th>Holds</th><th>Example</th></tr><tr><td><code>INTEGER</code></td><td>Whole numbers</td><td>42</td></tr><tr><td><code>REAL</code></td><td>Decimals</td><td>99.5</td></tr><tr><td><code>TEXT</code></td><td>Words, in single quotes</td><td>'Teja'</td></tr><tr><td><code>DATE</code></td><td>Dates as 'YYYY-MM-DD'</td><td>'2026-12-19'</td></tr></table>
<pre>CREATE TABLE table_name (
  column1 TYPE,
  column2 TYPE
);</pre>
<div class="note"><code>PRIMARY KEY</code> marks the column that uniquely identifies each row, like a roll number. You'll learn more about it in lesson 8.</div>`,
s:`CREATE TABLE friends (
  id   INTEGER PRIMARY KEY,
  name TEXT,
  city TEXT
);`,
k:[{t:'state',q:'Run the example to create the <code>friends</code> table. Scroll down and watch it appear in "Your database right now".',v:`SELECT COUNT(*) FROM sqlite_master WHERE name='friends'`,a:`CREATE TABLE friends (
  id   INTEGER PRIMARY KEY,
  name TEXT,
  city TEXT
);`},
{t:'state',q:'Create a table called <code>books</code> with three columns: <code>book_id</code> (INTEGER PRIMARY KEY), <code>title</code> (TEXT) and <code>price</code> (REAL).',v:`SELECT (SELECT COUNT(*) FROM pragma_table_info('books') WHERE name IN ('book_id','title','price'))=3`,a:`CREATE TABLE books (
  book_id INTEGER PRIMARY KEY,
  title   TEXT,
  price   REAL
);`},
{t:'state',q:'Delete the <code>books</code> table with <code>DROP TABLE</code>. (Careful: in real work this deletes the table and all its data.)',v:`SELECT COUNT(*)=0 FROM sqlite_master WHERE name='books' AND (SELECT COUNT(*) FROM sqlite_master WHERE name='friends')=1`,a:`DROP TABLE books;`}]},

{id:'insert',lv:'Beginner',t:'Adding rows with INSERT',setup:FRIENDS,
c:`<p>A new table is empty. <code>INSERT INTO</code> adds rows to it. List the columns, then give the values in the same order.</p>
<pre>INSERT INTO table_name (col1, col2)
VALUES (value1, value2);</pre>
<p>You can add many rows in one statement by separating each row with a comma:</p>
<pre>VALUES (1,'A','X'), (2,'B','Y');</pre>
<div class="note">Text goes inside <b>single quotes</b>: <code>'Teja'</code>. Numbers don't need quotes. If you leave a column out, it gets <code>NULL</code>, which means "no value".</div>`,
s:`INSERT INTO friends (id, name, city)
VALUES (1, 'Teja', 'Rajahmundry');

SELECT * FROM friends;`,
k:[{t:'state',q:'Add three more friends in <b>one</b> INSERT statement.',v:`SELECT COUNT(*)>=3 FROM friends`,a:`INSERT INTO friends (id, name, city) VALUES
 (2, 'Sai', 'Vizag'),
 (3, 'Anu', 'Hyderabad'),
 (4, 'Vamsi', 'Bengaluru');`},
{t:'state',q:'Insert a friend but leave out the city column. Look for the <i>NULL</i> in the table.',v:`SELECT COUNT(*)>0 FROM friends WHERE city IS NULL`,a:`INSERT INTO friends (id, name) VALUES (5, 'Ramya');`},
{t:'error',m:'UNIQUE constraint failed',q:'Try inserting another friend with <code>id</code> 1. The primary key won\'t allow a duplicate, so you should see a red error.',a:`INSERT INTO friends (id, name, city) VALUES (1, 'Copy', 'Delhi');`}]},

{id:'select',lv:'Beginner',t:'Reading data with SELECT',
c:`<p>From here on we use a small college database that's already loaded. Scroll down to see it:</p>
<ul><li><b>departments</b>: 4 departments</li><li><b>students</b>: 8 students, each in a department</li><li><b>courses</b>: 5 courses</li><li><b>enrollments</b>: which student took which course, and their score</li></ul>
<pre>SELECT column1, column2 FROM table_name;
SELECT * FROM table_name;          -- * means all columns
SELECT col AS new_name FROM t;     -- rename a column in the output
SELECT DISTINCT col FROM t;        -- remove duplicate values</pre>
<div class="note">The visual under the editor highlights the columns you picked in yellow. <code>--</code> starts a comment, which SQL ignores.</div>`,
s:`SELECT name, city FROM students;`,
k:[{t:'sel',q:'Show every column of the <code>courses</code> table.',a:`SELECT * FROM courses;`},
{t:'sel',q:'Show each course\'s <code>title</code> and <code>credits</code>, with credits renamed to <code>credit_points</code>.',a:`SELECT title, credits AS credit_points FROM courses;`},
{t:'sel',q:'From enrollments, show <code>score</code> and a new column <code>score + 5</code> named <code>bonus_score</code>.',a:`SELECT score, score + 5 AS bonus_score FROM enrollments;`},
{t:'sel',q:'List each city students come from, with no repeats.',a:`SELECT DISTINCT city FROM students;`}]},

{id:'where',lv:'Beginner',t:'Filtering rows with WHERE',
c:`<p><code>WHERE</code> keeps only the rows that match a condition. Think of it as a filter on the table. The visual crosses out every row that WHERE removes.</p>
<table class="tb"><tr><th>Operator</th><th>Meaning</th></tr><tr><td><code>=</code></td><td>equal</td></tr><tr><td><code>&lt;&gt;</code> or <code>!=</code></td><td>not equal</td></tr><tr><td><code>&gt; &lt; &gt;= &lt;=</code></td><td>greater or less than</td></tr><tr><td><code>AND</code></td><td>both conditions must be true</td></tr><tr><td><code>OR</code></td><td>at least one must be true</td></tr><tr><td><code>NOT</code></td><td>reverses a condition</td></tr></table>
<pre>SELECT * FROM students WHERE city = 'Hyderabad';</pre>`,
s:`SELECT * FROM enrollments WHERE score > 80;`,
k:[{t:'sel',q:'Show all students from Hyderabad.',a:`SELECT * FROM students WHERE city = 'Hyderabad';`},
{t:'sel',q:'Show enrollments in course 101 where the score is 70 or more.',a:`SELECT * FROM enrollments WHERE course_id = 101 AND score >= 70;`},
{t:'sel',q:'Show students from Bengaluru <b>or</b> Chennai.',a:`SELECT * FROM students WHERE city = 'Bengaluru' OR city = 'Chennai';`},
{t:'sel',q:'Show students who are <b>not</b> in department 1.',a:`SELECT * FROM students WHERE dept_id <> 1;`}]},

{id:'where2',lv:'Beginner',t:'IN, BETWEEN, LIKE and NULL',
c:`<p>These are shortcuts that make WHERE conditions easier to write.</p>
<pre>WHERE city IN ('Hyderabad', 'Vizag')   -- any value in the list
WHERE score BETWEEN 70 AND 85         -- includes 70 and 85
WHERE name LIKE 'R%'                  -- starts with R
WHERE name LIKE '%a'                  -- ends with a
WHERE name LIKE '_r%'                 -- 2nd letter is r
WHERE city IS NULL                    -- has no value
WHERE city IS NOT NULL</pre>
<div class="note"><b>Remember:</b> <code>= NULL</code> never works because NULL means "unknown". Always write <code>IS NULL</code>. In LIKE, <code>%</code> matches any number of characters and <code>_</code> matches exactly one.</div>`,
s:`SELECT * FROM students WHERE name LIKE 'R%';`,
k:[{t:'sel',q:'Show students whose city is Hyderabad or Vizag, using <code>IN</code>.',a:`SELECT * FROM students WHERE city IN ('Hyderabad', 'Vizag');`},
{t:'sel',q:'Show enrollments with a score between 70 and 85.',a:`SELECT * FROM enrollments WHERE score BETWEEN 70 AND 85;`},
{t:'sel',q:'Show students whose name ends with the letter a.',a:`SELECT * FROM students WHERE name LIKE '%a';`},
{t:'sel',q:'Find the student who has no city.',a:`SELECT * FROM students WHERE city IS NULL;`}]},

{id:'order',lv:'Beginner',t:'Sorting with ORDER BY and LIMIT',
c:`<p><code>ORDER BY</code> sorts the result. <code>ASC</code> means smallest first and is the default. <code>DESC</code> means largest first. <code>LIMIT n</code> keeps only the first n rows.</p>
<pre>SELECT * FROM enrollments ORDER BY score DESC LIMIT 3;
SELECT * FROM students ORDER BY city, name;  -- sort by city, then by name</pre>
<div class="note">ORDER BY runs almost last, after the rows are already chosen. That's why it can sort by column aliases you created in SELECT.</div>`,
s:`SELECT * FROM enrollments ORDER BY score DESC;`,
k:[{t:'sel',q:'Show the top 3 scores in enrollments (highest first).',a:`SELECT * FROM enrollments ORDER BY score DESC LIMIT 3;`},
{t:'sel',q:'List student names in alphabetical order.',a:`SELECT name FROM students ORDER BY name;`},
{t:'sel',q:'Show all students sorted by city, then by name within each city.',a:`SELECT * FROM students ORDER BY city, name;`}]},

{id:'update',lv:'Beginner',t:'Changing data with UPDATE and DELETE',setup:FRIENDS+`INSERT OR IGNORE INTO friends VALUES (1,'Teja','Rajahmundry'),(2,'Sai','Vizag'),(3,'Anu','Hyderabad'),(4,'Vamsi','Bengaluru');`,
c:`<p><code>UPDATE</code> changes values in rows that already exist. <code>DELETE</code> removes rows. Both use WHERE to choose which rows.</p>
<pre>UPDATE table SET column = new_value WHERE condition;
DELETE FROM table WHERE condition;</pre>
<div class="note"><b>Danger:</b> if you forget WHERE, UPDATE changes <b>every</b> row and DELETE empties the whole table. Before running either one, check your WHERE with a SELECT first. (Here you can always press Reset database.)</div>
<p>We'll practise on the <code>friends</code> table so the college data stays safe. The database panel shows changed rows in yellow and deleted rows in red.</p>`,
s:`UPDATE friends SET city = 'Chennai' WHERE id = 2;

SELECT * FROM friends;`,
k:[{t:'state',q:'Change Anu\'s city to Pune.',v:`SELECT COUNT(*)>0 FROM friends WHERE name='Anu' AND city='Pune'`,a:`UPDATE friends SET city = 'Pune' WHERE name = 'Anu';`},
{t:'state',q:'Delete Vamsi from friends.',v:`SELECT COUNT(*)=0 FROM friends WHERE name='Vamsi'`,a:`DELETE FROM friends WHERE name = 'Vamsi';`},
{t:'state',q:'Give every friend in Rajahmundry the new city name Rajamahendravaram.',v:`SELECT COUNT(*)>0 FROM friends WHERE city='Rajamahendravaram'`,a:`UPDATE friends SET city = 'Rajamahendravaram' WHERE city = 'Rajahmundry';`}]},

{id:'constraints',lv:'Intermediate',t:'Constraints: rules that protect data',setup:`CREATE TABLE IF NOT EXISTS accounts (
  acc_id INTEGER PRIMARY KEY,
  email  TEXT UNIQUE NOT NULL,
  name   TEXT NOT NULL,
  age    INTEGER CHECK (age >= 18),
  status TEXT DEFAULT 'active'
);
INSERT OR IGNORE INTO accounts (acc_id, email, name, age) VALUES (1, 'ravi@mail.com', 'Ravi', 22);`,
c:`<p>A <b>constraint</b> is a rule on a column. The database refuses any data that breaks it, so bad data never gets in. An <code>accounts</code> table has been made for you:</p>
<pre>CREATE TABLE accounts (
  acc_id INTEGER PRIMARY KEY,
  email  TEXT UNIQUE NOT NULL,
  name   TEXT NOT NULL,
  age    INTEGER CHECK (age >= 18),
  status TEXT DEFAULT 'active'
);</pre>
<table class="tb"><tr><th>Constraint</th><th>Rule</th></tr><tr><td><code>PRIMARY KEY</code></td><td>Unique and never empty. Identifies each row.</td></tr><tr><td><code>UNIQUE</code></td><td>No two rows can share the value</td></tr><tr><td><code>NOT NULL</code></td><td>The value must be given</td></tr><tr><td><code>CHECK</code></td><td>The value must pass a condition</td></tr><tr><td><code>DEFAULT</code></td><td>Used when no value is given</td></tr><tr><td><code>FOREIGN KEY</code></td><td>Must match a row in another table (next lesson)</td></tr></table>
<div class="note">In this lesson, the red errors are the goal. Each one shows a rule doing its job.</div>`,
s:`INSERT INTO accounts (acc_id, email, name, age)
VALUES (2, 'priya@mail.com', 'Priya', 21);

SELECT * FROM accounts;`,
k:[{t:'error',m:'CHECK constraint failed',q:'Insert an account with age 15. CHECK should block it.',a:`INSERT INTO accounts (acc_id, email, name, age) VALUES (3, 'kid@mail.com', 'Kid', 15);`},
{t:'error',m:'UNIQUE constraint failed',q:'Insert a new account using the email <code>ravi@mail.com</code> again.',a:`INSERT INTO accounts (acc_id, email, name, age) VALUES (4, 'ravi@mail.com', 'Ravi Two', 30);`},
{t:'error',m:'NOT NULL constraint failed',q:'Insert an account without a name.',a:`INSERT INTO accounts (acc_id, email, age) VALUES (5, 'noname@mail.com', 25);`},
{t:'state',q:'Insert a valid account without giving <code>status</code>, and see DEFAULT fill in "active".',v:`SELECT COUNT(*)>=3 FROM accounts WHERE status='active'`,a:`INSERT INTO accounts (acc_id, email, name, age) VALUES (6, 'sai@mail.com', 'Sai', 24);
SELECT * FROM accounts;`}]},

{id:'keys',lv:'Intermediate',t:'Keys and relationships',
c:`<p>Tables connect to each other through keys. A <b>foreign key</b> is a column that points to the primary key of another table. For example, <code>students.dept_id</code> points to <code>departments.dept_id</code>.</p>
<p><b>The three relationship types</b></p>
<div class="rel"><b>student</b><span>1 — 1</span><b>ID card</b></div>
<p style="font-size:14px;color:var(--sl)">One-to-one: each student has exactly one ID card.</p>
<div class="rel"><b>departments</b><span>1 — many</span><b>students</b></div>
<p style="font-size:14px;color:var(--sl)">One-to-many: one department has many students, but each student is in one department. The foreign key goes on the "many" side.</p>
<div class="rel"><b>students</b><span>many — many</span><b>courses</b></div>
<p style="font-size:14px;color:var(--sl)">Many-to-many: a student takes many courses, and a course has many students. This needs a third <b>junction table</b>, which here is <code>enrollments</code>. It holds a <code>student_id</code> and a <code>course_id</code> on each row.</p>
<div class="note">Look at the relationship pills above the tables at the bottom of the page. They come straight from the foreign keys.</div>`,
s:`SELECT * FROM students WHERE dept_id = 1;`,
k:[{t:'error',m:'FOREIGN KEY constraint failed',q:'Insert a student with <code>dept_id</code> 99. That department doesn\'t exist, so the foreign key should block it.',a:`INSERT INTO students (student_id, name, city, dept_id) VALUES (9, 'Test', 'Delhi', 99);`},
{t:'sel',q:'One-to-many: show every enrollment of student 6.',a:`SELECT * FROM enrollments WHERE student_id = 6;`},
{t:'sel',q:'Many-to-many: show every enrollment for course 102.',a:`SELECT * FROM enrollments WHERE course_id = 102;`}]},

{id:'agg',lv:'Intermediate',t:'Aggregate functions',
c:`<p>Aggregate functions squeeze many rows into <b>one</b> number.</p>
<table class="tb"><tr><th>Function</th><th>Gives</th></tr><tr><td><code>COUNT(*)</code></td><td>number of rows</td></tr><tr><td><code>COUNT(col)</code></td><td>number of non-NULL values</td></tr><tr><td><code>SUM(col)</code></td><td>total</td></tr><tr><td><code>AVG(col)</code></td><td>average</td></tr><tr><td><code>MIN(col)</code> / <code>MAX(col)</code></td><td>smallest / largest</td></tr></table>
<pre>SELECT COUNT(*), AVG(score), MAX(score) FROM enrollments;</pre>
<div class="note">Interview favourite: <code>COUNT(*)</code> counts every row, but <code>COUNT(city)</code> skips NULLs. Try both on students.</div>`,
s:`SELECT COUNT(*) AS total_students FROM students;`,
k:[{t:'sel',q:'Find the average score across all enrollments.',a:`SELECT AVG(score) FROM enrollments;`},
{t:'sel',q:'Find the highest and lowest score in one query.',a:`SELECT MAX(score), MIN(score) FROM enrollments;`},
{t:'sel',q:'Find the total credits of all courses.',a:`SELECT SUM(credits) FROM courses;`},
{t:'sel',q:'Count how many students have a city (NULLs skipped).',a:`SELECT COUNT(city) FROM students;`}]},

{id:'group',lv:'Intermediate',t:'GROUP BY',
c:`<p><code>GROUP BY</code> puts rows with the same value into buckets, then runs the aggregate on <b>each bucket</b>. The visual colours each bucket, and every colour becomes one row of the result.</p>
<pre>SELECT course_id, COUNT(*), AVG(score)
FROM enrollments
GROUP BY course_id;</pre>
<div class="note"><b>Rule:</b> every column in SELECT must be either in GROUP BY or inside an aggregate function. <code>SELECT course_id, student_id, COUNT(*) … GROUP BY course_id</code> makes no sense, because one course has many students.</div>`,
s:`SELECT course_id, COUNT(*) AS students, AVG(score) AS avg_score
FROM enrollments
GROUP BY course_id;`,
k:[{t:'sel',q:'Count how many students are in each city.',a:`SELECT city, COUNT(*) FROM students GROUP BY city;`},
{t:'sel',q:'Find each student\'s average score (from enrollments).',a:`SELECT student_id, AVG(score) FROM enrollments GROUP BY student_id;`},
{t:'sel',q:'Count students in each department.',a:`SELECT dept_id, COUNT(*) FROM students GROUP BY dept_id;`}]},

{id:'having',lv:'Intermediate',t:'HAVING vs WHERE',
c:`<p><code>HAVING</code> filters <b>groups</b> after GROUP BY. <code>WHERE</code> filters <b>rows</b> before grouping.</p>
<div class="pipe"><span class="chip on">FROM</span><span class="arr">→</span><span class="chip on">WHERE</span><span class="arr">→</span><span class="chip on">GROUP BY</span><span class="arr">→</span><span class="chip on">HAVING</span><span class="arr">→</span><span class="chip on">SELECT</span><span class="arr">→</span><span class="chip on">ORDER BY</span><span class="arr">→</span><span class="chip on">LIMIT</span></div>
<p style="margin-top:10px">This is the order SQL actually runs a query, and it's a very common interview question. Because WHERE runs before grouping, you can't write <code>WHERE AVG(score) &gt; 80</code>. Use HAVING for that.</p>
<pre>SELECT student_id, AVG(score)
FROM enrollments
WHERE score >= 60          -- drop single low scores first
GROUP BY student_id
HAVING AVG(score) > 80;    -- then keep strong students</pre>`,
s:`SELECT student_id, AVG(score) AS avg_score
FROM enrollments
GROUP BY student_id
HAVING AVG(score) > 80;`,
k:[{t:'sel',q:'Show courses with more than 3 enrollments.',a:`SELECT course_id, COUNT(*) FROM enrollments GROUP BY course_id HAVING COUNT(*) > 3;`},
{t:'sel',q:'Ignore scores below 60, then show students whose average of the remaining scores is above 80.',a:`SELECT student_id, AVG(score) FROM enrollments WHERE score >= 60 GROUP BY student_id HAVING AVG(score) > 80;`},
{t:'sel',q:'Show cities that have 2 or more students.',a:`SELECT city, COUNT(*) FROM students GROUP BY city HAVING COUNT(*) >= 2;`}]},

{id:'inner',lv:'Intermediate',t:'INNER JOIN',
c:`<p>A <b>JOIN</b> combines rows from two tables by matching a column. <code>INNER JOIN</code> keeps only the rows that find a match on <b>both</b> sides.</p>
<pre>SELECT s.name, d.dept_name
FROM students s
INNER JOIN departments d ON s.dept_id = d.dept_id;</pre>
<p><code>s</code> and <code>d</code> are <b>aliases</b>, short nicknames for the tables. <code>s.name</code> means "the name column of students". The visual colours matching keys the same on both sides, and rows without a partner get dropped.</p>
<div class="note">You can write just <code>JOIN</code>, which means INNER JOIN. To join three tables, add another <code>JOIN … ON …</code> line.</div>`,
s:`SELECT s.name, d.dept_name
FROM students s
INNER JOIN departments d ON s.dept_id = d.dept_id;`,
k:[{t:'sel',q:'Show each student\'s name with their course_id and score.',a:`SELECT s.name, e.course_id, e.score
FROM students s
JOIN enrollments e ON s.student_id = e.student_id;`},
{t:'sel',q:'Show each course title with every score in it.',a:`SELECT c.title, e.score
FROM enrollments e
JOIN courses c ON e.course_id = c.course_id;`},
{t:'sel',q:'Join three tables: show student name, course title and score.',a:`SELECT s.name, c.title, e.score
FROM students s
JOIN enrollments e ON s.student_id = e.student_id
JOIN courses c ON e.course_id = c.course_id;`}]},

{id:'left',lv:'Intermediate',t:'LEFT JOIN and finding missing data',
c:`<p><code>LEFT JOIN</code> keeps <b>every row of the left table</b>, even with no match. Where there's no match, the right-side columns are filled with NULL.</p>
<pre>SELECT s.name, e.course_id
FROM students s
LEFT JOIN enrollments e ON s.student_id = e.student_id;</pre>
<p>A very common interview task is <b>"find records with no match"</b>: LEFT JOIN, then keep only the rows where the right side is NULL.</p>
<pre>… WHERE e.student_id IS NULL;</pre>
<table class="tb"><tr><th>Join</th><th>Keeps</th></tr><tr><td>INNER</td><td>matches only</td></tr><tr><td>LEFT</td><td>all left rows + matches</td></tr><tr><td>RIGHT</td><td>all right rows + matches</td></tr><tr><td>FULL</td><td>everything from both</td></tr></table>`,
s:`SELECT s.name, e.course_id, e.score
FROM students s
LEFT JOIN enrollments e ON s.student_id = e.student_id;`,
k:[{t:'sel',q:'Find students who have not enrolled in any course.',a:`SELECT s.name
FROM students s
LEFT JOIN enrollments e ON s.student_id = e.student_id
WHERE e.student_id IS NULL;`},
{t:'sel',q:'Find departments with no students.',a:`SELECT d.dept_name
FROM departments d
LEFT JOIN students s ON d.dept_id = s.dept_id
WHERE s.student_id IS NULL;`},
{t:'sel',q:'Find courses nobody has taken.',a:`SELECT c.title
FROM courses c
LEFT JOIN enrollments e ON c.course_id = e.course_id
WHERE e.course_id IS NULL;`},
{t:'sel',q:'Show every student\'s name and how many courses they took, including 0.',a:`SELECT s.name, COUNT(e.course_id)
FROM students s
LEFT JOIN enrollments e ON s.student_id = e.student_id
GROUP BY s.student_id, s.name;`}]},

{id:'sub',lv:'Intermediate',t:'Subqueries',
c:`<p>A <b>subquery</b> is a query inside another query, in brackets. The inner one runs first and its answer is used by the outer one.</p>
<pre>-- scores above the overall average
SELECT * FROM enrollments
WHERE score > (SELECT AVG(score) FROM enrollments);

-- students who took course 103
SELECT name FROM students
WHERE student_id IN (SELECT student_id FROM enrollments WHERE course_id = 103);</pre>
<div class="note">A subquery that returns one value works with <code>=</code>, <code>&gt;</code> and so on. One that returns a list works with <code>IN</code> or <code>NOT IN</code>.</div>`,
s:`SELECT * FROM enrollments
WHERE score > (SELECT AVG(score) FROM enrollments);`,
k:[{t:'sel',q:'Using <code>IN</code> and a subquery, show the names of students who took course 103.',a:`SELECT name FROM students
WHERE student_id IN (SELECT student_id FROM enrollments WHERE course_id = 103);`},
{t:'sel',q:'Using <code>NOT IN</code>, show students who never enrolled.',a:`SELECT name FROM students
WHERE student_id NOT IN (SELECT student_id FROM enrollments);`},
{t:'sel',q:'Show the enrollment row(s) with the highest score.',a:`SELECT * FROM enrollments
WHERE score = (SELECT MAX(score) FROM enrollments);`},
{t:'sel',q:'Show students who are in the "Business Systems" department, without using JOIN.',a:`SELECT * FROM students
WHERE dept_id = (SELECT dept_id FROM departments WHERE dept_name = 'Business Systems');`}]},

{id:'norm',lv:'Advanced',t:'Normalization: fixing a messy table',setup:`CREATE TABLE IF NOT EXISTS orders_raw (
  order_id INTEGER PRIMARY KEY, customer_name TEXT, customer_city TEXT,
  product TEXT, price REAL, qty INTEGER
);
INSERT OR IGNORE INTO orders_raw VALUES
 (1,'Anil','Pune','Keyboard',800,2),(2,'Anil','Pune','Mouse',400,1),
 (3,'Bhavna','Delhi','Keyboard',800,1),(4,'Chetan','Pune','Monitor',9000,1),
 (5,'Bhavna','Delhi','Mouse',400,3);`,
c:`<p><code>orders_raw</code> stores everything in one table. "Anil, Pune" and the Keyboard price appear again and again. If Anil moves, you'd have to change several rows, and missing one leaves the data contradicting itself. <b>Normalization</b> fixes this by splitting the data into tables so every fact lives in one place.</p>
<ul><li><b>1NF:</b> one value per cell, and every row is unique</li><li><b>2NF:</b> every column depends on the whole primary key</li><li><b>3NF:</b> no column depends on another non-key column (customer_city depends on the customer, not on the order)</li></ul>
<p><b>Your goal:</b> split it into <code>customers</code>, <code>products</code> and <code>orders</code>. <code>INSERT … SELECT</code> copies rows from a query into a table:</p>
<pre>INSERT INTO new_table (a, b)
SELECT DISTINCT x, y FROM old_table;</pre>`,
s:`SELECT * FROM orders_raw;`,
k:[{t:'state',q:'Create <code>customers</code> (customer_id INTEGER PRIMARY KEY, name, city) and fill it with each distinct customer from orders_raw. You should get 3 rows.',v:`SELECT COUNT(*)=3 FROM customers`,a:`CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers (name, city)
SELECT DISTINCT customer_name, customer_city FROM orders_raw;
SELECT * FROM customers;`},
{t:'state',q:'Do the same for <code>products</code> (product_id, product, price). You should get 3 rows.',v:`SELECT COUNT(*)=3 FROM products`,a:`CREATE TABLE products (product_id INTEGER PRIMARY KEY, product TEXT, price REAL);
INSERT INTO products (product, price)
SELECT DISTINCT product, price FROM orders_raw;
SELECT * FROM products;`},
{t:'state',q:'Create <code>orders</code> (order_id, customer_id, product_id, qty) with foreign keys, filled by joining orders_raw to your two new tables. You should get 5 rows.',v:`SELECT COUNT(*)=5 FROM orders`,a:`CREATE TABLE orders (
  order_id    INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(customer_id),
  product_id  INTEGER REFERENCES products(product_id),
  qty         INTEGER
);
INSERT INTO orders
SELECT r.order_id, c.customer_id, p.product_id, r.qty
FROM orders_raw r
JOIN customers c ON c.name = r.customer_name
JOIN products  p ON p.product = r.product;
SELECT * FROM orders;`}]},

{id:'case',lv:'Advanced',t:'CASE: if-else inside SQL',
c:`<p><code>CASE</code> works like if / else if / else. It returns a value for each row based on conditions, checked top to bottom.</p>
<pre>CASE
  WHEN condition1 THEN result1
  WHEN condition2 THEN result2
  ELSE default_result
END</pre>
<div class="note">A powerful trick is <code>SUM(CASE WHEN … THEN 1 ELSE 0 END)</code>, which counts only the rows that meet a condition. Data analysts use it all the time to build report columns.</div>`,
s:`SELECT student_id, course_id, score,
  CASE
    WHEN score >= 90 THEN 'A'
    WHEN score >= 75 THEN 'B'
    WHEN score >= 60 THEN 'C'
    ELSE 'Fail'
  END AS grade
FROM enrollments;`,
k:[{t:'sel',q:'Show each course title and a column <code>load</code> that says "Heavy" if credits are 4 or more, otherwise "Light".',a:`SELECT title, CASE WHEN credits >= 4 THEN 'Heavy' ELSE 'Light' END AS load
FROM courses;`},
{t:'sel',q:'In one row, count how many enrollments passed (score 60 or more) and how many failed.',a:`SELECT
  SUM(CASE WHEN score >= 60 THEN 1 ELSE 0 END) AS passed,
  SUM(CASE WHEN score <  60 THEN 1 ELSE 0 END) AS failed
FROM enrollments;`}]},

{id:'win1',lv:'Advanced',t:'Window functions: ROW_NUMBER and RANK',
c:`<p>A <b>window function</b> calculates across related rows but, unlike GROUP BY, it <b>keeps every row</b>. You can see each row next to its rank or its group's average.</p>
<pre>function() OVER (PARTITION BY col ORDER BY col)</pre>
<ul><li><code>PARTITION BY</code> splits rows into groups. It's like GROUP BY, but nothing is squashed.</li><li><code>ORDER BY</code> inside OVER sets the order for ranking.</li></ul>
<table class="tb"><tr><th>Function</th><th>Scores 95, 90, 90, 85 →</th></tr><tr><td><code>ROW_NUMBER()</code></td><td>1, 2, 3, 4 (always unique)</td></tr><tr><td><code>RANK()</code></td><td>1, 2, 2, 4 (skips after ties)</td></tr><tr><td><code>DENSE_RANK()</code></td><td>1, 2, 2, 3 (no gaps)</td></tr></table>`,
s:`SELECT student_id, course_id, score,
  RANK() OVER (ORDER BY score DESC) AS overall_rank
FROM enrollments;`,
k:[{t:'sel',q:'Rank students <b>within each course</b> by score (highest = 1). Show course_id, student_id, score and the rank.',a:`SELECT course_id, student_id, score,
  RANK() OVER (PARTITION BY course_id ORDER BY score DESC) AS rnk
FROM enrollments;`},
{t:'sel',q:'Show only the top scorer of each course. Hint: ROW_NUMBER in a subquery, then keep rn = 1.',a:`SELECT * FROM (
  SELECT course_id, student_id, score,
    ROW_NUMBER() OVER (PARTITION BY course_id ORDER BY score DESC) AS rn
  FROM enrollments
) WHERE rn = 1;`},
{t:'sel',q:'Show every enrollment next to its course\'s average score.',a:`SELECT student_id, course_id, score,
  AVG(score) OVER (PARTITION BY course_id) AS course_avg
FROM enrollments;`}]},

{id:'win2',lv:'Advanced',t:'LAG, LEAD and running totals',
c:`<p>More window functions that analysts use every day:</p>
<ul><li><code>LAG(col)</code> gets the value from the <b>previous</b> row, and <code>LEAD(col)</code> from the next row. Use them for "change since last month".</li><li><code>SUM(col) OVER (ORDER BY …)</code> gives a <b>running total</b>.</li></ul>
<pre>SELECT month, sales,
  sales - LAG(sales) OVER (ORDER BY month) AS change
FROM monthly_sales;</pre>`,
s:`SELECT student_id, name, joined,
  COUNT(*) OVER (ORDER BY joined) AS students_so_far
FROM students;`,
k:[{t:'sel',q:'Show each student\'s name, join date, and the join date of the student who joined just before them.',a:`SELECT name, joined,
  LAG(joined) OVER (ORDER BY joined) AS prev_joined
FROM students;`},
{t:'sel',q:'Show courses by course_id with a running total of credits.',a:`SELECT course_id, credits,
  SUM(credits) OVER (ORDER BY course_id) AS running_total
FROM courses;`},
{t:'sel',q:'Show each student\'s name and the name of the next student to join.',a:`SELECT name, joined,
  LEAD(name) OVER (ORDER BY joined) AS next_student
FROM students;`}]},

{id:'cte',lv:'Advanced',t:'CTEs with WITH',
c:`<p>A <b>CTE</b> (Common Table Expression) gives a subquery a name at the top of your query. The query reads like steps and stays easier to follow than nested brackets.</p>
<pre>WITH step1 AS (
  SELECT …
),
step2 AS (
  SELECT … FROM step1
)
SELECT * FROM step2;</pre>
<div class="note">Interview tip: when a query gets complex, say "I'll break this into CTEs". It shows you write readable SQL.</div>`,
s:`WITH avg_scores AS (
  SELECT student_id, AVG(score) AS avg_score
  FROM enrollments
  GROUP BY student_id
)
SELECT s.name, a.avg_score
FROM avg_scores a
JOIN students s ON s.student_id = a.student_id;`,
k:[{t:'sel',q:'Using a CTE that counts enrollments per course, show the title and count of courses with 4 or more enrollments.',a:`WITH cc AS (
  SELECT course_id, COUNT(*) AS n
  FROM enrollments
  GROUP BY course_id
)
SELECT c.title, cc.n
FROM cc
JOIN courses c ON c.course_id = cc.course_id
WHERE cc.n >= 4;`},
{t:'sel',q:'Using a CTE for each student\'s average, show names of students whose average is above the overall average score.',a:`WITH sa AS (
  SELECT student_id, AVG(score) AS a
  FROM enrollments
  GROUP BY student_id
)
SELECT s.name
FROM sa
JOIN students s ON s.student_id = sa.student_id
WHERE sa.a > (SELECT AVG(score) FROM enrollments);`}]},

{id:'index',lv:'Advanced',t:'Indexes and fast queries',setup:`CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY, user_id INTEGER, action TEXT, ms INTEGER);
INSERT INTO logs (user_id, action, ms)
SELECT abs(random() % 5000),
       CASE abs(random() % 3) WHEN 0 THEN 'login' WHEN 1 THEN 'view' ELSE 'buy' END,
       abs(random() % 900)
FROM (WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 100000) SELECT x FROM n)
WHERE (SELECT COUNT(*) FROM logs) = 0;`,
c:`<p>The <code>logs</code> table has <b>100,000 rows</b>. Without an index, finding one user means reading every row (a <b>full table scan</b>). An <b>index</b> is like the index at the back of a book: the database jumps straight to the right rows.</p>
<pre>CREATE INDEX idx_logs_user ON logs(user_id);</pre>
<p><code>EXPLAIN QUERY PLAN</code> shows how the database will run a query. <b>SCAN</b> means it reads everything, which is slow. <b>SEARCH … USING INDEX</b> means it jumps to the rows, which is fast. Watch the run time shown above the result.</p>
<div class="note"><b>Speed tips:</b> index columns you use in WHERE, JOIN and ORDER BY. Select only the columns you need instead of <code>*</code>. Filter early. Don't wrap an indexed column in a function, because <code>WHERE abs(user_id) = 42</code> can't use the index. And don't index everything, since each index slows down INSERT and UPDATE.</div>`,
s:`EXPLAIN QUERY PLAN
SELECT * FROM logs WHERE user_id = 42;`,
k:[{t:'sel',q:'Run <code>SELECT COUNT(*) FROM logs WHERE user_id = 42;</code> and note the time.',a:`SELECT COUNT(*) FROM logs WHERE user_id = 42;`},
{t:'state',q:'Create an index on <code>logs(user_id)</code>.',v:`SELECT COUNT(*)>0 FROM sqlite_master WHERE type='index' AND tbl_name='logs' AND sql LIKE '%user_id%'`,a:`CREATE INDEX idx_logs_user ON logs(user_id);`},
{t:'sel',q:'Run <code>EXPLAIN QUERY PLAN</code> on the same query again. It should now say SEARCH … USING INDEX. Then run the plain count and compare the time.',a:`EXPLAIN QUERY PLAN
SELECT COUNT(*) FROM logs WHERE user_id = 42;`}]}
];
