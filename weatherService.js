// Cache in memoria per evitare chiamate API duplicate entro 5 minuti
const weatherCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Valida il nome della città per prevenire input non validi o caratteri pericolosi.
 * @param {string} city
 * @returns {string} Nome città ripulito
 */
export function validateCity(city) {
    if (!city || typeof city !== "string" || city.trim().length === 0) {
        throw new Error("Il nome della città non può essere vuoto.");
    }
    // Consente solo lettere, spazi, trattini e apostrofi (sicurezza input)
    const sanitized = city.trim();
    if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(sanitized)) {
        throw new Error(`Nome città non valido: "${sanitized}". Usa solo lettere.`);
    }
    return sanitized;
}

/**
 * Recupera i dati meteo per una singola città usando l'API di OpenWeatherMap.
 * @param {string} city - Nome della città
 * @param {string} apiKey - Chiave API OpenWeatherMap
 * @param {Function} fetchFn - Funzione fetch (iniettabile per i test)
 */
export async function getWeatherForCity(city, apiKey = process.env.OPENWEATHER_API_KEY, fetchFn = fetch) {
    if (!apiKey || apiKey === "inserisci_qui_la_tua_chiave_api") {
        throw new Error("Chiave API mancante. Configura OPENWEATHER_API_KEY nel file .env.");
    }

    const cleanCity = validateCity(city);
    const cacheKey = cleanCity.toLowerCase();

    // Controllo nella cache (Funzionalità avanzata)
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return { ...cached.data, fromCache: true };
    }

    const urlObj = new URL("https://api.openweathermap.org/data/2.5/weather");
    urlObj.searchParams.set("q", cleanCity);
    urlObj.searchParams.set("appid", apiKey);
    urlObj.searchParams.set("units", "metric");
    urlObj.searchParams.set("lang", "it");
    const url = urlObj.toString();

    let response;
    try {
        response = await fetchFn(url);
    } catch (networkError) {
        throw new Error(`Errore di rete durante il contatto con il servizio meteo: ${networkError.message}`);
    }

    // Gestione errori HTTP specifici
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`Città "${cleanCity}" non trovata.`);
        }
        if (response.status === 401) {
            throw new Error("Chiave API non valida o non autorizzata.");
        }
        throw new Error(`Errore API (${response.status}): impossibile recuperare il meteo.`);
    }

    const data = await response.json();

    const formattedResult = {
        city: data.name,
        country: data.sys?.country || "",
        temp: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        description: data.weather[0]?.description || "N/D",
        fromCache: false
    };

    // Salvataggio in cache
    weatherCache.set(cacheKey, { data: formattedResult, timestamp: Date.now() });

    return formattedResult;
}

/**
 * Recupera il meteo per più città contemporaneamente (Funzionalità avanzata).
 * @param {string[]} cities
 * @param {string} apiKey
 * @param {Function} fetchFn
 */
export async function getWeatherForMultipleCities(cities, apiKey = process.env.OPENWEATHER_API_KEY, fetchFn = fetch) {
    const results = await Promise.allSettled(
        cities.map((city) => getWeatherForCity(city, apiKey, fetchFn))
    );

    return results.map((res, index) => {
        if (res.status === "fulfilled") {
            return { success: true, data: res.value };
        }
        return { success: false, city: cities[index], error: res.reason.message };
    });
}

/**
 * Svuota la cache (utile per i test).
 */
export function clearCache() {
    weatherCache.clear();
}
