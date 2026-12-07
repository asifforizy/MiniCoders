import {
  BookOpen,
  GitBranch,
  Layers,
  Repeat,
  Type,
  Variable,
} from "lucide-react";

import type { Lesson, LessonModule } from "./types";

export const javascriptLessons: Lesson[] = [
  {
    slug: "javascript-introduction",
    order: 1,
    module: "Getting started",
    title: "What is JavaScript?",
    summary: "Meet the language that makes every website interactive.",
    description:
      "JavaScript is the programming language of the web. It runs inside your browser, powers buttons, games and animations, and can also run on a server. In this lesson you will learn what JavaScript does and write your first program.",
    readTime: "5 min",
    icon: BookOpen,
    objectives: [
      "Explain what JavaScript is used for",
      "Print text to the console",
      "Know where JavaScript code can run",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "JavaScript is a high-level programming language. It was created by Brendan Eich in 1995 and has grown into one of the most used languages in the world. HTML gives a page its structure, CSS gives it style, and JavaScript gives it behaviour.",
      },
      {
        type: "paragraph",
        text: "JavaScript is an interpreted language: there is no separate compile step. The engine (V8 in Chrome, SpiderMonkey in Firefox) reads your code and runs it straight away. That is why you can change a line and refresh the page to see the result instantly.",
      },
      {
        type: "heading",
        text: "Your first program",
      },
      {
        type: "paragraph",
        text: "`console.log()` prints a value into the console. In a browser you open the console with `F12` or by right-clicking the page and choosing Inspect. Text inside quotes is called a string.",
      },
      {
        type: "code",
        caption: "hello.js",
        code: `console.log("Hello, MiniCoder!");
console.log("I am learning JavaScript.");`,
        output: `Hello, MiniCoder!
I am learning JavaScript.`,
      },
      {
        type: "paragraph",
        text: "Each line is a statement. JavaScript runs statements from top to bottom, and a semicolon at the end of a statement is optional but a good habit.",
      },
      {
        type: "heading",
        text: "Where JavaScript runs",
      },
      {
        type: "list",
        items: [
          "In the browser, to react to clicks, check forms and draw games",
          "On a server with Node.js, to build APIs and websites",
          "On phones and tablets through frameworks such as React Native",
          "On tiny devices, robots and even inside other programs",
        ],
      },
      {
        type: "note",
        title: "Comments",
        text: "Use // for a one-line comment and /* ... */ for a block comment. Comments are ignored by JavaScript and exist for humans.",
        tone: "tip",
      },
    ],
    keyPoints: [
      "JavaScript adds behaviour to web pages and can also run on servers.",
      "console.log() prints values so you can inspect them.",
      "Statements run from top to bottom.",
      "Strings are written inside quotes.",
    ],
    practice:
      "Write three console.log statements: your name, your school, and something you want to build one day.",
  },
  {
    slug: "javascript-variables",
    order: 2,
    module: "Getting started",
    title: "Variables and strings",
    summary: "Store values with let and const, and join text with template literals.",
    description:
      "A variable is a named box that holds a value. JavaScript gives you two ways to create one: `let` for values that change and `const` for values that stay the same. You will also learn how to join strings together.",
    readTime: "6 min",
    icon: Variable,
    objectives: [
      "Create variables with const and let",
      "Use template literals to build sentences",
      "Follow a clear naming style",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Use `const` when a value should never be reassigned, and `let` when it will change. There is an older keyword, `var`, which you will still see in old code — prefer `let` and `const` in new code.",
      },
      {
        type: "code",
        caption: "variables.js",
        code: `const school = "MiniCoders Academy";
let points = 0;

points = points + 10;

console.log(school);
console.log(points);`,
        output: `MiniCoders Academy
10`,
      },
      {
        type: "note",
        title: "const does not mean frozen",
        text: "A const variable cannot be reassigned, but if it holds an array or object you can still change what is inside it. We will meet arrays later in the course.",
        tone: "info",
      },
      {
        type: "heading",
        text: "Joining text",
      },
      {
        type: "paragraph",
        text: "The `+` operator glues strings together. Template literals with backticks are easier to read: anything inside `${ }` is replaced by its value.",
      },
      {
        type: "code",
        caption: "greeting.js",
        code: `const name = "Ava";
const age = 9;

console.log("Hello, " + name + "!");
console.log(\`\${name} is \${age} years old.\`);`,
        output: `Hello, Ava!
Ava is 9 years old.`,
      },
      {
        type: "heading",
        text: "Naming rules",
      },
      {
        type: "table",
        headers: ["Rule", "Good", "Bad"],
        rows: [
          ["Start with a letter, $ or _", "score", "1score"],
          ["No spaces", "highScore", "high score"],
          ["camelCase for variables", "playerName", "PlayerName"],
          ["Meaningful names", "totalPoints", "x"],
        ],
      },
    ],
    keyPoints: [
      "const holds a value that is never reassigned; let holds one that can change.",
      "Template literals use backticks and ${ } to insert values.",
      "The + operator joins strings and adds numbers.",
      "Use camelCase and meaningful variable names.",
    ],
    practice:
      "Create a const named playerName and a let named stars set to 0. Add 5 to stars, then print a sentence using a template literal.",
  },
  {
    slug: "javascript-data-types",
    order: 3,
    module: "Working with data",
    title: "Numbers, booleans and types",
    summary: "Learn the basic values JavaScript works with and how to check them.",
    description:
      "Every value in JavaScript has a type. Numbers, strings and booleans cover most of what beginners need, and `typeof` tells you which one you are looking at. You will also learn how to convert between types.",
    readTime: "6 min",
    icon: Type,
    objectives: [
      "Recognise the main JavaScript types",
      "Check a value with typeof",
      "Convert strings into numbers",
    ],
    blocks: [
      {
        type: "table",
        headers: ["Type", "Example", "Meaning"],
        rows: [
          ["number", "42, 3.14, -7", "Whole numbers and decimals share one type"],
          ["string", '"hello"', "Text inside quotes"],
          ["boolean", "true, false", "Yes or no values"],
          ["undefined", "undefined", "A variable with no value yet"],
          ["null", "null", "An intentionally empty value"],
        ],
      },
      {
        type: "code",
        caption: "types.js",
        code: `console.log(typeof 42);
console.log(typeof "42");
console.log(typeof true);

const nickname = null;
console.log(nickname);`,
        output: `number
string
boolean
null`,
      },
      {
        type: "note",
        title: "Watch out for NaN",
        text: "NaN means \u201cnot a number\u201d. It appears when a calculation or conversion fails, for example Number(\"abc\"). Check it with Number.isNaN(value).",
        tone: "warning",
      },
      {
        type: "heading",
        text: "Converting between types",
      },
      {
        type: "code",
        caption: "convert.js",
        code: `const typed = "25";

console.log(typed + 5);
console.log(Number(typed) + 5);
console.log(Number("abc"));
console.log(String(100) + "!");`,
        output: `255
30
NaN
100!`,
      },
      {
        type: "paragraph",
        text: "Adding a number to a string turns the number into text and glues them together. That is why `\"25\" + 5` gives `255` instead of `30`. Convert first with `Number()` when you need real maths.",
      },
    ],
    keyPoints: [
      "Numbers, strings and booleans are the everyday types.",
      "typeof tells you the type of a value.",
      "undefined means no value yet; null means empty on purpose.",
      "Number() and String() convert values; failed conversions give NaN.",
    ],
    practice:
      "Store your age as a string, convert it to a number, and print the age you will be in 5 years.",
  },
  {
    slug: "javascript-conditionals",
    order: 4,
    module: "Logic and collections",
    title: "If, else and comparisons",
    summary: "Make your program choose between different paths.",
    description:
      "Programs become useful when they can decide. In this lesson you will compare values, combine conditions with && and ||, and run different code with if, else if and else.",
    readTime: "6 min",
    icon: GitBranch,
    objectives: [
      "Compare values with === and !==",
      "Write if, else if and else branches",
      "Combine conditions with logical operators",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "A condition is any expression that produces `true` or `false`. The `if` statement runs its block only when that value is true.",
      },
      {
        type: "code",
        caption: "branch.js",
        code: `const points = 12;

if (points >= 10) {
  console.log("Great job!");
} else {
  console.log("Keep practising.");
}`,
        output: `Great job!`,
      },
      {
        type: "heading",
        text: "Comparison operators",
      },
      {
        type: "table",
        headers: ["Operator", "Meaning", "Example"],
        rows: [
          ["===", "equal value and type", "5 === 5 is true"],
          ["!==", "not equal", "5 !== 4 is true"],
          ["> / <", "greater or smaller", "9 > 5"],
          [">= / <=", "greater or equal", "5 <= 5"],
        ],
      },
      {
        type: "note",
        title: "Use === instead of ==",
        text: 'JavaScript has two equality operators. == converts types before comparing, so "5" == 5 is true, which hides bugs. Always use === and !==.',
        tone: "warning",
      },
      {
        type: "heading",
        text: "Chaining branches",
      },
      {
        type: "code",
        caption: "grade.js",
        code: `const score = 82;

if (score >= 90) {
  console.log("Gold badge");
} else if (score >= 70) {
  console.log("Silver badge");
} else if (score >= 50) {
  console.log("Bronze badge");
} else {
  console.log("Try again tomorrow");
}`,
        output: `Silver badge`,
      },
      {
        type: "paragraph",
        text: "JavaScript checks the branches from top to bottom and stops at the first one that is true. Order matters: if the 50-point check came first, a score of 82 would get a bronze badge.",
      },
      {
        type: "heading",
        text: "Combining conditions",
      },
      {
        type: "code",
        caption: "combine.js",
        code: `const age = 10;
const hasPermission = true;

if (age >= 8 && hasPermission) {
  console.log("You can join the contest");
}

if (age < 8 || hasPermission) {
  console.log("Access granted");
}

console.log(!hasPermission);`,
        output: `You can join the contest
Access granted
false`,
      },
      {
        type: "paragraph",
        text: '`&&` means both sides must be true. `||` means at least one side must be true. `!` flips a boolean. The ternary operator picks a value in one line: `const label = points > 10 ? "pro" : "new";`',
      },
    ],
    keyPoints: [
      "if runs code only when a condition is true.",
      "else if adds more checks; else is the fallback.",
      "Use === and !== instead of == and !=.",
      "&& needs both sides, || needs one side, ! flips a boolean.",
    ],
    practice:
      'Save a temperature in a variable. Print "hot" above 30, "warm" from 18 to 30, and "cold" below 18.',
  },
  {
    slug: "javascript-loops",
    order: 5,
    module: "Logic and collections",
    title: "Loops",
    summary: "Repeat work with for and while loops instead of copying code.",
    description:
      "A loop repeats a block of code. Counting, drawing, checking every item in a list: loops make all of that short and clear. You will write for loops and while loops, and learn how break and continue control them.",
    readTime: "7 min",
    icon: Repeat,
    objectives: [
      "Write a counting for loop",
      "Use while loops when the number of rounds is unknown",
      "Stop a loop early with break",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "A `for` loop has three parts inside its parentheses: a starting value, a condition, and a change made after each round. The loop keeps running while the condition stays true.",
      },
      {
        type: "code",
        caption: "count.js",
        code: `for (let i = 1; i <= 3; i++) {
  console.log("Lap " + i);
}`,
        output: `Lap 1
Lap 2
Lap 3`,
      },
      {
        type: "paragraph",
        text: "`i++` is shorthand for `i = i + 1`. The counter starts at 1, the loop runs while `i <= 3`, and stops as soon as `i` becomes 4.",
      },
      {
        type: "heading",
        text: "While loops",
      },
      {
        type: "code",
        caption: "while.js",
        code: `let energy = 3;

while (energy > 0) {
  console.log("Playing... energy " + energy);
  energy = energy - 1;
}

console.log("Game over");`,
        output: `Playing... energy 3
Playing... energy 2
Playing... energy 1
Game over`,
      },
      {
        type: "note",
        title: "Avoid infinite loops",
        text: "Something inside a while loop must move the condition towards false. If you forget to change energy, the loop never ends and the page freezes.",
        tone: "warning",
      },
      {
        type: "heading",
        text: "Accumulating a total",
      },
      {
        type: "code",
        caption: "total.js",
        code: `let total = 0;

for (let i = 1; i <= 5; i++) {
  total = total + i;
}

console.log(total);`,
        output: `15`,
      },
      {
        type: "paragraph",
        text: "A variable declared before the loop and updated inside it is called an accumulator. Adding up points, or building a string piece by piece, is extremely common.",
      },
      {
        type: "heading",
        text: "break and continue",
      },
      {
        type: "code",
        caption: "skip.js",
        code: `for (let i = 1; i <= 5; i++) {
  if (i === 2) continue;
  if (i === 4) break;
  console.log(i);
}`,
        output: `1
3`,
      },
    ],
    keyPoints: [
      "A for loop is best when you know how many times to repeat.",
      "A while loop repeats until its condition becomes false.",
      "break leaves the loop, continue skips to the next round.",
      "An accumulator collects a result across loop rounds.",
    ],
    practice:
      "Use a loop to print the 3 times table from 3 x 1 up to 3 x 5. Then print the sum of those five results.",
  },
  {
    slug: "javascript-arrays-and-objects",
    order: 6,
    module: "Logic and collections",
    title: "Arrays and objects",
    summary: "Group values into lists and records, then walk through them.",
    description:
      "Arrays hold ordered lists and objects hold named fields. Together they let you model real things like a player, a shopping cart or a set of quiz questions. This lesson shows how to create them, read them and loop over them.",
    readTime: "8 min",
    icon: Layers,
    objectives: [
      "Create arrays and read items by index",
      "Add and remove array items",
      "Store data in objects and read properties",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "An array is a list written with square brackets. Items are separated by commas, and counting starts at 0. The `length` property tells you how many items there are.",
      },
      {
        type: "code",
        caption: "arrays.js",
        code: `const badges = ["gold", "silver", "bronze"];

console.log(badges[0]);
console.log(badges.length);

badges.push("newcomer");
console.log(badges.join(", "));`,
        output: `gold
3
gold, silver, bronze, newcomer`,
      },
      {
        type: "heading",
        text: "Looping over arrays",
      },
      {
        type: "code",
        caption: "loop_arrays.js",
        code: `const scores = [12, 7, 21];

for (const score of scores) {
  console.log("Score: " + score);
}

const doubled = scores.map((score) => score * 2);
console.log(doubled);`,
        output: `Score: 12
Score: 7
Score: 21
[ 24, 14, 42 ]`,
      },
      {
        type: "note",
        title: "map, filter, forEach",
        text: "map builds a new array from each item, filter keeps only the items that pass a test, and forEach simply visits every item. They replace most manual loops over arrays.",
        tone: "tip",
      },
      {
        type: "heading",
        text: "Objects",
      },
      {
        type: "paragraph",
        text: "An object groups related values under names called keys. Use dot notation to read a key, and square brackets when the key is stored in a variable.",
      },
      {
        type: "code",
        caption: "objects.js",
        code: `const player = {
  name: "Ava",
  points: 120,
  isOnline: true,
};

console.log(player.name);
console.log(player["points"]);

player.points = player.points + 30;
console.log(player.points);`,
        output: `Ava
120
150`,
      },
      {
        type: "heading",
        text: "Arrays of objects",
      },
      {
        type: "code",
        caption: "records.js",
        code: `const team = [
  { name: "Ava", points: 120 },
  { name: "Ben", points: 90 },
];

for (const member of team) {
  console.log(member.name + ": " + member.points);
}`,
        output: `Ava: 120
Ben: 90`,
      },
      {
        type: "note",
        title: "Missing keys",
        text: "Reading a key that does not exist gives undefined instead of an error. Reading a key on something that is undefined throws a TypeError, so check a value before reaching deeper into it.",
        tone: "warning",
      },
    ],
    keyPoints: [
      "Arrays are ordered lists; indexes start at 0.",
      "push adds an item and length counts them.",
      "map and filter return new arrays instead of changing the original.",
      "Objects store values under named keys and use dot notation.",
    ],
    practice:
      "Make an array of three objects, each a book with a title and a page count. Loop over it and print a sentence for each, then print the total number of pages.",
  },
];

export const javascriptModules: LessonModule[] = [
  "Getting started",
  "Working with data",
  "Logic and collections",
];
