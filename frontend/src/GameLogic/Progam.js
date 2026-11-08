import Matter from "matter-js";
import SpriteRegistry from "./blocks/SpriteRegistry.js";
import Validator from "./blocks/Validator.js";

export default class Program {
  constructor(blocks = [], engine) {
    this.blocks = blocks;
    this.engine = engine;

    this.spriteRegistry = new SpriteRegistry();
    this.validator = new Validator(this.spriteRegistry);

    this.variables = new Map();
    this.isRunning = false;
  }

  //Allow validator to access gameObjects.
  registerGameObject(name, sprite) {
    this.spriteRegistry.addGameObjects(name, sprite);
  }

  getSprite(name, source){
    return this.spriteRegistry.getSprite(name, source);
  }

  //Add context for validator to track which variables are declared, which sprites are created.
  addContext(contextType, context) {
    this.validator.addContext(contextType, context);
  }

  getErrors(){
    return this.validator.getErrors();
  }

  //Compile Blocks and validate dependencies
  compileBlocks() {
    return this.validator.compileBlocks(this.blocks);
  }

  //Run setup code
  setup() {
    if (this.getErrors().size > 0) return false;

    this.isRunning = true;

    for (const block of this.validator.plan.global) {
      block.execute(this);
    }

    for (const block of this.validator.plan.setup) {
      block.execute(this);
    }
    return true;
  }

  //Run update code
  update() {
    for (const block of this.validator.plan.update) {
      block.execute(this);
    }
    return true;
  }

  draw() {
    for (const block of this.validator.plan.draw) {
      block.execute(this);
    }
    return true;
  }

  //Reset everthing before running the program again
  reset() {
    //get all created sprite from registry and remove them.
    for (const sprite of this.spriteRegistry.getCreatedSprites()){
      Matter.Composite.remove(this.engine.world, sprite);
    }

    this.spriteRegistry.clear();
    this.variables.clear();
    this.isRunning = false;
    this.validator.reset();
  }
}
