
import Block from "./Block.js";
import ConditionCreator from "./ConditionCreator.js";
import BlockCreator from "./BlockCreator.js";

export default class IfStatement extends Block {
  constructor(block) {
    super(block);

    this.condition = this.values.condition ?? null;
    this.actions = this.values.actions ?? [];

    this.conditionCreator = new ConditionCreator();
    this.blockCreator = new BlockCreator();

    this.conditions = [];
    this.actionInstances = [];
  }

  validate(validator) {
    // Check required condition and actions
    if (!this.condition || this.actions.length < 1) {
      this.addError(
        validator,
        "Each if statement should have at least 1 condition and action.",
      );
      return false;
    }

    this.conditions = [];
    this.actionInstances = [];

    validator.setInsideIf(true);

    try {
      // Validate condition
      const condition = this.conditionCreator.createCondition(
        this.condition,
        this.id,
      );

      if (!condition) {
        this.addError(validator, "Invalid condition type.");
        return false;
      }

      if (!condition.validate(validator)) {
        return false;
      }

      this.conditions.push(condition);

      // Validate actions
      for (const rawAction of this.actions) {
        const action = this.blockCreator.createBlock(
          rawAction,
          this.id,
        );

        if (!action) {
          this.addError(
            validator,
            `Unsupported action type "${rawAction.type}".`,
          );
          return false;
        }

        if (!action.validate(validator)) {
          return false;
        }

        this.actionInstances.push(action);
      }

      return true;
    } finally {
      validator.setInsideIf(false);
    }
  }

  execute(program) {
    const allConditionsMet = this.conditions.every((condition) =>
      condition.evaluate(program),
    );

    if (!allConditionsMet) {
      return true;
    }

    for (const action of this.actionInstances) {
      action.execute(program);
    }

    return true;
  }
}
