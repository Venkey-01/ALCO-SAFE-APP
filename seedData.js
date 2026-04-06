const { initializeApp } = require("firebase/app");
const { getDatabase, ref, set, push } = require("firebase/database");

const firebaseConfig = {
  apiKey: "AIzaSyA78E-q4kXZLTkqkMgE1bB7X5xitLTlF00",
  authDomain: "iot-projects-8a59c.firebaseapp.com",
  projectId: "iot-projects-8a59c",
  storageBucket: "iot-projects-8a59c.firebasestorage.app",
  messagingSenderId: "358863398683",
  appId: "1:358863398683:web:418e8be07875c9b89655be",
  databaseURL: "https://iot-projects-8a59c-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const seedData = async () => {
  try {
    // 1. Sensor data (as ESP32 would write)
    await set(ref(db, 'sensor'), {
      ppm: 120,
      status: "SAFE",
      driverPresent: true,
      timestamp: Date.now()
    });
    console.log("✅ sensor/ seeded");

    // 2. Config
    await set(ref(db, 'config'), {
      threshold: 400,
      buzzerEnabled: true,
      notifications: true,
      calibrationOffset: 0
    });
    console.log("✅ config/ seeded");

    // 3. Module heartbeat
    await set(ref(db, 'module'), {
      online: true,
      ipAddress: "192.168.1.42",
      firmwareVersion: "1.0.3",
      uptime: 3620,
      lastSeen: Date.now(),
      wifiSSID: "HomeNetwork",
      wifiSignal: -62
    });
    console.log("✅ module/ seeded");

    // 4. Commands (default state)
    await set(ref(db, 'commands'), {
      relayOverride: "AUTO",
      buzzerTest: false,
      restart: false
    });
    console.log("✅ commands/ seeded");

    // 5. Sample alerts
    const alertsRef = ref(db, 'alerts');
    await push(alertsRef, { ppm: 620, timestamp: Date.now() - 86400000, severity: "HIGH" });
    await push(alertsRef, { ppm: 450, timestamp: Date.now() - 43200000, severity: "MEDIUM" });
    await push(alertsRef, { ppm: 780, timestamp: Date.now() - 3600000, severity: "HIGH" });
    console.log("✅ alerts/ seeded");

    console.log("\n🎉 All mock data seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
