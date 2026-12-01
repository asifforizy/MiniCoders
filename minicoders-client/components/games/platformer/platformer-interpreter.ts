import type {
  GameExpression,
  GameFunction,
  GameProgram,
  GameStatement,
  PlatformerHudState,
} from "@/utils/types";

type Value = number | string | boolean | null | undefined;

type Scope = {
  values: Map<string, { value: Value; constant: boolean }>;
  parent: Scope | null;
};

export type PlatformerProgramApi = {
  action: (name: string, value?: number | string) => void;
  hud: () => PlatformerHudState | null;
  cancelled: () => boolean;
  log: (message: string) => void;
  sleep: (ms: number) => Promise<void>;
};

const MAX_STATEMENTS = 8_000;
const MAX_LOOP_ITERATIONS = 100;
const MAX_TOTAL_LOOP_ITERATIONS = 500;
const MAX_CALL_DEPTH = 8;
const MAX_FUNCTION_CALLS = 200;

const createScope = (parent: Scope | null = null): Scope => ({
  values: new Map(),
  parent,
});

const lookup = (scope: Scope, name: string) => {
  let current: Scope | null = scope;
  while (current) {
    const found = current.values.get(name);
    if (found) return found;
    current = current.parent;
  }
  return null;
};

const truthy = (value: Value) => Boolean(value);

class Cancelled extends Error {}

export async function runPlatformerProgram(
  program: GameProgram,
  api: PlatformerProgramApi
): Promise<void> {
  const functions = new Map<string, GameFunction>();
  program.functions.forEach((fn) => functions.set(fn.name, fn));

  const globalScope = createScope();
  let statements = 0;
  let loopIterations = 0;
  let totalLoopIterations = 0;
  let callDepth = 0;
  let functionCalls = 0;

  const check = () => {
    if (api.cancelled()) throw new Cancelled("Run stopped.");
    statements += 1;
    if (statements > MAX_STATEMENTS) {
      throw new Error("The spell was too long to finish.");
    }
  };

  const delayForAction = (name: string, args: Value[]) => {
    if (name === "moveLeft" || name === "moveRight") {
      const tiles = typeof args[0] === "number" ? Math.abs(args[0]) : 1;
      return Math.max(170, Math.min(900, tiles * 190));
    }
    if (name === "useAbility") return 220;
    return 180;
  };

  const evaluate = async (
    expression: GameExpression,
    scope: Scope
  ): Promise<Value> => {
    const hud = api.hud();

    switch (expression.kind) {
      case "literal":
        return expression.value;
      case "variable":
        return lookup(scope, expression.name)?.value;
      case "sensor": {
        if (!hud) return false;
        if (expression.name === "isGrounded") return hud.grounded;
        if (expression.name === "isWallAhead") return hud.wallAhead;
        return false;
      }
      case "numberSensor": {
        if (!hud) return 0;
        switch (expression.name) {
          case "enemiesNearby":
            return hud.enemiesNearby;
          case "coinsNearby":
            return hud.coinsNearby;
          case "playerHealth":
            return hud.health;
          case "livesLeft":
            return hud.lives;
          case "enemyCount":
            return hud.totalEnemies - hud.kills;
          case "enemyHealthAhead":
            return hud.bossHealth;
          default:
            return 0;
        }
      }
      case "not":
        return !truthy(await evaluate(expression.operand, scope));
      case "negate":
        return -Number((await evaluate(expression.operand, scope)) ?? 0);
      case "binary": {
        const left = await evaluate(expression.left, scope);
        if (expression.operator === "&&") {
          return truthy(left)
            ? truthy(await evaluate(expression.right, scope))
            : false;
        }
        if (expression.operator === "||") {
          return truthy(left)
            ? true
            : truthy(await evaluate(expression.right, scope));
        }

        const right = await evaluate(expression.right, scope);

        switch (expression.operator) {
          case "+":
            if (typeof left === "string" || typeof right === "string") {
              return `${left ?? ""}${right ?? ""}`;
            }
            return Number(left ?? 0) + Number(right ?? 0);
          case "-":
            return Number(left ?? 0) - Number(right ?? 0);
          case "*":
            return Number(left ?? 0) * Number(right ?? 0);
          case "/": {
            const divisor = Number(right ?? 0);
            if (divisor === 0) throw new Error("Cannot divide by zero.");
            return Number(left ?? 0) / divisor;
          }
          case "%": {
            const divisor = Number(right ?? 0);
            if (divisor === 0) throw new Error("Cannot divide by zero.");
            return Number(left ?? 0) % divisor;
          }
          case "==":
          case "===":
            return left === right;
          case "!=":
          case "!==":
            return left !== right;
          case ">":
            return Number(left ?? 0) > Number(right ?? 0);
          case ">=":
            return Number(left ?? 0) >= Number(right ?? 0);
          case "<":
            return Number(left ?? 0) < Number(right ?? 0);
          case "<=":
            return Number(left ?? 0) <= Number(right ?? 0);
          default:
            return 0;
        }
      }
      case "call": {
        const userFunction = functions.get(expression.name);
        if (!userFunction) {
          if (expression.name === "isGrounded") return hud?.grounded ?? false;
          return 0;
        }
        const args: Value[] = [];
        for (const arg of expression.args) {
          args.push(await evaluate(arg, scope));
        }
        return (await invokeFunction(userFunction, args)).value;
      }
      default:
        return 0;
    }
  };

  const invokeFunction = async (
    fn: GameFunction,
    args: Value[]
  ): Promise<{ value: Value; returned: boolean }> => {
    check();
    callDepth += 1;
    functionCalls += 1;
    if (callDepth > MAX_CALL_DEPTH) {
      throw new Error("Too many nested spell calls.");
    }
    if (functionCalls > MAX_FUNCTION_CALLS) {
      throw new Error("The spell called too many helpers.");
    }

    const scope = createScope(globalScope);
    fn.params.forEach((param, index) => {
      scope.values.set(param, { value: args[index], constant: false });
    });

    try {
      const result = await executeBlock(fn.body, scope);
      return { value: result?.value, returned: Boolean(result) };
    } finally {
      callDepth -= 1;
    }
  };

  const executeBlock = async (
    block: GameStatement[],
    scope: Scope
  ): Promise<{ value: Value } | null> => {
    for (const statement of block) {
      const outcome = await executeStatement(statement, scope);
      if (outcome) return outcome;
    }
    return null;
  };

  const executeStatement = async (
    statement: GameStatement,
    scope: Scope
  ): Promise<{ value: Value } | null> => {
    check();

    switch (statement.kind) {
      case "command": {
        const name = statement.action.name;
        if (
          name === "jump" ||
          name === "attack" ||
          name === "moveLeft" ||
          name === "moveRight"
        ) {
          api.action(name);
          api.log(`${name}()`);
          await api.sleep(delayForAction(name, []));
        }
        return null;
      }
      case "action": {
        const args: Value[] = [];
        for (const arg of statement.args) {
          args.push(await evaluate(arg, scope));
        }
        api.action(
          statement.name,
          (args[0] as number | string | undefined) ?? undefined
        );
        api.log(
          statement.name === "useAbility"
            ? `useAbility("${String(args[0] ?? "fireball")}")`
            : `${statement.name}(${args[0] ?? ""})`
        );
        await api.sleep(delayForAction(statement.name, args));
        return null;
      }
      case "if": {
        if (truthy(await evaluate(statement.test, scope))) {
          return executeBlock(statement.consequent, scope);
        }
        return executeBlock(statement.alternate, scope);
      }
      case "call": {
        const fn = functions.get(statement.name);
        if (!fn) {
          throw new Error(`Unknown spell "${statement.name}".`);
        }
        const args: Value[] = [];
        for (const arg of statement.args) {
          args.push(await evaluate(arg, scope));
        }
        await invokeFunction(fn, args);
        return null;
      }
      case "return": {
        const value = statement.value
          ? await evaluate(statement.value, scope)
          : undefined;
        return { value };
      }
      case "declare": {
        const value = statement.value
          ? await evaluate(statement.value, scope)
          : undefined;
        scope.values.set(statement.name, {
          value,
          constant: statement.constant,
        });
        return null;
      }
      case "assign": {
        const target = lookup(scope, statement.name);
        if (!target) throw new Error(`"${statement.name}" is not defined.`);
        if (target.constant) {
          throw new Error(`"${statement.name}" is a constant.`);
        }
        const value = await evaluate(statement.value, scope);
        const current = target.value;
        switch (statement.operator) {
          case "=":
            target.value = value;
            break;
          case "+=":
            target.value = Number(current ?? 0) + Number(value ?? 0);
            break;
          case "-=":
            target.value = Number(current ?? 0) - Number(value ?? 0);
            break;
          case "*=":
            target.value = Number(current ?? 0) * Number(value ?? 0);
            break;
          case "/=": {
            if (Number(value ?? 0) === 0) {
              throw new Error("Cannot divide by zero.");
            }
            target.value = Number(current ?? 0) / Number(value ?? 0);
            break;
          }
          case "%=": {
            if (Number(value ?? 0) === 0) {
              throw new Error("Cannot divide by zero.");
            }
            target.value = Number(current ?? 0) % Number(value ?? 0);
            break;
          }
          default:
            target.value = value;
        }
        return null;
      }
      case "for": {
        if (statement.init) await executeStatement(statement.init, scope);
        let guard = 0;
        while (!statement.test || truthy(await evaluate(statement.test, scope))) {
          guard += 1;
          loopIterations += 1;
          totalLoopIterations += 1;
          if (guard > MAX_LOOP_ITERATIONS) {
            throw new Error("A loop ran too many times.");
          }
          if (totalLoopIterations > MAX_TOTAL_LOOP_ITERATIONS) {
            throw new Error("The spell used too many loop steps.");
          }
          const result = await executeBlock(statement.body, scope);
          if (result) return result;
          if (statement.update) {
            await executeStatement(statement.update, scope);
          }
          await api.sleep(20);
        }
        return null;
      }
      case "while": {
        let guard = 0;
        while (truthy(await evaluate(statement.test, scope))) {
          guard += 1;
          loopIterations += 1;
          totalLoopIterations += 1;
          if (guard > MAX_LOOP_ITERATIONS) {
            throw new Error("A loop ran too many times.");
          }
          if (totalLoopIterations > MAX_TOTAL_LOOP_ITERATIONS) {
            throw new Error("The spell used too many loop steps.");
          }
          const result = await executeBlock(statement.body, scope);
          if (result) return result;
          await api.sleep(20);
        }
        return null;
      }
      default:
        return null;
    }
  };

  await executeBlock(program.statements, globalScope);
}
