require("dotenv").config();
const mongoose = require("mongoose");
const Hub = require("./models/Hub");

const SAMPLE_HUBS = [
  {
    name: "Ahmedabad Central",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "Surat Hub",
    city: "Surat",
    pincode: "395003",
    isOperational: true,
  },
  {
    name: "Pune Hub",
    city: "Pune",
    pincode: "411001",
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for hub seeding...");

    let insertedCount = 0;
    for (const hubData of SAMPLE_HUBS) {
      const existing = await Hub.findOne({ name: hubData.name });
      if (!existing) {
        await Hub.create(hubData);
        insertedCount++;
      }
    }

    const totalHubs = await Hub.countDocuments();
    console.log(`Seeding complete. Newly inserted: ${insertedCount}, Total hubs in Hub collection: ${totalHubs}`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding hubs:", error.message);
    process.exit(1);
  }
};

seedHubs();
