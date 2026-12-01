import httpStatus from "http-status";

import { AppError } from "../../utils/AppError";
import type {
  GameAction,
  GameExpression,
  GameFunction,
  GameNumberSensorName,
  GameProgram,
  GameSensorName,
  GameStatement,
} from "./games.interface";

export type SensorReader = (
  name: GameSensorName | GameNumberSensorName
) => boolean | number;

export type ProgramRuntime = {
  sensor: SensorReader;
  execute: (action: GameAction) => void;
  halted: () => boolean;
  stepLimit: number;
};

type RuntimeValue = number | boolean | string | null;

type Binding = {
  value: RuntimeValue;
  constant: boolean;
};

const MAX_CALL_DEPTH = 8;
const MAX_FUNCTION_CALLS = 200;
const MAX_LOOP_ITERATIONS = 100;
const MAX_TOTAL_LOOP_ITERATIONS = 500;
const MAX_STATEMENT_STEPS = 8_000;
const MAX_MOVE_STEPS = 20;

/** A little headroom for reusable functions, still bounded for safety. */
export const getRunStepLimit = (commandCount: number) =>
  Math.min(800, Math.max(commandCount * 12, 200));

const codeError = (message: string) =>
  new AppError(httpStatus.BAD_REQUEST, `Code error: ${message}`);

class Env {
  private vars = new Map<string, Binding>();

  constructor(private parent?: Env) {}

  public get(name: string): RuntimeValue | undefined {
    const binding = this.find(name);
    return binding?.value;
  }

  public declare(name: string, value: RuntimeValue, constant: boolean) {
    this.vars.set(name, { value, constant });
  }

  public assign(
    name: string,
    operator: "=" | "+=" | "-=" | "*=" | "/=" | "%=",
    value: RuntimeValue
  ): RuntimeValue {
    const binding = this.find(name);

    if (!binding) {
      throw codeError(`"${name}" is not a variable yet. Create it with let ${name} = ...;.`);
    }

    if (binding.constant) {
      throw codeError(`"${name}" is a const, so its value cannot change.`);
    }

    const next =
      operator === "="
        ? value
        : combine(operator, binding.value, value);

    binding.value = next;
    return next;
  }

  private find(name: string): Binding | undefined {
    return this.vars.get(name) ?? this.parent?.find(name);
  }
}

const toNumber = (value: RuntimeValue, label: string): number => {
  if (typeof value === "number") return value;

  if (typeof value === "boolean") return value ? 1 : 0;

  throw codeError(`${label} needs a number, but got ${describeValue(value)}.`);
};

const toBoolean = (value: RuntimeValue): boolean => {
  if (typeof value === "string") return value.length > 0;
  if (typeof value === "number") return value !== 0;
  return Boolean(value);
};

const describeValue = (value: RuntimeValue) => {
  if (value === null) return "nothing";
  if (typeof value === "string") return `"${value}"`;
  return String(value);
};

const combine = (
  operator: "+=" | "-=" | "*=" | "/=" | "%=",
  current: RuntimeValue,
  value: RuntimeValue
): RuntimeValue => {
  const symbol = operator.slice(0, 1);
  return evaluateNumeric(symbol, current, value);
};

const evaluateNumeric = (
  operator: string,
  left: RuntimeValue,
  right: RuntimeValue
): RuntimeValue => {
  if (operator === "+") {
    if (typeof left === "string" || typeof right === "string") {
      return `${left ?? ""}${right ?? ""}`;
    }

    return toNumber(left, "addition") + toNumber(right, "addition");
  }

  const a = toNumber(left, `"${operator}"`);
  const b = toNumber(right, `"${operator}"`);

  switch (operator) {
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      if (b === 0) throw codeError("cannot divide by zero.");
      return a / b;
    case "%":
      if (b === 0) throw codeError("cannot divide by zero.");
      return a % b;
    default:
      throw codeError(`"${operator}" arithmetic is not allowed.`);
  }
};

class ProgramRunner {
  private functions: Map<string, GameFunction>;
  private stack: string[] = [];
  private steps = 0;
  private calls = 0;
  private statementSteps = 0;
  private loopIterations = 0;

  constructor(
    private program: GameProgram,
    private runtime: ProgramRuntime
  ) {
    this.functions = new Map(
      program.functions.map((fn) => [fn.name, fn])
    );
  }

  public run() {
    this.executeBlock(this.program.statements, new Env(), true);

    return { steps: this.steps, calls: this.calls };
  }

  private executeBlock(
    statements: GameStatement[],
    env: Env,
    allowActions: boolean
  ): { returned: true; value: RuntimeValue } | null {
    for (const statement of statements) {
      if (this.runtime.halted()) return null;

      this.statementSteps += 1;

      if (this.statementSteps > MAX_STATEMENT_STEPS) {
        throw codeError(
          "your program is doing too much work. Simplify the loops and try again."
        );
      }

      if (statement.kind === "command") {
        this.runAction(statement.action, allowActions);
        continue;
      }

      if (statement.kind === "action") {
        if (!allowActions) {
          throw codeError(
            "a function used as a check cannot run game commands."
          );
        }

        const countValue = statement.args[0]
          ? this.evaluate(statement.args[0], env, false)
          : 1;
        const count = toNumber(countValue, `${statement.name}() steps`);

        if (!Number.isInteger(count) || count < 0 || count > MAX_MOVE_STEPS) {
          throw codeError(
            `${statement.name}() needs a whole number of steps from 0 to ${MAX_MOVE_STEPS}.`
          );
        }

        for (let index = 0; index < count; index += 1) {
          if (this.runtime.halted()) break;

          this.runAction(
            {
              name: statement.name,
              line: statement.line,
              column: statement.column,
            },
            allowActions
          );
        }
        continue;
      }

      if (statement.kind === "declare") {
        env.declare(
          statement.name,
          statement.value ? this.evaluate(statement.value, env, false) : null,
          statement.constant
        );
        continue;
      }

      if (statement.kind === "assign") {
        const value = this.evaluate(statement.value, env, false);
        env.assign(statement.name, statement.operator, value);
        continue;
      }

      if (statement.kind === "if") {
        const branch = toBoolean(this.evaluate(statement.test, env, false))
          ? statement.consequent
          : statement.alternate;

        const result = this.executeBlock(branch, env, allowActions);
        if (result) return result;
        continue;
      }

      if (statement.kind === "call") {
        this.invoke(statement.name, statement.args, env, allowActions);
        continue;
      }

      if (statement.kind === "return") {
        return {
          returned: true,
          value: statement.value
            ? this.evaluate(statement.value, env, false)
            : null,
        };
      }

      if (statement.kind === "for") {
        const loopEnv = new Env(env);

        if (statement.init) {
          const initResult = this.executeBlock(
            [statement.init],
            loopEnv,
            allowActions
          );
          if (initResult) return initResult;
        }

        let iterations = 0;

        while (true) {
          if (this.runtime.halted()) return null;

          if (statement.test) {
            const keepGoing = toBoolean(
              this.evaluate(statement.test, loopEnv, false)
            );
            if (!keepGoing) break;
          }

          this.guardLoop(iterations);
          iterations += 1;

          const bodyResult = this.executeBlock(
            statement.body,
            loopEnv,
            allowActions
          );
          if (bodyResult) return bodyResult;

          if (statement.update) {
            const updateResult = this.executeBlock(
              [statement.update],
              loopEnv,
              allowActions
            );
            if (updateResult) return updateResult;
          }
        }

        continue;
      }

      if (statement.kind === "while") {
        let iterations = 0;

        while (true) {
          if (this.runtime.halted()) return null;

          if (!toBoolean(this.evaluate(statement.test, env, false))) break;

          this.guardLoop(iterations);
          iterations += 1;

          const bodyResult = this.executeBlock(
            statement.body,
            env,
            allowActions
          );
          if (bodyResult) return bodyResult;
        }
      }
    }

    return null;
  }

  private guardLoop(iterations: number) {
    if (iterations >= MAX_LOOP_ITERATIONS) {
      throw codeError(
        `a loop ran ${MAX_LOOP_ITERATIONS} times. Check its stopping condition.`
      );
    }

    this.loopIterations += 1;

    if (this.loopIterations > MAX_TOTAL_LOOP_ITERATIONS) {
      throw codeError("your loops did too much work. Make them shorter.");
    }
  }

  private runAction(action: GameAction, allowActions: boolean) {
    if (!allowActions) {
      throw codeError("a function used as a check cannot run game commands.");
    }

    if (this.steps >= this.runtime.stepLimit) {
      throw codeError(
        "your program ran too many commands. Make it shorter or call fewer functions."
      );
    }

    this.steps += 1;
    this.runtime.execute(action);
  }

  private invoke(
    name: string,
    args: GameExpression[],
    env: Env,
    allowActions: boolean
  ): RuntimeValue {
    const fn = this.functions.get(name);

    if (!fn) {
      throw codeError(
        `"${name}()" is not a function. Define it with function ${name}() { ... }.`
      );
    }

    if (this.stack.includes(name)) {
      throw codeError(
        `"${name}()" calls itself. Recursion is not allowed.`
      );
    }

    if (this.stack.length >= MAX_CALL_DEPTH) {
      throw codeError("your functions are nested too deeply.");
    }

    this.calls += 1;

    if (this.calls > MAX_FUNCTION_CALLS) {
      throw codeError(
        "your program called functions too many times. Keep the sequence shorter."
      );
    }

    const scope = new Env(env);

    fn.params.forEach((param, index) => {
      const argument = args[index];
      scope.declare(
        param,
        argument ? this.evaluate(argument, env, false) : null,
        false
      );
    });

    this.stack.push(name);

    const result = this.executeBlock(fn.body, scope, allowActions);

    this.stack.pop();

    return result?.value ?? null;
  }

  private evaluate(
    expression: GameExpression,
    env: Env,
    allowActions: boolean
  ): RuntimeValue {
    switch (expression.kind) {
      case "literal":
        return expression.value;
      case "variable": {
        const value = env.get(expression.name);

        if (value === undefined) {
          throw codeError(
            `"${expression.name}" is not a variable yet. Create it with let ${expression.name} = ...;.`
          );
        }

        return value;
      }
      case "sensor":
        return this.runtime.sensor(expression.name);
      case "numberSensor":
        return this.runtime.sensor(expression.name);
      case "call":
        return this.invoke(expression.name, expression.args, env, allowActions);
      case "not":
        return !toBoolean(this.evaluate(expression.operand, env, false));
      case "negate":
        return -toNumber(
          this.evaluate(expression.operand, env, false),
          "minus"
        );
      case "binary":
        return this.evaluateBinary(expression, env);
      default:
        throw new AppError(
          httpStatus.INTERNAL_SERVER_ERROR,
          "This level uses an unsupported expression."
        );
    }
  }

  private evaluateBinary(
    expression: Extract<GameExpression, { kind: "binary" }>,
    env: Env
  ): RuntimeValue {
    if (expression.operator === "&&") {
      return (
        toBoolean(this.evaluate(expression.left, env, false)) &&
        toBoolean(this.evaluate(expression.right, env, false))
      );
    }

    if (expression.operator === "||") {
      return (
        toBoolean(this.evaluate(expression.left, env, false)) ||
        toBoolean(this.evaluate(expression.right, env, false))
      );
    }

    const left = this.evaluate(expression.left, env, false);
    const right = this.evaluate(expression.right, env, false);

    if (expression.operator === "==" || expression.operator === "===") {
      return left === right;
    }

    if (expression.operator === "!=" || expression.operator === "!==") {
      return left !== right;
    }

    if (["<", "<=", ">", ">="].includes(expression.operator)) {
      const a = toNumber(left, "comparison");
      const b = toNumber(right, "comparison");

      switch (expression.operator) {
        case "<":
          return a < b;
        case "<=":
          return a <= b;
        case ">":
          return a > b;
        default:
          return a >= b;
      }
    }

    return evaluateNumeric(expression.operator, left, right);
  }
}

/** Walks a validated program top to bottom, evaluating expressions live. */
export const runProgram = (program: GameProgram, runtime: ProgramRuntime) => {
  return new ProgramRunner(program, runtime).run();
};
