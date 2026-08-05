export default class Command {
  constructor(name) {
    this.id = crypto.randomUUID();
    this.name = name;
    this.timestamp = new Date();
  }

  async execute(project) {
    return project;
  }

  async undo(project) {
    return project;
  }

  async validate(project) {
    return {
      valid: true,
      errors: [],
    };
  }

  serialize() {
    return {
      id: this.id,
      name: this.name,
      timestamp: this.timestamp,
    };
  }
}