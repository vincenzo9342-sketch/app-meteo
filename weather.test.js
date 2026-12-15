import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { getWeatherForCity, getWeatherForMultipleCities, clearCache } from "./weatherService.js";

describe("Test Servizio Meteo", () => {
  beforeEach(() => {
    clearCache();
  });

  // Test 1: Recupero dati con successo e funzionamento della cache
  it("dovrebbe recuperare i dati meteo validi e usare la cache alla seconda chiamata", async () => {
    let apiCalls = 0;
    const mockFetch = async () => {
      apiCalls++;
      return {
        ok: true,
        json: async () => ({
          name: "Roma",
          sys: { country: "IT" },
          main: { temp: 22.4, feels_like: 21.8, humidity: 55 },
          weather: [{ description: "cielo sereno" }]
        })
      };
    };

    const firstResult = await getWeatherForCity("Roma", "fake-api-key", mockFetch);
    assert.equal(firstResult.city, "Roma");
    assert.equal(firstResult.temp, 22);
    assert.equal(firstResult.fromCache, false);
    assert.equal(apiCalls, 1);

    // Seconda chiamata: deve leggere dalla cache senza chiamare l'API
    const secondResult = await getWeatherForCity("Roma", "fake-api-key", mockFetch);
    assert.equal(secondResult.fromCache, true);
    assert.equal(apiCalls, 1);
  });

  // Test 2: Gestione errore città non trovata (404)
  it("dovrebbe gestire correttamente l'errore 404 quando la città non esiste", async () => {
    const mockFetch404 = async () => ({
      ok: false,
      status: 404
    });

    await assert.rejects(
      async () => await getWeatherForCity("CittaInesistente", "fake-api-key", mockFetch404),
      /Città "CittaInesistente" non trovata/
    );
  });

  // Test 3: Ricerca multi-città con gestione mista (successo + errore)
  it("dovrebbe gestire richieste multi-città anche se una città fallisce", async () => {
    const mockMultiFetch = async (url) => {
      if (url.includes("Milano")) {
        return {
          ok: true,
          json: async () => ({
            name: "Milano",
            sys: { country: "IT" },
            main: { temp: 18, feels_like: 17, humidity: 60 },
            weather: [{ description: "poco nuvoloso" }]
          })
        };
      }
      return { ok: false, status: 404 };
    };

    const results = await getWeatherForMultipleCities(["Milano", "Atlantide"], "fake-api-key", mockMultiFetch);
    assert.equal(results.length, 2);
    assert.equal(results[0].success, true);
    assert.equal(results[0].data.city, "Milano");
    assert.equal(results[1].success, false);
  });
});
