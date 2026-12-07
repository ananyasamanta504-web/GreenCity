import mongoose from 'mongoose';

const environmentalDataSchema = new mongoose.Schema(
  {
    locationKey: {
      type: String,
      required: true,
      index: true
    },
    country: { type: String, trim: true, default: '' },
    countryCode: { type: String, trim: true, uppercase: true, default: '' },
    city: { type: String, trim: true, default: '' },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    source: {
      type: String,
      required: true
    },
    dataType: {
      type: String,
      enum: ['live', 'historical', 'climate_indicator'],
      required: true
    },
    coverage: {
      type: String,
      enum: ['station', 'city_grid', 'country', 'global'],
      default: 'city_grid'
    },
    metrics: {
      aqi: { type: Number, default: null },
      aqiScale: { type: String, default: null },
      pm25: { type: Number, default: null },
      pm10: { type: Number, default: null },
      temperatureC: { type: Number, default: null },
      humidityPercent: { type: Number, default: null },
      windSpeedKmh: { type: Number, default: null },
      weatherDescription: { type: String, default: null },
      co2PerCapitaTonnes: { type: Number, default: null },
      co2Year: { type: String, default: null }
    },
    fetchedAt: {
      type: Date,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 60 * 1000), // 30 mins TTL
      index: { expires: 0 }
    }
  },
  { timestamps: true }
);

environmentalDataSchema.index({ locationKey: 1, source: 1, fetchedAt: -1 });

export const EnvironmentalData = mongoose.model('EnvironmentalData', environmentalDataSchema);
