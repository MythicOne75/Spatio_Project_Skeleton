import Command from "./Command";

export default class IncreaseStoriesCommand extends Command {
  constructor(stories) {
    super("Increase Stories");

    this.stories = stories;
  }

  async execute(project) {
    if (!project.building) return project;

    project.building.design.stories += this.stories;

    project.updateTimestamp();

    return project;
  }

  async undo(project) {
    if (!project.building) return project;

    project.building.design.stories -= this.stories;

    project.updateTimestamp();

    return project;
  }
}