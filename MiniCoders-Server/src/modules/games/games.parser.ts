import httpStatus from "http-status";
import { parse } from "acorn";
import type {
  AssignmentExpression,
  BinaryExpression,
  CallExpression,
  Expression,
  ForStatement,
  FunctionDeclaration,
  IfStatement,
  LogicalExpression,
  Program,
  ReturnStatement,
  Statement,
  UnaryExpression,
  UpdateExpression,
  VariableDeclaration,
  WhileStatement,
} from "acorn";

import { AppError } from "../../utils/AppError";
import type {
  GameAction,
  GameActionName,
  GameExpression,
  GameFunction,
  GameNumberSensorName,
  GameProgram,
  GameSensorName,
  GameStatement,
} from "./games.interface";
import {
  GAME_ACTION_NAMES,
  GAME_NUMBER_SENSOR_NAMES,
  GAME_SENSOR_NAMES,
} from "./games.interface";

const ALLOWED_ACTIONS = new Set<string>(GAME_ACTION_NAMES);
const ALLOWED_SENSORS = new Set<string>(GAME_SENSOR_NAMES);
const NUMBER_SENSORS = new Set<string>(GAME_NUMBER_SENSOR_NAMES);
const ALL_SENSOR_NAMES = new Set<string>([
  ...GAME_SENSOR_NAMES,
  ...GAME_NUMBER_SENSOR_NAMES,
]);

const MOVE_ACTIONS = new Set<string>([
  "moveForward",
  "moveBackward",
  "moveLeft",
  "moveRight",
  "moveUp",
  "moveDown",
]);

const ABILITY_NAMES = new Set<string>(["fireball", "heal", "dash"]);

const BINARY_OPERATORS = new Set<string>([
  "+",
  "-",
  "*",
  "/",
  "%",
  "==",
  "===",
  "!=",
  "!==",
  "<",
  "<=",
  ">",
  ">=",
]);

const ASSIGN_OPERATORS = new Set<string>([
  "=",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
]);

const MAX_SOURCE_LENGTH = 20_000;
const HARD_ACTION_LIMIT = 400;
const MAX_NESTING_DEPTH = 4;
const MAX_PROGRAM_NODES = 1200;
const MAX_FUNCTIONS = 12;
const MAX_FUNCTION_PARAMS = 3;
const MAX_CALL_ARGUMENTS = 4;
const MAX_LOOP_DEPTH = 3;

const RESERVED_NAMES = new Set<string>(["true", "false", "return"]);

const syntaxError = (message: string) =>
  new AppError(httpStatus.BAD_REQUEST, `Code error: ${message}`);

const describeLocation = (line: number, column: number) =>
  `line ${line}, column ${column}`;

const locationOf = (node: {
  loc?: { start: { line: number; column: number } } | null;
}) => ({
  line: node.loc?.start.line ?? 1,
  column: (node.loc?.start.column ?? 0) + 1,
});

const locationPair = (node: {
  loc?: { start: { line: number; column: number } } | null;
}): [number, number] => {
  const { line, column } = locationOf(node);
  return [line, column];
};

type Scope = {
  params: Set<string>;
  declared: Set<string>;
  allowReturn: boolean;
};

type Cursor = {
  availableActions: Set<string>;
  availableSensors: Set<string>;
  commandCount: number;
  nodeCount: number;
  loopDepth: number;
};

const incrementNodes = (cursor: Cursor) => {
  cursor.nodeCount += 1;

  if (cursor.nodeCount > MAX_PROGRAM_NODES) {
    throw syntaxError(
      "your program is too large. Break it into smaller steps."
    );
  }
};

const requireUsableName = (
  name: string,
  cursor: Cursor,
  line: number,
  column: number
) => {
  if (
    RESERVED_NAMES.has(name) ||
    ALLOWED_ACTIONS.has(name) ||
    ALL_SENSOR_NAMES.has(name)
  ) {
    throw syntaxError(
      `"${name}" is a built-in name. Pick another name (at ${describeLocation(
        line,
        column
      )}).`
    );
  }

  void cursor;
};

/** Parses and validates a game program. Never executes user code. */
export const parseGameCode = (
  code: string,
  allowedCommands: string[],
  actionLimit: number
): GameProgram => {
  if (typeof code !== "string" || code.trim().length === 0) {
    throw syntaxError("write at least one command before running.");
  }

  if (code.length > MAX_SOURCE_LENGTH) {
    throw syntaxError(
      `your code is too long. Keep it under ${MAX_SOURCE_LENGTH.toLocaleString()} characters.`
    );
  }

  let program: Program;

  const parseOptions = {
    ecmaVersion: 2022,
    sourceType: "script",
    locations: true,
  } as unknown as Parameters<typeof parse>[1];

  try {
    program = parse(code, parseOptions);
  } catch (error) {
    const syntaxErr = error as Error & {
      loc?: { line: number; column: number };
    };
    const location = syntaxErr.loc
      ? ` at ${describeLocation(syntaxErr.loc.line, syntaxErr.loc.column + 1)}`
      : "";

    throw syntaxError(`${syntaxErr.message}${location}.`);
  }

  if (program.body.length === 0) {
    throw syntaxError("your program has no commands.");
  }

  const availableActions = new Set(
    allowedCommands.filter((name) => ALLOWED_ACTIONS.has(name))
  );
  const availableSensors = new Set(
    allowedCommands.filter((name) => ALL_SENSOR_NAMES.has(name))
  );

  if (availableActions.size === 0) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "This level has no available commands."
    );
  }

  const cursor: Cursor = {
    availableActions,
    availableSensors,
    commandCount: 0,
    nodeCount: 0,
    loopDepth: 0,
  };

  const topScope: Scope = {
    params: new Set(),
    declared: new Set(),
    allowReturn: false,
  };
  const functions: GameFunction[] = [];
  const functionMap = new Map<string, GameFunction>();
  const statements: GameStatement[] = [];

  for (const node of program.body as Statement[]) {
    incrementNodes(cursor);

    if (node.type === "FunctionDeclaration") {
      const fn = parseFunctionDeclaration(node, cursor);

      if (functions.length >= MAX_FUNCTIONS) {
        throw syntaxError(
          `you can define at most ${MAX_FUNCTIONS} functions.`
        );
      }

      if (functionMap.has(fn.name)) {
        throw syntaxError(
          `"${fn.name}" is defined more than once (at ${describeLocation(
            fn.line,
            fn.column
          )}).`
        );
      }

      requireUsableName(fn.name, cursor, fn.line, fn.column);

      functions.push(fn);
      functionMap.set(fn.name, fn);
      continue;
    }

    statements.push(parseStatement(node, cursor, topScope, 0));
  }

  validateUserCalls(statements, functions, functionMap);

  if (cursor.commandCount === 0) {
    throw syntaxError(
      "your program has no game commands. Add a command (for example moveRight(1)) and run it."
    );
  }

  const limit = Math.min(Math.max(actionLimit, 1), HARD_ACTION_LIMIT);

  if (cursor.commandCount > limit) {
    throw syntaxError(
      `this level allows at most ${limit} commands, but your code has ${cursor.commandCount}.`
    );
  }

  return { statements, functions, commandCount: cursor.commandCount };
};

const parseFunctionDeclaration = (
  node: FunctionDeclaration,
  cursor: Cursor
): GameFunction => {
  const { line, column } = locationOf(node);

  if ((node as { async?: boolean }).async || node.generator) {
    throw syntaxError(
      `async and generator functions are not allowed at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  if (!node.id) {
    throw syntaxError(
      `give every function a name at ${describeLocation(line, column)}.`
    );
  }

  if (node.params.length > MAX_FUNCTION_PARAMS) {
    throw syntaxError(
      `"${node.id.name}" can have at most ${MAX_FUNCTION_PARAMS} parameters.`
    );
  }

  const params = new Set<string>();

  for (const param of node.params) {
    incrementNodes(cursor);

    if (param.type !== "Identifier") {
      throw syntaxError(
        `parameters must be simple names like "steps" (at ${describeLocation(
          line,
          column
        )}).`
      );
    }

    if (params.has(param.name) || RESERVED_NAMES.has(param.name)) {
      throw syntaxError(
        `"${param.name}" is not a valid parameter name at ${describeLocation(
          line,
          column
        )}.`
      );
    }

    if (ALLOWED_ACTIONS.has(param.name) || ALL_SENSOR_NAMES.has(param.name)) {
      throw syntaxError(
        `"${param.name}" is a built-in name and cannot be a parameter.`
      );
    }

    params.add(param.name);
  }

  const scope: Scope = {
    params,
    declared: new Set(params),
    allowReturn: true,
  };
  const body = parseStatementList(node.body.body, cursor, scope, 0);

  return {
    name: node.id.name,
    params: [...params],
    body,
    line,
    column,
  };
};

const parseStatementList = (
  body: Statement[],
  cursor: Cursor,
  scope: Scope,
  depth: number
): GameStatement[] => {
  const statements: GameStatement[] = [];

  for (const statement of body) {
    incrementNodes(cursor);
    statements.push(parseStatement(statement, cursor, scope, depth));
  }

  return statements;
};

const parseStatement = (
  statement: Statement,
  cursor: Cursor,
  scope: Scope,
  depth: number
): GameStatement => {
  if (statement.type === "IfStatement") {
    return parseIfStatement(statement, cursor, scope, depth);
  }

  if (statement.type === "ReturnStatement") {
    return parseReturnStatement(statement, cursor, scope);
  }

  if (statement.type === "VariableDeclaration") {
    return parseVariableDeclaration(statement, cursor, scope);
  }

  if (statement.type === "ForStatement") {
    return parseForStatement(statement, cursor, scope, depth);
  }

  if (statement.type === "WhileStatement") {
    return parseWhileStatement(statement, cursor, scope, depth);
  }

  if (statement.type === "FunctionDeclaration") {
    throw syntaxError(
      `define functions at the top level, not inside other blocks (at ${describeLocation(
        ...locationPair(statement)
      )}).`
    );
  }

  if (statement.type === "BreakStatement" || statement.type === "ContinueStatement") {
    throw syntaxError(
      `break and continue are not allowed. Let the loop finish normally.`
    );
  }

  const { line, column } = locationOf(statement);

  if (statement.type === "EmptyStatement") {
    throw syntaxError(
      `empty statements are not allowed at ${describeLocation(line, column)}.`
    );
  }

  if (statement.type !== "ExpressionStatement") {
    throw syntaxError(
      `only commands, variables, loops, function calls and return are allowed (found ${statement.type}) at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  return parseExpressionStatement(statement.expression, cursor, scope, line, column);
};

const parseExpressionStatement = (
  expression: Expression,
  cursor: Cursor,
  scope: Scope,
  line: number,
  column: number
): GameStatement => {
  if (expression.type === "AssignmentExpression") {
    return parseAssignment(expression, cursor, scope);
  }

  if (expression.type === "UpdateExpression") {
    return parseUpdate(expression);
  }

  if (expression.type !== "CallExpression") {
    throw syntaxError(
      `only commands, function calls and assignments like steps = 3 are allowed at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  if (
    (expression as { optional?: boolean }).optional ||
    expression.callee.type !== "Identifier"
  ) {
    throw syntaxError(
      `advanced expressions and property access are not allowed at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  const name = expression.callee.name;

  if (ALLOWED_ACTIONS.has(name)) {
    if (!cursor.availableActions.has(name)) {
      throw syntaxError(
        `"${name}()" is not available in this level at ${describeLocation(
          line,
          column
        )}.`
      );
    }

    const args = expression.arguments.map((argument) =>
      parseExpression(argument as Expression, cursor, scope)
    );

    if (name === "useAbility") {
      if (args.length !== 1) {
        throw syntaxError(
          `useAbility() needs one ability name, for example useAbility("fireball").`
        );
      }

      const ability = args[0];

      if (
        !ability ||
        ability.kind !== "literal" ||
        typeof ability.value !== "string" ||
        !ABILITY_NAMES.has(ability.value)
      ) {
        throw syntaxError(
          `useAbility() can use ${[...ABILITY_NAMES]
            .map((value) => `"${value}"`)
            .join(", ")}.`
        );
      }

      cursor.commandCount += 1;
      ensureCommandBudget(cursor);

      return {
        kind: "action",
        name: name as GameActionName,
        args,
        line,
        column,
      };
    }

    if (args.length === 0) {
      cursor.commandCount += 1;
      ensureCommandBudget(cursor);

      return {
        kind: "command",
        action: { name: name as GameActionName, line, column },
      };
    }

    if (!MOVE_ACTIONS.has(name)) {
      throw syntaxError(
        `"${name}()" does not take any arguments at ${describeLocation(
          line,
          column
        )}.`
      );
    }

    if (args.length > 1) {
      throw syntaxError(
        `"${name}()" takes one step count at ${describeLocation(line, column)}.`
      );
    }

    cursor.commandCount += 1;
    ensureCommandBudget(cursor);

    return {
      kind: "action",
      name: name as GameActionName,
      args,
      line,
      column,
    };
  }

  if (ALL_SENSOR_NAMES.has(name)) {
    throw syntaxError(
      `"${name}()" is a check, not a command. Use it inside if (${name}()) { ... } (at ${describeLocation(
        line,
        column
      )}).`
    );
  }

  return {
    kind: "call",
    name,
    args: expression.arguments.map((argument) =>
      parseExpression(argument as Expression, cursor, scope)
    ),
    line,
    column,
  };
};

const ensureCommandBudget = (cursor: Cursor) => {
  if (cursor.commandCount > HARD_ACTION_LIMIT) {
    throw syntaxError(
      `your program has too many commands (more than ${HARD_ACTION_LIMIT}).`
    );
  }
};

const parseVariableDeclaration = (
  node: VariableDeclaration,
  cursor: Cursor,
  scope: Scope
): GameStatement => {
  const { line, column } = locationOf(node);

  if (node.kind !== "let" && node.kind !== "const") {
    throw syntaxError(
      `use let or const for variables (at ${describeLocation(line, column)}).`
    );
  }

  if (node.declarations.length !== 1) {
    throw syntaxError(
      `declare one variable per line at ${describeLocation(line, column)}.`
    );
  }

  const declaration = node.declarations[0];

  if (!declaration || declaration.id.type !== "Identifier") {
    throw syntaxError(
      `variables must have a simple name like steps (at ${describeLocation(
        line,
        column
      )}).`
    );
  }

  const name = declaration.id.name;

  requireUsableName(name, cursor, line, column);

  if (node.kind === "const" && !declaration.init) {
    throw syntaxError(
      `"${name}" is const, so give it a value (at ${describeLocation(
        line,
        column
      )}).`
    );
  }

  scope.declared.add(name);

  return {
    kind: "declare",
    name,
    constant: node.kind === "const",
    value: declaration.init
      ? parseExpression(declaration.init, cursor, scope)
      : null,
    line,
    column,
  };
};

const parseAssignment = (
  node: AssignmentExpression,
  cursor: Cursor,
  scope: Scope
): GameStatement => {
  const { line, column } = locationOf(node);

  if (!ASSIGN_OPERATORS.has(node.operator)) {
    throw syntaxError(
      `"${node.operator}" assignment is not allowed at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  if (node.left.type !== "Identifier") {
    throw syntaxError(
      `assign to a simple variable name at ${describeLocation(line, column)}.`
    );
  }

  requireUsableName(node.left.name, cursor, line, column);

  return {
    kind: "assign",
    name: node.left.name,
    operator: node.operator as "+=" | "-=" | "*=" | "/=" | "%=" | "=",
    value: parseExpression(node.right, cursor, scope),
    line,
    column,
  };
};

const parseUpdate = (node: UpdateExpression): GameStatement => {
  const { line, column } = locationOf(node);

  if (node.argument.type !== "Identifier") {
    throw syntaxError(
      `only simple variables can use ++ or -- at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  return {
    kind: "assign",
    name: node.argument.name,
    operator: node.operator === "++" ? "+=" : "-=",
    value: { kind: "literal", value: 1 },
    line,
    column,
  };
};

const parseForStatement = (
  node: ForStatement,
  cursor: Cursor,
  scope: Scope,
  depth: number
): GameStatement => {
  const { line, column } = locationOf(node);

  if (depth >= MAX_NESTING_DEPTH) {
    throw syntaxError(
      `blocks can only be nested ${MAX_NESTING_DEPTH} levels deep at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  if (cursor.loopDepth >= MAX_LOOP_DEPTH) {
    throw syntaxError(
      `loops can only be nested ${MAX_LOOP_DEPTH} levels deep at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  if (!node.test) {
    throw syntaxError(
      `a for loop needs a stopping condition at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  let init: GameStatement | null = null;

  if (node.init) {
    if (node.init.type === "VariableDeclaration") {
      init = parseVariableDeclaration(node.init, cursor, scope);
    } else if (node.init.type === "AssignmentExpression") {
      init = parseAssignment(node.init, cursor, scope);
    } else if (node.init.type === "UpdateExpression") {
      init = parseUpdate(node.init);
    } else {
      throw syntaxError(
        `the for loop start must be a variable or assignment at ${describeLocation(
          line,
          column
        )}.`
      );
    }
  }

  const test = parseExpression(node.test, cursor, scope);

  let update: GameStatement | null = null;

  if (node.update) {
    if (node.update.type === "AssignmentExpression") {
      update = parseAssignment(node.update, cursor, scope);
    } else if (node.update.type === "UpdateExpression") {
      update = parseUpdate(node.update);
    } else {
      throw syntaxError(
        `the for loop update must be i++ or i = i + 1 at ${describeLocation(
          line,
          column
        )}.`
      );
    }
  }

  cursor.loopDepth += 1;
  const body = parseBranch(node.body, cursor, scope, depth + 1);
  cursor.loopDepth -= 1;

  return { kind: "for", init, test, update, body, line, column };
};

const parseWhileStatement = (
  node: WhileStatement,
  cursor: Cursor,
  scope: Scope,
  depth: number
): GameStatement => {
  const { line, column } = locationOf(node);

  if (depth >= MAX_NESTING_DEPTH) {
    throw syntaxError(
      `blocks can only be nested ${MAX_NESTING_DEPTH} levels deep at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  if (cursor.loopDepth >= MAX_LOOP_DEPTH) {
    throw syntaxError(
      `loops can only be nested ${MAX_LOOP_DEPTH} levels deep at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  const test = parseExpression(node.test, cursor, scope);

  cursor.loopDepth += 1;
  const body = parseBranch(node.body, cursor, scope, depth + 1);
  cursor.loopDepth -= 1;

  return { kind: "while", test, body, line, column };
};

const parseIfStatement = (
  statement: IfStatement,
  cursor: Cursor,
  scope: Scope,
  depth: number
): GameStatement => {
  const { line, column } = locationOf(statement);

  if (cursor.availableSensors.size === 0) {
    throw syntaxError(
      `if conditions are not available in this level (at ${describeLocation(
        line,
        column
      )}).`
    );
  }

  if (depth >= MAX_NESTING_DEPTH) {
    throw syntaxError(
      `if blocks can only be nested ${MAX_NESTING_DEPTH} levels deep (at ${describeLocation(
        line,
        column
      )}).`
    );
  }

  const test = parseExpression(statement.test as Expression, cursor, scope);

  const consequent = parseBranch(statement.consequent, cursor, scope, depth + 1);
  const alternate = statement.alternate
    ? parseBranch(statement.alternate, cursor, scope, depth + 1)
    : [];

  return { kind: "if", test, consequent, alternate };
};

const parseBranch = (
  node: Statement,
  cursor: Cursor,
  scope: Scope,
  depth: number
): GameStatement[] => {
  incrementNodes(cursor);

  if (node.type === "BlockStatement") {
    return parseStatementList(node.body, cursor, scope, depth);
  }

  return [parseStatement(node, cursor, scope, depth)];
};

const parseReturnStatement = (
  statement: ReturnStatement,
  cursor: Cursor,
  scope: Scope
): GameStatement => {
  const { line, column } = locationOf(statement);

  if (!scope.allowReturn) {
    throw syntaxError(
      `return is only allowed inside a function at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  return {
    kind: "return",
    value: statement.argument
      ? parseExpression(statement.argument, cursor, scope)
      : null,
    line,
    column,
  };
};

const parseExpression = (
  node: Expression,
  cursor: Cursor,
  scope: Scope
): GameExpression => {
  incrementNodes(cursor);

  const { line, column } = locationOf(node);

  if (node.type === "Literal") {
    if (
      typeof node.value === "number" ||
      typeof node.value === "boolean" ||
      typeof node.value === "string"
    ) {
      if (typeof node.value === "number" && !Number.isFinite(node.value)) {
        throw syntaxError(
          `numbers must be finite at ${describeLocation(line, column)}.`
        );
      }

      return { kind: "literal", value: node.value };
    }

    throw syntaxError(
      `this literal is not allowed at ${describeLocation(line, column)}.`
    );
  }

  if (node.type === "Identifier") {
    if (node.name === "true" || node.name === "false") {
      return { kind: "literal", value: node.name === "true" };
    }

    return { kind: "variable", name: node.name };
  }

  if (node.type === "CallExpression") {
    return parseCallExpression(node, cursor, scope);
  }

  if (node.type === "UnaryExpression") {
    if (node.operator === "!") {
      return {
        kind: "not",
        operand: parseExpression(node.argument as Expression, cursor, scope),
      };
    }

    if (node.operator === "-") {
      return {
        kind: "negate",
        operand: parseExpression(node.argument as Expression, cursor, scope),
      };
    }

    throw syntaxError(
      `"${node.operator}" is not allowed at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  if (node.type === "LogicalExpression") {
    return parseLogicalExpression(node, cursor, scope);
  }

  if (node.type === "BinaryExpression") {
    return parseBinaryExpression(node, cursor, scope);
  }

  throw syntaxError(
    `this expression is not allowed at ${describeLocation(
      line,
      column
    )}. Use numbers, true/false, variables, checks, + - * / and comparisons.`
  );
};

const parseCallExpression = (
  node: CallExpression,
  cursor: Cursor,
  scope: Scope
): GameExpression => {
  const name = getCalleeName(node);
  const { line, column } = locationOf(node);

  if (ALLOWED_SENSORS.has(name)) {
    requireSensorAvailable(name, cursor, node);

    if (node.arguments.length !== 0) {
      throw syntaxError(
        `"${name}()" does not take any arguments at ${describeLocation(
          line,
          column
        )}.`
      );
    }

    return { kind: "sensor", name: name as GameSensorName };
  }

  if (NUMBER_SENSORS.has(name)) {
    requireSensorAvailable(name, cursor, node);

    if (node.arguments.length !== 0) {
      throw syntaxError(
        `"${name}()" does not take any arguments at ${describeLocation(
          line,
          column
        )}.`
      );
    }

    return { kind: "numberSensor", name: name as GameNumberSensorName };
  }

  if (node.arguments.length > MAX_CALL_ARGUMENTS) {
    throw syntaxError(
      `a function can take at most ${MAX_CALL_ARGUMENTS} arguments.`
    );
  }

  return {
    kind: "call",
    name,
    args: node.arguments.map((argument) =>
      parseExpression(argument as Expression, cursor, scope)
    ),
  };
};

const parseLogicalExpression = (
  node: LogicalExpression,
  cursor: Cursor,
  scope: Scope
): GameExpression => {
  if (node.operator !== "&&" && node.operator !== "||") {
    throw syntaxError(
      `"${node.operator}" is not allowed in an expression at ${describeLocation(
        ...locationPair(node)
      )}.`
    );
  }

  return {
    kind: "binary",
    operator: node.operator,
    left: parseExpression(node.left, cursor, scope),
    right: parseExpression(node.right, cursor, scope),
  };
};

const parseBinaryExpression = (
  node: BinaryExpression,
  cursor: Cursor,
  scope: Scope
): GameExpression => {
  if (!BINARY_OPERATORS.has(node.operator)) {
    throw syntaxError(
      `"${node.operator}" is not allowed at ${describeLocation(
        ...locationPair(node)
      )}. Use + - * / % and comparisons.`
    );
  }

  return {
    kind: "binary",
    operator: node.operator,
    left: parseExpression(node.left as Expression, cursor, scope),
    right: parseExpression(node.right as Expression, cursor, scope),
  };
};

const getCalleeName = (node: CallExpression): string => {
  const { line, column } = locationOf(node);

  if (node.callee.type !== "Identifier") {
    throw syntaxError(
      `only simple checks like isWallAhead() are allowed at ${describeLocation(
        line,
        column
      )}.`
    );
  }

  return node.callee.name;
};

const requireSensorAvailable = (
  name: string,
  cursor: Cursor,
  node: CallExpression
) => {
  const { line, column } = locationOf(node);

  if (!cursor.availableSensors.has(name)) {
    throw syntaxError(
      `"${name}()" is not available in this level at ${describeLocation(
        line,
        column
      )}.`
    );
  }
};

/* ------------------------------------------------------------------ */
/* Post-parse validation: known functions, arity, recursion, purity.  */
/* ------------------------------------------------------------------ */

type CallRecord = {
  name: string;
  args: GameExpression[];
  expression: boolean;
  owner: string | null;
};

const collectProgramCalls = (program: {
  statements: GameStatement[];
  functions: GameFunction[];
}): CallRecord[] => {
  const calls: CallRecord[] = [];

  const walkExpression = (
    expression: GameExpression,
    owner: string | null
  ) => {
    switch (expression.kind) {
      case "call":
        calls.push({
          name: expression.name,
          args: expression.args,
          expression: true,
          owner,
        });
        expression.args.forEach((arg) => walkExpression(arg, owner));
        break;
      case "not":
      case "negate":
        walkExpression(expression.operand, owner);
        break;
      case "binary":
        walkExpression(expression.left, owner);
        walkExpression(expression.right, owner);
        break;
      default:
        break;
    }
  };

  const walkStatements = (statements: GameStatement[], owner: string | null) => {
    for (const statement of statements) {
      if (statement.kind === "call") {
        calls.push({
          name: statement.name,
          args: statement.args,
          expression: false,
          owner,
        });
        statement.args.forEach((arg) => walkExpression(arg, owner));
      } else if (statement.kind === "if") {
        walkExpression(statement.test, owner);
        walkStatements(statement.consequent, owner);
        walkStatements(statement.alternate, owner);
      } else if (statement.kind === "return" && statement.value) {
        walkExpression(statement.value, owner);
      } else if (statement.kind === "declare" && statement.value) {
        walkExpression(statement.value, owner);
      } else if (statement.kind === "assign") {
        walkExpression(statement.value, owner);
      } else if (statement.kind === "action") {
        statement.args.forEach((arg) => walkExpression(arg, owner));
      } else if (statement.kind === "for") {
        if (statement.init) walkStatements([statement.init], owner);
        if (statement.test) walkExpression(statement.test, owner);
        if (statement.update) walkStatements([statement.update], owner);
        walkStatements(statement.body, owner);
      } else if (statement.kind === "while") {
        walkExpression(statement.test, owner);
        walkStatements(statement.body, owner);
      }
    }
  };

  walkStatements(program.statements, null);

  for (const fn of program.functions) {
    walkStatements(fn.body, fn.name);
  }

  return calls;
};

const validateUserCalls = (
  statements: GameStatement[],
  functions: GameFunction[],
  functionMap: Map<string, GameFunction>
) => {
  const calls = collectProgramCalls({ statements, functions });

  for (const call of calls) {
    const fn = functionMap.get(call.name);

    if (!fn) {
      throw syntaxError(
        `"${call.name}()" is not a function. Define it with function ${call.name}() { ... } or check the spelling.`
      );
    }

    if (call.args.length !== fn.params.length) {
      throw syntaxError(
        `"${call.name}()" needs ${fn.params.length} argument${
          fn.params.length === 1 ? "" : "s"
        }, but it got ${call.args.length}.`
      );
    }
  }

  const edges = new Map<string, Set<string>>();

  for (const fn of functions) {
    edges.set(fn.name, new Set());
  }

  for (const call of calls) {
    if (call.owner && functionMap.has(call.name)) {
      edges.get(call.owner)?.add(call.name);
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();

  const visit = (name: string) => {
    if (visited.has(name)) return;

    if (visiting.has(name)) {
      throw syntaxError(
        `"${name}" calls itself in a loop. Recursion is not allowed — use a plain sequence of calls.`
      );
    }

    visiting.add(name);

    for (const next of edges.get(name) ?? []) {
      visit(next);
    }

    visiting.delete(name);
    visited.add(name);
  };

  for (const fn of functions) {
    visit(fn.name);
  }

  const impure = new Map<string, boolean>();

  const functionHasCommands = (
    name: string,
    checking: Set<string>
  ): boolean => {
    const cached = impure.get(name);
    if (cached !== undefined) return cached;

    const fn = functionMap.get(name);
    if (!fn || checking.has(name)) return false;

    checking.add(name);

    const scan = (body: GameStatement[]): boolean =>
      body.some((statement) => {
        if (statement.kind === "command" || statement.kind === "action") {
          return true;
        }

        if (statement.kind === "call") {
          return functionHasCommands(statement.name, checking);
        }

        if (statement.kind === "if") {
          return scan(statement.consequent) || scan(statement.alternate);
        }

        if (statement.kind === "for" || statement.kind === "while") {
          return scan(statement.body);
        }

        return false;
      });

    const result = scan(fn.body);
    checking.delete(name);
    impure.set(name, result);
    return result;
  };

  for (const call of calls) {
    if (!call.expression) continue;

    const fn = functionMap.get(call.name);
    if (!fn) continue;

    if (functionHasCommands(fn.name, new Set())) {
      throw syntaxError(
        `"${call.name}()" runs game commands, so it cannot be used as a check or return value. Make a separate function that only returns true/false.`
      );
    }
  }
};
