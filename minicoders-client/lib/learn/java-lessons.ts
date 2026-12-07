import {
  BookOpen,
  GitBranch,
  List,
  Package,
  Repeat,
  Type,
} from "lucide-react";

import type { Lesson, LessonModule } from "./types";

export const javaLessons: Lesson[] = [
  {
    slug: "java-introduction",
    order: 1,
    module: "Getting started",
    title: "What is Java?",
    summary: "Meet a language that runs almost everywhere, from phones to servers.",
    description:
      "Java is a class-based language that runs on the Java Virtual Machine, so the same program works on Windows, macOS and Linux. In this lesson you will learn what Java is for and write your first program.",
    readTime: "5 min",
    icon: BookOpen,
    objectives: [
      "Explain what the JVM does",
      "Name the parts of a minimal Java program",
      "Compile and run a Java file",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Java was released by Sun Microsystems in 1995 and is now maintained by Oracle and the wider community. Java code is compiled into bytecode, and the Java Virtual Machine (JVM) runs that bytecode on any machine that has a JVM installed.",
      },
      {
        type: "paragraph",
        text: "Everything in Java lives inside a class, and every program starts from a method called `main`. The file name must match the public class name, so a class called `Hello` must be saved as `Hello.java`.",
      },
      {
        type: "code",
        caption: "Hello.java",
        code: `public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, MiniCoder!");
        System.out.println("I am learning Java.");
    }
}`,
        output: `Hello, MiniCoder!
I am learning Java.`,
      },
      {
        type: "list",
        items: [
          "`public class Hello` declares a class named Hello",
          "`main` is where the program begins",
          "`void` means the method returns nothing",
          "`String[] args` receives command-line arguments",
          "`System.out.println` prints a line of text",
        ],
      },
      {
        type: "heading",
        text: "Building and running",
      },
      {
        type: "code",
        caption: "terminal",
        code: `javac Hello.java
java Hello`,
        output: `Hello, MiniCoder!
I am learning Java.`,
      },
      {
        type: "note",
        title: "Statement rules",
        text: "Every statement ends with a semicolon and the language is case sensitive. `System.out` works, `system.out` does not.",
        tone: "warning",
      },
    ],
    keyPoints: [
      "Java compiles to bytecode that runs on the JVM.",
      "All code lives inside classes.",
      "Execution starts in the main method.",
      "System.out.println prints a line of text.",
    ],
    practice:
      "Write a program that prints your name, and on the next line the language you are learning. Compile and run it.",
  },
  {
    slug: "java-variables-and-types",
    order: 2,
    module: "Getting started",
    title: "Variables and types",
    summary: "Store values in typed variables and learn when to cast.",
    description:
      "Java is statically typed: every variable states its type up front and that type can never change. You will learn the primitive types, the String type, casting, and Java's naming rules.",
    readTime: "6 min",
    icon: Package,
    objectives: [
      "Declare variables with int, double, boolean and String",
      "Convert between numeric types with casts",
      "Print values with correct formatting",
    ],
    blocks: [
      {
        type: "table",
        headers: ["Type", "Holds", "Example"],
        rows: [
          ["int", "whole numbers", "42, -7"],
          ["double", "decimal numbers", "3.14"],
          ["boolean", "true or false", "true"],
          ["char", "one character", "'A'"],
          ["String", "text", '"Ava"'],
        ],
      },
      {
        type: "code",
        caption: "Variables.java",
        code: `public class Variables {
    public static void main(String[] args) {
        int points = 42;
        double height = 1.42;
        boolean isReady = true;
        String name = "Ava";

        System.out.println(points);
        System.out.println(height);
        System.out.println(isReady);
        System.out.println(name);
    }
}`,
        output: `42
1.42
true
Ava`,
      },
      {
        type: "paragraph",
        text: "Text uses `String` with a capital S, because it is a class, while `int`, `double`, `boolean` and `char` are simple built-in types. A `char` uses single quotes; a `String` uses double quotes.",
      },
      {
        type: "heading",
        text: "Changing a value",
      },
      {
        type: "code",
        caption: "Change.java",
        code: `public class Change {
    public static void main(String[] args) {
        int points = 10;
        points = points + 5;
        points += 2;

        final int MAX_LEVEL = 99;

        System.out.println(points);
        System.out.println(MAX_LEVEL);
    }
}`,
        output: `17
99`,
      },
      {
        type: "note",
        title: "final means constant",
        text: "A variable marked final cannot be reassigned. Constants are usually written in CAPITAL_LETTERS.",
        tone: "info",
      },
      {
        type: "heading",
        text: "Casting between numbers",
      },
      {
        type: "code",
        caption: "Cast.java",
        code: `public class Cast {
    public static void main(String[] args) {
        int whole = 7 / 2;
        double decimal = 7 / 2.0;
        int rounded = (int) 3.9;

        System.out.println(whole);
        System.out.println(decimal);
        System.out.println(rounded);
    }
}`,
        output: `3
3.5
3`,
      },
      {
        type: "paragraph",
        text: "Dividing two int values keeps only the whole part. Using `2.0` makes the division decimal. Writing `(int)` in front of a decimal chops off the fraction instead of rounding it.",
      },
    ],
    keyPoints: [
      "Java variables always have a declared, unchangeable type.",
      "int, double, boolean and char are primitives; String is a class.",
      "Integer division throws away the fraction.",
      "final creates a constant; (int) casts a decimal to a whole number.",
    ],
    practice:
      "Create an int, a double, a boolean and a String, then print all four on separate lines.",
  },
  {
    slug: "java-strings-and-math",
    order: 3,
    module: "Working with data",
    title: "Strings and maths",
    summary: "Work with text using String methods, and calculate with Math.",
    description:
      "Strings and numbers do most of the work in real programs. This lesson covers joining text, useful String methods, arithmetic operators, and the Math helper class.",
    readTime: "7 min",
    icon: Type,
    objectives: [
      "Join strings and numbers",
      "Use length, toUpperCase and charAt",
      "Calculate with arithmetic, remainder and Math",
    ],
    blocks: [
      {
        type: "code",
        caption: "Text.java",
        code: `public class Text {
    public static void main(String[] args) {
        String name = "Ava";
        int age = 9;

        System.out.println("Hello, " + name + "!");
        System.out.println("Name length: " + name.length());
        System.out.println(name.toUpperCase());
        System.out.println(name.charAt(0));
    }
}`,
        output: `Hello, Ava!
Name length: 3
AVA
A`,
      },
      {
        type: "paragraph",
        text: "The `+` operator joins text with values. `length()` counts characters, `toUpperCase()` returns a copy in capitals, and `charAt(0)` returns the first character. Strings start counting at 0 too.",
      },
      {
        type: "note",
        title: "Strings cannot be changed",
        text: "String methods return a new String; they never modify the original. To keep a change you must assign it: name = name.toUpperCase();",
        tone: "info",
      },
      {
        type: "heading",
        text: "Arithmetic",
      },
      {
        type: "table",
        headers: ["Operator", "Meaning", "Example"],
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
        caption: "Maths.java",
        code: `public class Maths {
    public static void main(String[] args) {
        int a = 7;
        int b = 2;

        System.out.println(a + b);
        System.out.println(a / b);
        System.out.println(a % b);
        System.out.println(Math.max(a, b));
        System.out.println(Math.sqrt(49));
        System.out.println(Math.round(3.6));
    }
}`,
        output: `9
3
1
7
7.0
4`,
      },
      {
        type: "paragraph",
        text: "`%` gives the remainder, which is useful for testing whether a number is even: `number % 2 == 0`. The `Math` class provides ready-made helpers such as `max`, `sqrt` and `round`.",
      },
    ],
    keyPoints: [
      "Use + to join text with values.",
      "String methods return new strings instead of editing the old one.",
      "Integer division keeps only the whole part.",
      "% gives the remainder and is perfect for even/odd checks.",
      "Math holds helpers like max, sqrt and round.",
    ],
    practice:
      "Ask for a first and last name in two Strings, then print them joined in capitals along with the total number of characters.",
  },
  {
    slug: "java-conditionals",
    order: 4,
    module: "Logic and collections",
    title: "If, else and switch",
    summary: "Branch your program with conditions, and compare strings the right way.",
    description:
      "Conditions let a program react to input. You will write if, else if and else branches, learn the rule for comparing Strings, and use switch for fixed choices.",
    readTime: "6 min",
    icon: GitBranch,
    objectives: [
      "Write if, else if and else branches",
      "Compare Strings with equals",
      "Choose between cases with switch",
    ],
    blocks: [
      {
        type: "code",
        caption: "Branch.java",
        code: `public class Branch {
    public static void main(String[] args) {
        int points = 12;

        if (points >= 10) {
            System.out.println("Great job!");
        } else {
            System.out.println("Keep practising.");
        }
    }
}`,
        output: `Great job!`,
      },
      {
        type: "table",
        headers: ["Operator", "Meaning"],
        rows: [
          ["==", "equal (numbers, booleans, chars)"],
          ["!=", "not equal"],
          [">  /  <", "greater / smaller"],
          [">= / <=", "greater or equal / smaller or equal"],
          ["&&", "and"],
          ["||", "or"],
          ["!", "not"],
        ],
      },
      {
        type: "heading",
        text: "Comparing Strings",
      },
      {
        type: "note",
        title: "Use equals, not ==",
        text: 'With Strings, == asks whether two variables point to the same object, not whether the text is the same. Compare text with first.equals(second).',
        tone: "warning",
      },
      {
        type: "code",
        caption: "Names.java",
        code: `public class Names {
    public static void main(String[] args) {
        String name = "Ava";

        if (name.equals("Ava")) {
            System.out.println("Welcome back!");
        }

        if (!name.isEmpty()) {
            System.out.println("Name is set");
        }
    }
}`,
        output: `Welcome back!
Name is set`,
      },
      {
        type: "heading",
        text: "Chaining branches and switch",
      },
      {
        type: "code",
        caption: "Grade.java",
        code: `public class Grade {
    public static void main(String[] args) {
        int score = 82;

        if (score >= 90) {
            System.out.println("Gold badge");
        } else if (score >= 70) {
            System.out.println("Silver badge");
        } else {
            System.out.println("Bronze badge");
        }

        int choice = 2;

        switch (choice) {
            case 1:
                System.out.println("Play a game");
                break;
            case 2:
                System.out.println("Practice problems");
                break;
            default:
                System.out.println("Unknown option");
        }
    }
}`,
        output: `Silver badge
Practice problems`,
      },
      {
        type: "paragraph",
        text: "Branches are checked from top to bottom and stop at the first one that is true. In a `switch`, `break` stops execution from falling into the next case, and `default` handles everything else.",
      },
      {
        type: "note",
        title: "The ternary operator",
        text: 'For a simple either/or value, Java has a short form: String label = points > 10 ? "pro" : "new";',
        tone: "tip",
      },
    ],
    keyPoints: [
      "if runs a block only when a condition is true.",
      "else if adds checks; else catches everything else.",
      "Compare String text with equals(), never with ==.",
      "switch chooses between fixed cases and needs break.",
    ],
    practice:
      "Read a number from 1 to 7 and print the matching day name using a switch statement.",
  },
  {
    slug: "java-loops",
    order: 5,
    module: "Logic and collections",
    title: "Loops",
    summary: "Repeat code with for and while loops.",
    description:
      "Loops save you from writing the same line again and again. Java offers for, while and do-while loops, plus break and continue to control the flow inside them.",
    readTime: "6 min",
    icon: Repeat,
    objectives: [
      "Write a counting for loop",
      "Use while and do-while loops",
      "Stop a loop with break and skip a round with continue",
    ],
    blocks: [
      {
        type: "code",
        caption: "Count.java",
        code: `public class Count {
    public static void main(String[] args) {
        for (int i = 1; i <= 3; i++) {
            System.out.println("Lap " + i);
        }
    }
}`,
        output: `Lap 1
Lap 2
Lap 3`,
      },
      {
        type: "paragraph",
        text: "The for loop has three parts: a start (`int i = 1`), a condition (`i <= 3`) and a change after each round (`i++`). The counter exists only inside the loop.",
      },
      {
        type: "heading",
        text: "while and do-while",
      },
      {
        type: "code",
        caption: "Energy.java",
        code: `public class Energy {
    public static void main(String[] args) {
        int energy = 3;

        while (energy > 0) {
            System.out.println("Playing... energy " + energy);
            energy--;
        }

        int tries = 0;

        do {
            System.out.println("Try " + tries);
            tries++;
        } while (tries < 2);
    }
}`,
        output: `Playing... energy 3
Playing... energy 2
Playing... energy 1
Try 0
Try 1`,
      },
      {
        type: "note",
        title: "Always change something",
        text: "If nothing inside a while loop moves the condition towards false, the loop runs forever. Make sure energy changes every round.",
        tone: "warning",
      },
      {
        type: "heading",
        text: "Totals, break and continue",
      },
      {
        type: "code",
        caption: "Total.java",
        code: `public class Total {
    public static void main(String[] args) {
        int total = 0;

        for (int i = 1; i <= 5; i++) {
            if (i == 2) continue;
            if (i == 4) break;
            total += i;
        }

        System.out.println("Total: " + total);
    }
}`,
        output: `Total: 4`,
      },
      {
        type: "paragraph",
        text: "`continue` skips the rest of the current round and `break` leaves the loop completely. Here 2 is skipped and the loop stops at 4, so 1 + 3 = 4 is added.",
      },
    ],
    keyPoints: [
      "for loops are for counting with a known number of rounds.",
      "while checks first; do-while runs the body at least once.",
      "break leaves the loop, continue skips the current round.",
      "A total variable built inside the loop accumulates results.",
    ],
    practice:
      "Use a loop to print the 3 times table from 3 x 1 to 3 x 5, then print the sum of those five results.",
  },
  {
    slug: "java-arrays-and-arraylist",
    order: 6,
    module: "Logic and collections",
    title: "Arrays and ArrayList",
    summary: "Hold many values, with fixed-size arrays or growable lists.",
    description:
      "Arrays keep a fixed number of values of one type. When the amount of data changes, an ArrayList is more flexible. This lesson covers both and shows how to loop over them.",
    readTime: "8 min",
    icon: List,
    objectives: [
      "Create an array and read items by index",
      "Loop over an array",
      "Add and read items in an ArrayList",
    ],
    blocks: [
      {
        type: "code",
        caption: "Scores.java",
        code: `public class Scores {
    public static void main(String[] args) {
        int[] scores = {12, 7, 21};
        int total = 0;

        for (int i = 0; i < scores.length; i++) {
            System.out.println("Score " + i + ": " + scores[i]);
            total += scores[i];
        }

        System.out.println("Total: " + total);
    }
}`,
        output: `Score 0: 12
Score 1: 7
Score 2: 21
Total: 40`,
      },
      {
        type: "paragraph",
        text: "An array is created with a type and brackets: `int[] scores`. Its size is fixed at creation and stored in `length`. Indexes run from 0 to `length - 1`.",
      },
      {
        type: "note",
        title: "Index out of bounds",
        text: "Reading scores[3] from a three-item array throws an ArrayIndexOutOfBoundsException and stops the program. Java checks every index for you.",
        tone: "warning",
      },
      {
        type: "heading",
        text: "The enhanced for loop",
      },
      {
        type: "code",
        caption: "Each.java",
        code: `public class Each {
    public static void main(String[] args) {
        String[] badges = {"gold", "silver", "bronze"};

        for (String badge : badges) {
            System.out.println(badge);
        }
    }
}`,
        output: `gold
silver
bronze`,
      },
      {
        type: "paragraph",
        text: "The colon form visits every item in order without managing an index. It is the clearest choice when you only need the values, not their positions.",
      },
      {
        type: "heading",
        text: "ArrayList",
      },
      {
        type: "code",
        caption: "List.java",
        code: `import java.util.ArrayList;

public class ListDemo {
    public static void main(String[] args) {
        ArrayList<String> tasks = new ArrayList<>();

        tasks.add("read a lesson");
        tasks.add("solve a problem");

        System.out.println(tasks.size());
        System.out.println(tasks.get(0));

        for (String task : tasks) {
            System.out.println("- " + task);
        }
    }
}`,
        output: `2
read a lesson
- read a lesson
- solve a problem`,
      },
      {
        type: "paragraph",
        text: "An `ArrayList` grows as you add items. Use `add`, `get`, `size` and `remove`. The angle brackets state what type it holds, so `ArrayList<String>` can only store Strings.",
      },
    ],
    keyPoints: [
      "Arrays have a fixed size and use length.",
      "Indexes run from 0 to length - 1 and are checked by Java.",
      "for (Type item : array) visits every value.",
      "ArrayList grows as needed and uses add, get, size and remove.",
    ],
    practice:
      "Store five test scores in an array, print each one, then print the average with two decimals.",
  },
];

export const javaModules: LessonModule[] = [
  "Getting started",
  "Working with data",
  "Logic and collections",
];
