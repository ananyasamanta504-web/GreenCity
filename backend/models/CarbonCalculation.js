import mongoose from 'mongoose';

const carbonCalculationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    location: {
      country: { type: String, trim: true, default: 'Global' },
      countryCode: { type: String, trim: true, uppercase: true, default: '' },
      city: { type: String, trim: true, default: '' }
    },
    unitSystem: {
      type: String,
      enum: ['metric', 'imperial'],
      default: 'metric'
    },
    inputs: {
      transport: {
        carKmPerWeek: { type: Number, min: 0, default: 0 },
        carFuelType: {
          type: String,
          enum: ['petrol', 'diesel', 'hybrid', 'electric'],
          default: 'petrol'
        },
        motorcycleKmPerWeek: { type: Number, min: 0, default: 0 },
        busKmPerWeek: { type: Number, min: 0, default: 0 },
        trainKmPerWeek: { type: Number, min: 0, default: 0 },
        metroKmPerWeek: { type: Number, min: 0, default: 0 },
        airTravelKmPerYear: { type: Number, min: 0, default: 0 },
        walkingKmPerWeek: { type: Number, min: 0, default: 0 },
        cyclingKmPerWeek: { type: Number, min: 0, default: 0 }
      },
      electricity: {
        monthlyKwh: { type: Number, min: 0, default: 0 },
        gridFactorKgPerKwh: { type: Number, min: 0, required: true },
        gridFactorSource: { type: String, default: 'Global average reference' }
      },
      lifestyle: {
        diet: {
          type: String,
          enum: ['vegan', 'vegetarian', 'pescatarian', 'moderate_meat', 'high_meat'],
          default: 'moderate_meat'
        },
        consumptionHabit: {
          type: String,
          enum: ['minimalist', 'average', 'frequent'],
          default: 'average'
        }
      },
      waste: {
        weeklyWasteKg: { type: Number, min: 0, default: 0 },
        managementMethod: {
          type: String,
          enum: ['landfill', 'mixed_recycling', 'compost_and_recycle', 'zero_waste'],
          default: 'mixed_recycling'
        }
      }
    },
    results: {
      dailyKgCo2e: { type: Number, required: true, min: 0 },
      monthlyKgCo2e: { type: Number, required: true, min: 0 },
      annualKgCo2e: { type: Number, required: true, min: 0 },
      breakdownAnnualKg: {
        transportation: { type: Number, required: true, min: 0 },
        electricity: { type: Number, required: true, min: 0 },
        lifestyle: { type: Number, required: true, min: 0 },
        waste: { type: Number, required: true, min: 0 }
      }
    },
    assumptionsVersion: {
      type: String,
      default: '2025.1'
    }
  },
  { timestamps: true }
);

carbonCalculationSchema.index({ userId: 1, createdAt: -1 });
carbonCalculationSchema.index({ 'location.countryCode': 1, createdAt: -1 });

export const CarbonCalculation = mongoose.model('CarbonCalculation', carbonCalculationSchema);
