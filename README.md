# App Meteo CLI (JavaScript / Node.js)

Applicazione da riga di comando per consultare le previsioni meteo in tempo reale per una o più città, dotata di sistema di caching in memoria, gestione completa degli errori e test automatici.

## Funzionalità principali
- **Chiamata API in tempo reale:** Recupera temperatura, temperatura percepita, umidità e condizioni meteo tramite OpenWeatherMap API.
- **Ricerca Multi-Città:** Permette di interrogare più località contemporaneamente in parallelo.
- **Caching in memoria:** Memorizza i risultati per 5 minuti per ridurre le chiamate API ridondanti e velocizzare le risposte.
- **Gestione robusta degli errori:** Gestisce città inesistenti (404), chiavi API non valide (401), errori di rete e input non validi.

## Requisiti e Installazione
1. Assicurati di avere **Node.js (v20.6 o superiore)** installato.
2. Ottieni una chiave API gratuita su [OpenWeatherMap](https://openweathermap.org).
3. Crea un file `.env` nella cartella principale del progetto e inserisci la tua chiave:
   ```env
   OPENWEATHER_API_KEY=la_tua_chiave_api
   ```

## Utilizzo
Esegui l'app passando una o più città come argomenti:

```bash
npm start -- Roma
```

Per consultare più città contemporaneamente (anche con nomi composti tra virgolette):
```bash
npm start -- Roma Milano "New York" Tokyo
```

### Esempio di output
```text
Recupero previsioni meteo per: Roma, Milano...

📍 Roma (IT)
   🌡️  Temperatura: 22°C (Percepita: 21°C)
   💧 Umidità: 55%
   ☁️  Condizioni: cielo sereno
```

## Esecuzione dei Test
Il progetto include 3 test automatici per verificare la chiamata API, il caching, la gestione degli errori 404 e la ricerca multi-città:

```bash
npm test
```

## Sicurezza, Etica e Licenza
- **Gestione Sicura delle Credenziali:** La chiave API è salvata in un file `.env` escluso dal controllo di versione tramite `.gitignore`, evitando esposizioni accidentali nel codice sorgente.
- **Validazione dell'Input:** I nomi delle città vengono sanitizzati tramite espressioni regolari prima di essere inviati all'API.
- **Uso Responsabile dell'IA:** Questo progetto è stato sviluppato con il supporto di un assistente IA; tutto il codice è stato revisionato, testato e validato manualmente per garantire sicurezza e qualità.
- **Licenza:** Distribuito sotto licenza MIT.
