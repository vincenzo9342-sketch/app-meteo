import { getWeatherForMultipleCities } from "./weatherService.js";

async function main() {
  // Legge le città passate da terminale (es. node --env-file=.env index.js Roma Milano Napoli)
  const cities = process.argv.slice(2);

  if (cities.length === 0) {
    console.log("Uso: npm start -- <Città1> [Città2] [Città3]...");
    console.log("Esempio: npm start -- Roma Milano Londra");
    process.exit(1);
  }

  console.log(`\nRecupero previsioni meteo per: ${cities.join(", ")}...\n`);

  const reports = await getWeatherForMultipleCities(cities);

  for (const report of reports) {
    if (report.success) {
      const { city, country, temp, feelsLike, humidity, description, fromCache } = report.data;
      const cacheTag = fromCache ? " [Dalla Cache]" : "";
      console.log(`📍 ${city} (${country})${cacheTag}`);
      console.log(`   🌡️  Temperatura: ${temp}°C (Percepita: ${feelsLike}°C)`);
      console.log(`   💧 Umidità: ${humidity}%`);
      console.log(`   ☁️  Condizioni: ${description}\n`);
    } else {
      console.error(`❌ Errore per "${report.city}": ${report.error}\n`);
    }
  }
}

main();
