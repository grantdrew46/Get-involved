/* Settings for your copy of the app. */
window.HUB_CONFIG = {
  // Your Google Sheet. The normal link from the browser's address bar works.
  // While the sheet still has the sample rows (or can't be reached), the app
  // shows the data built into index.html instead.
  sheet: 'https://docs.google.com/spreadsheets/d/1zcXj6uI9wY3kqqxLtPTjDVF2OmyvgkIftFLqVHmFlPA/edit',

  // The app's own web address once it's online, for example https://NAME.github.io/get-involved/.
  // Previews and downloaded copies link to it, since only the online version can read the sheet
  // and look up addresses.
  site: 'https://grantdrew46.github.io/Get-involved/',

  // Optional: a different link organizers should use to edit the schedule.
  // When empty, the app links to the sheet above.
  editLink: '',

  // Tab IDs in the sheet, so organizer fix links open the right tab and row.
  tabs: {elections: 2001, officials: 2002},

  // Address lookup on the Vote tab. Only change these if a service moves.
  lookup: {
    // U.S. Census Bureau geocoder: county, city, state and U.S. House districts.
    census: 'https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress',
    // City of Chattanooga map layer for City Council districts, and its district field.
    cityCouncil: 'https://pwgis.chattanooga.gov/arcgis/rest/services/AdminBoundaries/COUNCILMAP/MapServer/0',
    cityField: 'CITYDST',
    // In Hamilton County the Census Bureau's county subdivisions match the County Commission
    // districts, so the commission (and school board) district comes with the address match.
    mcd: true,
    // Hamilton County map service and its layer numbers, used when the above don't answer.
    gis: 'https://mapsdev.hamiltontn.gov/hcwa03/rest/services/Live_HamCo/MapServer',
    commission: 16,
    council: 15
  }
};
