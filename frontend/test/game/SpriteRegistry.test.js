import {test, describe, expect, beforeEach} from 'vitest'

import Program from '../../src/GameLogic/Progam.js';
import Matter, { Engine } from 'matter-js';
import CreateSprite from '../../src/GameLogic/blocks/CreateSprite.js';
import SpriteRegistry from '../../src/GameLogic/blocks/SpriteRegistry.js';


const CODE_BLOCKS = [
  {
      id: 1,
      type: "declaration",
      belong: "global",
      order: 1,
      values: { 
        name: "block" 
      }
  },
  {
    id: 2,
    belong: "setup",
    type: "create_sprite",
    order: 2,
    values: {
      name: "block",
      x: 100,
      y: 200,
      width: 50,
      height: 160,
    },
  }
];

const BLOCK = {
    id: 2,
    belong: "setup",
    type: "create_sprite",
    order: 2,
    values: {
      name: "block",
      x: 100,
      y: 200,
      width: 50,
      height: 160,
    },
}

let spriteRegistry;

beforeEach(()=>{
  spriteRegistry = new SpriteRegistry();
})

test('get a existed sprite', ()=>{
    let sprite = Matter.Bodies.rectangle(100, 200, 50, 160);
    spriteRegistry.addCreatedSprite(BLOCK.values.name, sprite);

    const actual = spriteRegistry.getSprite(BLOCK.values.name, 'userBlock');
    
    expect(actual).toBe(sprite);
    })