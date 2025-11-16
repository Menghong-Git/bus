// utils/initializeData.ts
import { api } from "@/app/lib/api";

// utils/initializeData.ts - Updated with correct field names
export const initializeSampleData = async () => {
  try {
    console.log("🚀 Initializing sample data...");

    // Create sample stations
    const stations = [
      {
        city: "New York",
        name: "NY Central Station",
        address: "123 Main St, New York, NY",
      },
      {
        city: "Boston",
        name: "Boston South Station",
        address: "456 Oak St, Boston, MA",
      },
      {
        city: "Washington DC",
        name: "DC Union Station",
        address: "789 Pine St, Washington, DC",
      },
    ];

    const createdStations = [];
    for (const station of stations) {
      try {
        const createdStation = await api.createStation(station);
        createdStations.push(createdStation);
        console.log("✅ Created station:", createdStation.name);
      } catch (error) {
        console.log("Station might already exist:", station.name);
      }
    }

    // Create sample routes
    if (createdStations.length >= 2) {
      const routes = [
        {
          originId: createdStations[0].id,
          destinationId: createdStations[1].id,
          distance: 215,
          estimatedDuration: 240,
        },
        {
          originId: createdStations[0].id,
          destinationId: createdStations[2].id,
          distance: 225,
          estimatedDuration: 270,
        },
      ];

      const createdRoutes = [];
      for (const route of routes) {
        try {
          const createdRoute = await api.createRoute(route);
          createdRoutes.push(createdRoute);
          console.log("✅ Created route:", createdRoute.id);
        } catch (error) {
          console.log("Route might already exist");
        }
      }

      // Create sample buses - UPDATED FIELD NAMES
      const buses = [
        {
          name: "Express Coach 101",
          licensePlate: "NYC123",
          capacity: 40,
          amenities: [
            "WiFi",
            "Air Conditioning",
            "USB Charging",
            "Reclining Seats",
          ],
          // Remove 'type' and 'driverPhone'
        },
        {
          name: "Comfort Liner 202",
          licensePlate: "BOS456",
          capacity: 35,
          amenities: ["WiFi", "Air Conditioning", "TV", "Snack Service"],
          // Remove 'type' and 'driverPhone'
        },
      ];

      const createdBuses = [];
      for (const bus of buses) {
        try {
          const createdBus = await api.createBus(bus);
          createdBuses.push(createdBus);
          console.log("✅ Created bus:", createdBus.name);
        } catch (error) {
          console.log("Bus might already exist:", bus.name);
        }
      }

      console.log("🎉 Sample data initialization completed!");
      return {
        stations: createdStations,
        routes: createdRoutes,
        buses: createdBuses,
      };
    }
  } catch (error) {
    console.error("❌ Failed to initialize sample data:", error);
  }
};
