import Intent from "./Intent";
import IntentResult from "./IntentResult";

import IncreaseStoriesCommand from "../commands/IncreaseStoriesCommand";
import AddParkingCommand from "../commands/AddParkingCommand";
import OptimizeROICommand from "../commands/OptimizeROICommand";

export default class IntentInterpreter {

  interpret(text) {

    const result = new IntentResult();

    const intent = new Intent("UNKNOWN");

    const prompt = text.toLowerCase();

    // Stories

    const storyMatch = prompt.match(/(\d+)\s*stories?/);

    if (storyMatch) {

      intent.type = "BUILDING_MODIFICATION";

      intent.entities.stories =
        Number(storyMatch[1]);

      intent.addCommand(

        new IncreaseStoriesCommand(

          Number(storyMatch[1])

        )

      );

    }

    // Parking

    const parkingMatch = prompt.match(/(\d+)\s*parking/);

    if (parkingMatch) {

      intent.type = "PARKING";

      intent.entities.parking =
        Number(parkingMatch[1]);

      intent.addCommand(

        new AddParkingCommand(

          Number(parkingMatch[1])

        )

      );

    }

    // ROI

    if (

      prompt.includes("optimize roi") ||

      prompt.includes("maximize roi")

    ) {

      intent.type = "FINANCIAL";

      intent.addCommand(

        new OptimizeROICommand()

      );

    }

    result.intent = intent;

    return result;

  }

}