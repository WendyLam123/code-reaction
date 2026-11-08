export default class SpriteRegistry{
    constructor(){
        this.createdSprites = new Map();
        this.gameObjects = new Map();
    }

    addCreatedSprite(name, sprite){
        this.createdSprites.set(name, sprite);
    }

    addGameObjects(name, sprite){
        this.gameObjects.set(name, sprite);
    }

        //Get Created Sprite to update attributes
    getSprite(spriteName, spriteSource) {
        if (spriteSource === "userBlock"){
            return this.createdSprites.get(spriteName);}

        if (spriteSource === "gameBlock") {
            return this.gameObjects.get(spriteName);
        }

        return undefined;
    }

    getCreatedSprites(){
        return this.createdSprites.values();
    }

    clearCreatedSprites(){
        this.createdSprites.clear();
    }

    clear(){
        this.createdSprites.clear();
        this.gameObjects.clear();
    }
}