import {test, describe, expect, beforeEach} from 'vitest'

import Program from '../../src/GameLogic/Progam.js';
import Matter, { Engine } from 'matter-js';
import CreateSprite from '../../src/GameLogic/blocks/CreateSprite.js';
import BlockCreator from '../../src/GameLogic/blocks/BlockCreator.js';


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

let blockCreator;

beforeEach(()=>{
  blockCreator = new BlockCreator();
})

test('create createSprite instance', ()=>{
  const actual = blockCreator.createBlock(BLOCK);
  expect(actual).toBeInstanceOf(CreateSprite)
})
