import CreateSprite from "./CreateSprite";
import DeclearVariable from "./DeclearVariable";
import SetVelocity from "./SetVelocity";
import SetRotation from "./SetRotation";
import IfStatement from "./IfStatement";

export default class BlockCreator {
  createBlock(rawBlock, parentIfId = null) {
    switch (rawBlock.type) {
      case "declaration":
        return new DeclearVariable(rawBlock);

      case "create_sprite":
        return new CreateSprite(rawBlock);

      case "set_velocity":
        return new SetVelocity(rawBlock, parentIfId);

      case "set_rotation":
        return new SetRotation(rawBlock, parentIfId);

      case "if":
        return new IfStatement(rawBlock);

      default:
        return null;
    }
  }
}