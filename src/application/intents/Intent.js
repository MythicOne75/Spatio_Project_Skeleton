export default class Intent {
  constructor(type, confidence = 1.0) {
    this.type = type;
    this.confidence = confidence;

    this.commands = [];

    this.entities = {};

    this.reasoning = "";
  }

  addCommand(command) {
    this.commands.push(command);
  }
}