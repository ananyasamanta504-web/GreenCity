import { Pledge } from '../models/Pledge.js';
import { GreenLocation } from '../models/GreenLocation.js';
import { PlantationDrive } from '../models/PlantationDrive.js';
import { User } from '../models/User.js';
import { getNasaGlobalEvents } from '../services/environmentService.js';

export async function getGlobalPlatformStats(req, res, next) {
  try {
    const [
      pledgesTotal,
      pledgesDemo,
      verifiedLocationsTotal,
      verifiedLocationsDemo,
      drivesTotal,
      drivesDemo,
      userCountries,
      pledgeCountries,
      nasaEvents
    ] = await Promise.all([
      Pledge.countDocuments({ status: 'active' }),
      Pledge.countDocuments({ status: 'active', isDemo: true }),
      GreenLocation.countDocuments({ verificationStatus: 'verified' }),
      GreenLocation.countDocuments({ verificationStatus: 'verified', isDemo: true }),
      PlantationDrive.countDocuments(),
      PlantationDrive.countDocuments({ isDemo: true }),
      User.distinct('country'),
      Pledge.distinct('country', { status: 'active' }),
      getNasaGlobalEvents(12)
    ]);

    const participatingCountries = new Set(
      [...userCountries, ...pledgeCountries].map((c) => (c || '').trim()).filter((c) => c && c !== 'Global')
    );

    const hasDemoData = pledgesDemo > 0 || verifiedLocationsDemo > 0 || drivesDemo > 0;

    res.json({
      stats: {
        globalEnvironmentalUpdates: nasaEvents.available ? nasaEvents.events.length : 0,
        environmentalUpdatesSource: nasaEvents.source,
        participatingCountries: participatingCountries.size,
        communityPledges: pledgesTotal,
        verifiedCommunityPledges: pledgesTotal - pledgesDemo,
        greenLocations: verifiedLocationsTotal,
        verifiedGreenLocations: verifiedLocationsTotal - verifiedLocationsDemo,
        plantationActivities: drivesTotal,
        verifiedPlantationActivities: drivesTotal - drivesDemo
      },
      transparency: {
        containsDemoSeedData: hasDemoData,
        demoCounts: {
          pledges: pledgesDemo,
          greenLocations: verifiedLocationsDemo,
          plantationDrives: drivesDemo
        },
        note: hasDemoData
          ? 'Totals include clearly labeled sample demo records alongside real user contributions and live NASA EONET environmental updates.'
          : 'All counts reflect real database records and live NASA EONET environmental updates.'
      },
      generatedAt: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
}
