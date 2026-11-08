import Block from "./Block";

export default class DeclearVariable extends Block{
    constructor(block){
        super(block);
        this.name = this.values.name;
    }

    validate(validator){
        //check if this variable is declared already, if so: add error;
        if (validator.checkContext('declare_variable', this.name)){
            validator.addError(this.id, `Variable "${this.name}" has already been declared. Don't declare it again!`);  
            return false;      
        }
        
        validator.addContext('declare_variable', this.name);

        return true;
    }

    execute(program) {
        if (!program.variables.has(this.name)) {
            program.variables.set(this.name, null);
        }
    }

}