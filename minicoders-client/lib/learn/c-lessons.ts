import {
  BookOpen,
  Calculator,
  GitBranch,
  List,
  Repeat,
  Variable,
} from "lucide-react";

import type { Lesson, LessonModule } from "./types";

export const cLessons: Lesson[] = [
  {
    slug: "c-introduction",
    order: 1,
    module: "Getting started",
    title: "What is C?",
    summary: "Meet the small, fast language that powers operating systems.",
    description:
      "C is one of the oldest and most influential programming languages. It is small, fast, and close to the machine, which is why operating systems, game engines and tiny devices are written in it. In this lesson you will learn how a C program is built and write your first one.",
    readTime: "5 min",
    icon: BookOpen,
    objectives: [
      "Explain what makes C different from Python or JavaScript",
      "Name the parts of a minimal C program",
      "Understand the compile-and-run cycle",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "C was created by Dennis Ritchie in 1972 at Bell Labs. It is a compiled language: you write a source file, a compiler turns it into a machine-code program, and then you run that program. The compiler catches many mistakes before the program ever starts.",
      },
      {
        type: "heading",
        text: "Your first program",
      },
      {
        type: "code",
        caption: "hello.c",
        code: `#include <stdio.h>

int main(void) {
    printf("Hello, MiniCoder!\\n");
    return 0;
}`,
        output: `Hello, MiniCoder!`,
      },
      {
        type: "list",
        items: [
          "`#include <stdio.h>` brings in the standard input and output library",
          "`int main(void)` is the function where every C program starts",
          "`printf` prints text to the terminal",
          "`\\n` moves to a new line",
          "`return 0;` tells the system the program finished successfully",
        ],
      },
      {
        type: "heading",
        text: "Building and running",
      },
      {
        type: "code",
        caption: "terminal",
        code: `gcc hello.c -o hello
./hello`,
        output: `Hello, MiniCoder!`,
      },
      {
        type: "paragraph",
        text: "The first line compiles `hello.c` and writes a program called `hello`. The second line runs it. Change the source, compile again, run again. That loop is how every C project works.",
      },
      {
        type: "note",
        title: "Every statement ends with a semicolon",
        text: "C needs a semicolon after each statement. Forget one and the compiler will stop with an error pointing near that line.",
        tone: "warning",
      },
    ],
    keyPoints: [
      "C is a compiled, low-level language used for systems and fast software.",
      "Execution starts in main().",
      "printf comes from the stdio.h header.",
      "You compile first, then run the produced program.",
    ],
    practice:
      "Write a program that prints your name on one line and your favourite game on the next. Compile it and run it.",
  },
  {
    slug: "c-variables-and-types",
    order: 2,
    module: "Getting started",
    title: "Variables and data types",
    summary: "Store numbers, characters and text in typed variables.",
    description:
      "In C every variable has a fixed type that you must state. That is a little more work than in Python, but it tells the computer exactly how much memory to use and makes programs fast and predictable.",
    readTime: "6 min",
    icon: Variable,
    objectives: [
      "Declare int, float, double and char variables",
      "Print each type with the right format specifier",
      "Understand that C variables must be declared before use",
    ],
    blocks: [
      {
        type: "table",
        headers: ["Type", "Holds", "Example", "Specifier"],
        rows: [
          ["int", "whole numbers", "42, -7", "%d"],
          ["float", "decimals (about 7 digits)", "3.14", "%f"],
          ["double", "decimals (about 15 digits)", "3.14159265", "%lf"],
          ["char", "one character", "'A'", "%c"],
        ],
      },
      {
        type: "code",
        caption: "variables.c",
        code: `#include <stdio.h>

int main(void) {
    int points = 42;
    float height = 1.42f;
    char grade = 'A';

    printf("Points: %d\\n", points);
    printf("Height: %.2f\\n", height);
    printf("Grade: %c\\n", grade);

    return 0;
}`,
        output: `Points: 42
Height: 1.42
Grade: A`,
      },
      {
        type: "paragraph",
        text: "The format specifier in the string must match the type of the value you pass. `%d` expects an `int`, `%f` expects a `float` or `double`, and `%c` expects a `char`. `%.2f` prints two digits after the decimal point.",
      },
      {
        type: "note",
        title: "Declare before you use",
        text: "C reads your file from top to bottom. A variable must be declared before the line that uses it, and inside the block where it is needed.",
        tone: "info",
      },
      {
        type: "heading",
        text: "Constants and characters",
      },
      {
        type: "code",
        caption: "character.c",
        code: `#include <stdio.h>

int main(void) {
    const int LIVES = 3;
    char letter = 'C';

    printf("Lives left: %d\\n", LIVES);
    printf("The letter %c has code %d\\n", letter, letter);

    return 0;
}`,
        output: `Lives left: 3
The letter C has code 67`,
      },
      {
        type: "paragraph",
        text: "`const` marks a value that must never change. A `char` is really a small number, so printing it with `%d` shows its character code.",
      },
    ],
    keyPoints: [
      "C variables have a fixed type that you declare.",
      "int, float, double and char cover most beginner needs.",
      "Match the format specifier to the type: %d, %f, %c.",
      "const marks a value that must not change.",
    ],
    practice:
      "Create one variable of each of the four basic types and print them all in a single short report.",
  },
  {
    slug: "c-input-and-operators",
    order: 3,
    module: "Working with data",
    title: "Input and arithmetic",
    summary: "Read numbers from the keyboard and do maths with them.",
    description:
      "A program that only prints fixed text is not very interactive. With scanf you can read a value typed by the user, store it in a variable, and then calculate with it using C's arithmetic operators.",
    readTime: "6 min",
    icon: Calculator,
    objectives: [
      "Read a number with scanf",
      "Use +, -, *, / and % correctly",
      "Predict the result of integer division",
    ],
    blocks: [
      {
        type: "code",
        caption: "age.c",
        code: `#include <stdio.h>

int main(void) {
    int age = 0;

    printf("How old are you? ");
    scanf("%d", &age);

    printf("Next year you will be %d\\n", age + 1);

    return 0;
}`,
        output: `How old are you? 9
Next year you will be 10`,
      },
      {
        type: "note",
        title: "Why the & before age",
        text: "scanf must know where to store the value, so you give it the address of the variable with &. Forgetting the & is one of the most common C mistakes.",
        tone: "warning",
      },
      {
        type: "heading",
        text: "Arithmetic operators",
      },
      {
        type: "table",
        headers: ["Operator", "Meaning", "Example result"],
        rows: [
          ["+", "add", "7 + 2 = 9"],
          ["-", "subtract", "7 - 2 = 5"],
          ["*", "multiply", "7 * 2 = 14"],
          ["/", "divide", "7 / 2 = 3"],
          ["%", "remainder", "7 % 2 = 1"],
        ],
      },
      {
        type: "code",
        caption: "maths.c",
        code: `#include <stdio.h>

int main(void) {
    int a = 7;
    int b = 2;

    printf("Sum: %d\\n", a + b);
    printf("Integer division: %d\\n", a / b);
    printf("Decimal division: %.2f\\n", (float) a / b);
    printf("Remainder: %d\\n", a % b);

    return 0;
}`,
        output: `Sum: 9
Integer division: 3
Decimal division: 3.50
Remainder: 1`,
      },
      {
        type: "paragraph",
        text: "Dividing two `int` values throws away the fraction. Writing `(float) a` converts `a` to a decimal before the division, which is called a cast. The `%` operator gives the remainder and works only with whole numbers.",
      },
      {
        type: "heading",
        text: "Shortcuts",
      },
      {
        type: "code",
        caption: "shortcuts.c",
        code: `#include <stdio.h>

int main(void) {
    int points = 10;

    points += 5;
    points++;

    printf("%d\\n", points);

    return 0;
}`,
        output: `16`,
      },
    ],
    keyPoints: [
      "scanf reads input into a variable and needs the & address.",
      "Integer division cuts off the fraction.",
      "Casting to float keeps the decimal part.",
      "% gives the remainder of a division.",
    ],
    practice:
      "Ask the user for two whole numbers and print their sum, difference, product, quotient and remainder on separate lines.",
  },
  {
    slug: "c-conditionals",
    order: 4,
    module: "Logic and collections",
    title: "Conditionals and switch",
    summary: "Let your C program take different paths.",
    description:
      "C decides with if, else if and else, and it offers switch for choosing between many fixed options. You will also meet the comparison and logical operators that make conditions possible.",
    readTime: "6 min",
    icon: GitBranch,
    objectives: [
      "Write if, else if and else blocks",
      "Combine conditions with && and ||",
      "Choose between cases with switch",
    ],
    blocks: [
      {
        type: "code",
        caption: "branch.c",
        code: `#include <stdio.h>

int main(void) {
    int points = 12;

    if (points >= 10) {
        printf("Great job!\\n");
    } else {
        printf("Keep practising.\\n");
    }

    return 0;
}`,
        output: `Great job!`,
      },
      {
        type: "table",
        headers: ["Operator", "Meaning"],
        rows: [
          ["==", "equal"],
          ["!=", "not equal"],
          [">  /  <", "greater / smaller"],
          [">= / <=", "greater or equal / smaller or equal"],
          ["&&", "and (both true)"],
          ["||", "or (one true)"],
          ["!", "not"],
        ],
      },
      {
        type: "note",
        title: "= is not ==",
        text: "A single = assigns a value; == compares two values. Writing if (points = 10) assigns instead of comparing, and C will usually let it through.",
        tone: "warning",
      },
      {
        type: "heading",
        text: "Chaining branches",
      },
      {
        type: "code",
        caption: "grade.c",
        code: `#include <stdio.h>

int main(void) {
    int score = 82;

    if (score >= 90) {
        printf("Gold badge\\n");
    } else if (score >= 70) {
        printf("Silver badge\\n");
    } else {
        printf("Bronze badge\\n");
    }

    return 0;
}`,
        output: `Silver badge`,
      },
      {
        type: "heading",
        text: "switch",
      },
      {
        type: "paragraph",
        text: "When one whole number or character can take a handful of fixed values, `switch` reads better than a long chain of else ifs. Do not forget `break` at the end of each case, otherwise execution falls into the next case.",
      },
      {
        type: "code",
        caption: "menu.c",
        code: `#include <stdio.h>

int main(void) {
    int choice = 2;

    switch (choice) {
        case 1:
            printf("Play a game\\n");
            break;
        case 2:
            printf("Practice problems\\n");
            break;
        default:
            printf("Unknown option\\n");
            break;
    }

    return 0;
}`,
        output: `Practice problems`,
      },
    ],
    keyPoints: [
      "if runs a block only when its condition is true.",
      "else if adds more checks; else is the fallback.",
      "Use == to compare and = to assign.",
      "switch picks a case and needs break to stop.",
    ],
    practice:
      "Read a number from 1 to 7 and print the matching day name with a switch statement.",
  },
  {
    slug: "c-loops",
    order: 5,
    module: "Logic and collections",
    title: "Loops",
    summary: "Repeat work with for, while and do-while loops.",
    description:
      "Loops are how programs do repetitive work: counting, drawing patterns, walking through arrays. C gives you for, while and do-while, plus break and continue to control them.",
    readTime: "7 min",
    icon: Repeat,
    objectives: [
      "Write a counting for loop",
      "Use while and do-while loops",
      "Control loops with break and continue",
    ],
    blocks: [
      {
        type: "code",
        caption: "count.c",
        code: `#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 3; i++) {
        printf("Lap %d\\n", i);
    }

    return 0;
}`,
        output: `Lap 1
Lap 2
Lap 3`,
      },
      {
        type: "paragraph",
        text: "The for loop has three parts: `int i = 1` sets the start, `i <= 3` is the condition, and `i++` runs after each round. In C you can declare the counter inside the for statement, and its scope ends with the loop.",
      },
      {
        type: "heading",
        text: "while and do-while",
      },
      {
        type: "code",
        caption: "while.c",
        code: `#include <stdio.h>

int main(void) {
    int energy = 3;

    while (energy > 0) {
        printf("Playing... energy %d\\n", energy);
        energy--;
    }

    int tries = 0;

    do {
        printf("Try %d\\n", tries);
        tries++;
    } while (tries < 2);

    return 0;
}`,
        output: `Playing... energy 3
Playing... energy 2
Playing... energy 1
Try 0
Try 1`,
      },
      {
        type: "note",
        title: "while versus do-while",
        text: "A while loop checks its condition before the first round, so it may run zero times. A do-while loop runs the body first and checks afterwards, so it always runs at least once.",
        tone: "info",
      },
      {
        type: "heading",
        text: "Totals and stopping",
      },
      {
        type: "code",
        caption: "total.c",
        code: `#include <stdio.h>

int main(void) {
    int total = 0;

    for (int i = 1; i <= 5; i++) {
        if (i == 2) continue;
        if (i == 4) break;
        total += i;
    }

    printf("Total: %d\\n", total);

    return 0;
}`,
        output: `Total: 4`,
      },
      {
        type: "paragraph",
        text: "The loop skips 2 with `continue`, stops at 4 with `break`, and adds 1 + 3 before stopping, so the total is 4.",
      },
    ],
    keyPoints: [
      "for loops are best for counting with a known number of rounds.",
      "while checks first, do-while checks after the body.",
      "break leaves the loop, continue skips the rest of the round.",
      "A total variable declared before the loop accumulates results.",
    ],
    practice:
      "Print the 3 times table from 3 x 1 to 3 x 5 with a for loop, then print the sum of the results.",
  },
  {
    slug: "c-arrays-and-strings",
    order: 6,
    module: "Logic and collections",
    title: "Arrays and strings",
    summary: "Store many values, and learn how C represents text.",
    description:
      "An array holds a fixed number of values of the same type. In C, a string is simply an array of characters ending with a special marker. This lesson shows how both work and how to loop over them.",
    readTime: "8 min",
    icon: List,
    objectives: [
      "Create and fill an array",
      "Loop over array values by index",
      "Read and measure a string",
    ],
    blocks: [
      {
        type: "code",
        caption: "scores.c",
        code: `#include <stdio.h>

int main(void) {
    int scores[3] = {12, 7, 21};
    int total = 0;

    for (int i = 0; i < 3; i++) {
        printf("Score %d: %d\\n", i, scores[i]);
        total += scores[i];
    }

    printf("Total: %d\\n", total);

    return 0;
}`,
        output: `Score 0: 12
Score 1: 7
Score 2: 21
Total: 40`,
      },
      {
        type: "paragraph",
        text: "The number in brackets is the size, fixed when the array is created. Indexes start at 0 and end at size - 1, so a three-item array uses `scores[0]` to `scores[2]`.",
      },
      {
        type: "note",
        title: "C does not check your index",
        text: "Reading scores[5] from a three-item array compiles fine and gives nonsense or crashes. You are responsible for staying inside the bounds.",
        tone: "warning",
      },
      {
        type: "heading",
        text: "Strings are character arrays",
      },
      {
        type: "code",
        caption: "strings.c",
        code: `#include <stdio.h>
#include <string.h>

int main(void) {
    char name[20] = "Ava";

    printf("%s\\n", name);
    printf("Length: %lu\\n", strlen(name));

    return 0;
}`,
        output: `Ava
Length: 3`,
      },
      {
        type: "paragraph",
        text: "A string is an array of `char` ending with a zero character `'\\0'`, which marks where the text stops. That is why `\"Ava\"` needs four bytes of space: three letters and the marker. The size you declare must leave room for it.",
      },
      {
        type: "heading",
        text: "Reading a string from the user",
      },
      {
        type: "code",
        caption: "read_name.c",
        code: `#include <stdio.h>

int main(void) {
    char name[20];

    printf("Your name: ");
    scanf("%19s", name);

    printf("Hello, %s!\\n", name);

    return 0;
}`,
        output: `Your name: Ava
Hello, Ava!`,
      },
      {
        type: "note",
        title: "No & for a string",
        text: "An array name already refers to the place where the text is stored, so scanf takes name without &. The 19 in %19s limits the input to 19 characters and leaves room for the end marker.",
        tone: "tip",
      },
    ],
    keyPoints: [
      "Arrays hold a fixed number of values of one type.",
      "Indexes run from 0 to size - 1, and C does not check them.",
      "A string is a char array ending with '\\0'.",
      "strlen from string.h reports the length of a string.",
    ],
    practice:
      "Store five test scores in an array, print each one, then print the average with two decimals.",
  },
];

export const cModules: LessonModule[] = [
  "Getting started",
  "Working with data",
  "Logic and collections",
];
