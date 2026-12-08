const parcelEvents = require("../events/parcelEvents");

parcelEvents.on("parcel-booked", ({ trackingId, destinationCity, customerEmail }) => {
  try {
    const startTime = new Date().toISOString();
    console.log(`[NOTIFY] start - ${startTime} - ${trackingId} (${customerEmail} -> ${destinationCity})`);

    setTimeout(() => {
      try {
        const doneTime = new Date().toISOString();
        console.log(`[NOTIFY] done - ${doneTime} - ${trackingId}`);
      } catch (innerError) {
        console.error(`[NOTIFY] error - ${innerError.message}`);
      }
    }, 2000);
  } catch (error) {
    console.error(`[NOTIFY] error - ${error.message}`);
  }
});
