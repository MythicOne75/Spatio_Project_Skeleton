import Command from "./Command";

export default class AddParkingCommand extends Command {
  constructor(parkingSpaces) {
    super("Add Parking");

    this.parkingSpaces = parkingSpaces;
  }

  async execute(project) {
    if (!project.building) return project;

    project.building.design.parking += this.parkingSpaces;

    project.updateTimestamp();

    return project;
  }

  async undo(project) {
    if (!project.building) return project;

    project.building.design.parking -= this.parkingSpaces;

    project.updateTimestamp();

    return project;
  }
}