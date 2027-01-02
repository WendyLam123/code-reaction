
import BlockCreator from "./BlockCreator.js";
import SpriteRegistry from "./SpriteRegistry.js";

const createPlan = () => ({
  global: [],
  setup: [],
  update: [],
  draw: [],
});

export default class Validator {
  constructor(spriteRegistry = new SpriteRegistry()) {
    this.spriteRegistry = spriteRegistry;

    this.errors = new Map();
    this.resetContext();
    this.plan = createPlan();

    this.blockCreator = new BlockCreator();
  }

  resetContext() {
    this.validationContext = {
      declaredVariables: new Set(),
      scheduledSprites: new Set(),
      insideIf: false,
    };
  }

  reset() {
    this.errors.clear();
    this.resetContext();
    this.plan = createPlan();
  }

  addContext(type, value) {
    const contexts = {
      create_sprite: this.validationContext.scheduledSprites,
      declare_variable: this.validationContext.declaredVariables,
    };

    if (type === "if") {
      this.setInsideIf(true);
      return;
    }

    const context = contexts[type];

    if (!context) {
      throw new Error(`Unknown context type: ${type}`);
    }

    context.add(value);
  }

  setInsideIf(value) {
    this.validationContext.insideIf = value;
  }

  checkContext(contextType, contextKey) {
    switch (contextType) {
      case "create_sprite":
        return this.validationContext.scheduledSprites.has(contextKey);

      case "declare_variable":
        return this.validationContext.declaredVariables.has(contextKey);

      case "if":
        return this.validationContext.insideIf;

      default:
        throw new Error(`Unknown context type: ${contextType}`);
    }
  }

  addError(blockId, message) {
    this.errors.set(blockId, message);
  }

  getErrors() {
    return this.errors;
  }

  getSprite(name, source) {
    if (source === "gameBlock") {
      return this.spriteRegistry.getSprite(name, source);
    }

    return undefined;
  }

  validate(blocks) {
    this.reset();

    for (const rawBlock of blocks) {
      if (!rawBlock || typeof rawBlock !== "object") {
        this.addError("unknown", "Block must be an object.");
        continue;
      }

      if (!Object.hasOwn(this.plan, rawBlock.belong)) {
        this.addError(rawBlock.id, `Unknown phase: ${rawBlock.belong}`);
        continue;
      }

      const block = this.blockCreator.createBlock(rawBlock);

      if (!block) {
        this.addError(rawBlock.id, `Unknown block type: ${rawBlock.type}`);
        continue;
      }

      if (block.validate(this) === false) {
        continue;
      }

      this.plan[rawBlock.belong].push(block);
    }

    return this.errors.size === 0;
  }
}
