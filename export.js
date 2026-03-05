const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { backup } = require("firestore-export-import");

const serviceAccount = require("./PrivateKeys/odocDB.json");
const exportDir = "./backup/odoc";

const fs = require("fs");
initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

async function startExport() {
  try {
    console.log("🔍 Fetching collections...");
    const collections = await db.listCollections();
    console.log(
      `✅ Found ${collections.length} collections. Starting export...`,
    );

    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir);
    }

    for (const collection of collections) {
      const collectionName = collection.id;
      console.log(` Exporting collection: ${collectionName}...`);

      try {
        const data = await backup(db, collectionName);
        const fileName = `${exportDir}/${collectionName}.json`;
        fs.writeFileSync(fileName, JSON.stringify(data, null, 2));
        console.log(
          `✔️  Successfully exported ${collectionName} to ${fileName}`,
        );
      } catch (err) {
        console.error(`❌ Error exporting ${collectionName}:`, err.message);
      }
    }

    console.log("\n✨ All exports completed successfully.");
  } catch (err) {
    console.error("💥 Export process failed:", err.message);
  }
}

startExport();
