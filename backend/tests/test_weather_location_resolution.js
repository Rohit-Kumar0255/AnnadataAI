const assert = require('assert');
const weatherService = require('../src/services/weatherService');

async function run() {
  const originalFetch = global.fetch;
  let fetchCount = 0;
  global.fetch = async (url) => {
    fetchCount++;
    assert(url.includes('name=Bijnor'), 'Geocoding request must use the selected district');
    return {
      ok: true,
      json: async () => ({
        results: [{
          name: 'Bijnor',
          country_code: 'IN',
          admin1: 'Uttar Pradesh',
          latitude: 29.373,
          longitude: 78.13636
        }]
      })
    };
  };

  try {
    const location = await weatherService.resolveDistrictLocation('Bijnor', 'Uttar Pradesh');
    assert.strictEqual(location.districtName, 'Bijnor');
    assert.strictEqual(location.state, 'Uttar Pradesh');
    assert.strictEqual(location.lat, 29.373);
    assert.strictEqual(location.lon, 78.13636);

    await weatherService.resolveDistrictLocation('Bijnor', 'Uttar Pradesh');
    assert.strictEqual(fetchCount, 1, 'Resolved district coordinates should be cached');

    await assert.rejects(
      weatherService.resolveDistrictLocation('Bijnor', 'Maharashtra'),
      /Could not resolve district/
    );
  } finally {
    global.fetch = originalFetch;
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
