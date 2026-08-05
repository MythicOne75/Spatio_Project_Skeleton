import Command from "./Command";

export default class OptimizeROICommand extends Command {
  constructor() {
    super("Optimize ROI");
  }

  async execute(project) {
    if (!project.building) return project;

    project.building.financial.roi += 1.5;

    project.updateTimestamp();

    return project;
  }
}