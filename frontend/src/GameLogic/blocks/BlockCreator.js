import CreateSprite from "./CreateSprite";
import DeclearVariable from "./DeclearVariable";
import SetVelocity from "./SetVelocity";
import SetRotation from "./SetRotation";
import IfStatement from "./IfStatement";

export default class BlockCreator {
  createBlock(rawBlock) {
    switch (rawBlock.type) {
      case "declaration":
        return new DeclearVariable(rawBlock);

      case "create_sprite":
        return new CreateSprite(rawBlock);

      case "set_velocity":
        return new SetVelocity(rawBlock);

      case "set_rotation":
        return new SetRotation(rawBlock);

      case "if":
        return new IfStatement(rawBlock);

      default:
        return null;
    }
  }
}