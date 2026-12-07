import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

import { createApp } from '../app.js';
import { ensureBaseCatalog } from '../utils/seed.js';
import { User } from '../models/User.js';

let mongod;
let app;
let userToken;
let adminToken;
let createdGoalId;
let suggestedLocationId;
let challengeId;

before(async () => {
  process.env.NODE_ENV = 'test';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await ensureBaseCatalog();

  // Create an admin account directly for RBAC testing
  const adminHash = await User.hashPassword('AdminStrongPass!99');
  await User.create({
    fullName: 'Global Moderator',
    email: 'moderator@greencity.global',
    passwordHash: adminHash,
    role: 'admin',
    country: 'Norway',
    countryCode: 'NO',
    city: 'Oslo'
  });

  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('GreenCity Global Full-Stack API Integration Tests', () => {
  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('GET /api/locations/countries returns worldwide countries with grid factors', async () => {
    const res = await request(app).get('/api/locations/countries');
    assert.equal(res.status, 200);
    assert.ok(res.body.countries.length >= 40);
    const japan = res.body.countries.find((c) => c.code === 'JP');
    assert.ok(japan);
    assert.equal(typeof japan.gridFactorKgPerKwh, 'number');
  });

  it('POST /api/auth/register & login work for international users', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Sofia Lindqvist',
      email: 'sofia@example.se',
      password: 'SecurePassword123',
      country: 'Sweden',
      countryCode: 'SE',
      city: 'Stockholm',
      language: 'en',
      unitSystem: 'metric'
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.token);
    assert.equal(reg.body.user.country, 'Sweden');
    assert.equal(reg.body.user.role, 'user');
    userToken = reg.body.token;

    // Duplicate email rejected
    const dup = await request(app).post('/api/auth/register').send({
      fullName: 'Sofia Duplicate',
      email: 'sofia@example.se',
      password: 'SecurePassword123',
      country: 'Sweden',
      city: 'Stockholm'
    });
    assert.equal(dup.status, 409);

    // Admin login
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'moderator@greencity.global',
      password: 'AdminStrongPass!99'
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.body.user.role, 'admin');
    adminToken = adminLogin.body.token;
  });

  it('POST /api/carbon/calculate computes regional emissions and saves history', async () => {
    const res = await request(app)
      .post('/api/carbon/calculate')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        unitSystem: 'metric',
        saveToHistory: true,
        location: { country: 'Sweden', countryCode: 'SE', city: 'Stockholm' },
        transport: {
          carDistancePerWeek: 20,
          carFuelType: 'electric',
          metroDistancePerWeek: 30,
          airTravelDistancePerYear: 1000
        },
        electricity: { monthlyKwh: 250 },
        lifestyle: { diet: 'vegetarian', consumptionHabit: 'minimalist' },
        waste: { weeklyWaste: 5, managementMethod: 'compost_and_recycle' }
      });

    assert.equal(res.status, 201);
    assert.ok(res.body.savedId);
    assert.equal(res.body.normalizedInputs.electricity.gridFactorKgPerKwh, 0.041);
    assert.ok(res.body.results.annualKgCo2e > 0);
    assert.ok(Array.isArray(res.body.recommendations));

    const hist = await request(app)
      .get('/api/carbon/history')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(hist.status, 200);
    assert.equal(hist.body.history.length, 1);
  });

  it('Planner goals award points once and prevent duplicate rewards', async () => {
    const create = await request(app)
      .post('/api/planner/goals')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Cycle to work 3 days',
        category: 'public_transport',
        targetValue: 3,
        unit: 'days',
        frequency: 'weekly'
      });
    assert.equal(create.status, 201);
    createdGoalId = create.body.goal._id;

    const complete1 = await request(app)
      .patch(`/api/planner/goals/${createdGoalId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ markComplete: true });
    assert.equal(complete1.status, 200);
    assert.equal(complete1.body.goal.status, 'completed');
    assert.equal(complete1.body.pointsResult.awarded, true);
    assert.equal(complete1.body.pointsResult.pointsAdded, 25);

    // Re-completing must NOT award duplicate points
    const complete2 = await request(app)
      .patch(`/api/planner/goals/${createdGoalId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ markComplete: true });
    assert.equal(complete2.status, 200);
    assert.equal(complete2.body.pointsResult, null);
  });

  it('Weekly challenges can be listed, joined, and completed once', async () => {
    const list = await request(app)
      .get('/api/planner/challenges')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(list.status, 200);
    assert.ok(list.body.challenges.length >= 3);
    challengeId = list.body.challenges[0]._id;

    const join = await request(app)
      .post(`/api/planner/challenges/${challengeId}/join`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(join.status, 200);
    assert.equal(join.body.joined, true);

    const complete = await request(app)
      .post(`/api/planner/challenges/${challengeId}/complete`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ note: 'Completed all 7 days!' });
    assert.equal(complete.status, 200);
    assert.equal(complete.body.pointsResult.awarded, true);

    const dupComplete = await request(app)
      .post(`/api/planner/challenges/${challengeId}/complete`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({});
    assert.equal(dupComplete.status, 409);
  });

  it('Map suggestion stays unverified until admin verifies it, and RBAC blocks non-admins', async () => {
    const suggest = await request(app)
      .post('/api/map/locations/suggest')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Stockholm Archipelago Recycling Point',
        category: 'recycling',
        country: 'Sweden',
        countryCode: 'SE',
        city: 'Stockholm',
        lat: 59.3293,
        lng: 18.0686,
        description: 'Public glass and metal sorting station.'
      });
    assert.equal(suggest.status, 201);
    assert.equal(suggest.body.location.verificationStatus, 'community_pending');
    suggestedLocationId = suggest.body.location._id;

    // Regular user denied admin route
    const forbidden = await request(app)
      .patch(`/api/admin/locations/${suggestedLocationId}/verify`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ verificationStatus: 'verified' });
    assert.equal(forbidden.status, 403);

    // Admin verifies location
    const verified = await request(app)
      .patch(`/api/admin/locations/${suggestedLocationId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ verificationStatus: 'verified' });
    assert.equal(verified.status, 200);
    assert.equal(verified.body.location.verificationStatus, 'verified');
  });

  it('Community pledges protect privacy, update leaderboards, and accept contact messages', async () => {
    const pledgeRes = await request(app)
      .post('/api/community/pledges')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        category: 'reduce_plastic',
        statement: 'I pledge to carry reusable bags everywhere in Stockholm.',
        country: 'Sweden',
        countryCode: 'SE',
        city: 'Stockholm'
      });
    assert.equal(pledgeRes.status, 201);
    assert.equal(pledgeRes.body.pledge.publicDisplayName, 'Sofia L.');
    assert.equal(pledgeRes.body.pledge.email, undefined);

    const lb = await request(app).get('/api/community/leaderboard?period=weekly');
    assert.equal(lb.status, 200);
    assert.ok(lb.body.entries.length >= 1);
    assert.equal(lb.body.entries[0].displayName, 'Sofia L.');

    const contact = await request(app).post('/api/community/contact').send({
      name: 'Carlos Mendez',
      email: 'carlos@example.mx',
      country: 'Mexico',
      subject: 'Community Partnership Inquiry',
      message: 'We would love to collaborate on tree planting drives in Guadalajara.'
    });
    assert.equal(contact.status, 201);

    const adminMsgs = await request(app)
      .get('/api/admin/messages')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminMsgs.status, 200);
    assert.equal(adminMsgs.body.messages.length, 1);
  });

  it('GET /api/stats/global returns honest counts and transparency notice', async () => {
    const stats = await request(app).get('/api/stats/global');
    assert.equal(stats.status, 200);
    assert.ok(stats.body.stats.communityPledges >= 1);
    assert.ok(stats.body.stats.greenLocations >= 1);
    assert.equal(stats.body.transparency.containsDemoSeedData, false);
  });

  it('Imperial carbon calculation, preferences, achievements, plantation drives, and moderation workflows work end-to-end', async () => {
    // Update user preferences (language & imperial units)
    const prefRes = await request(app)
      .patch('/api/auth/preferences')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        preferences: { language: 'bn', unitSystem: 'imperial', timezone: 'Europe/Stockholm' }
      });
    assert.equal(prefRes.status, 200);
    assert.equal(prefRes.body.user.preferences.language, 'bn');
    assert.equal(prefRes.body.user.preferences.unitSystem, 'imperial');

    // Imperial calculation + delete history
    const impCalc = await request(app)
      .post('/api/carbon/calculate')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        unitSystem: 'imperial',
        saveToHistory: true,
        location: { country: 'United States', countryCode: 'US', city: 'Seattle' },
        transport: { carDistancePerWeek: 50, carFuelType: 'petrol' },
        electricity: { monthlyKwh: 300 },
        lifestyle: { diet: 'pescatarian', consumptionHabit: 'average' },
        waste: { weeklyWaste: 10, managementMethod: 'mixed_recycling' }
      });
    assert.equal(impCalc.status, 201);
    assert.equal(impCalc.body.normalizedInputs.electricity.gridFactorKgPerKwh, 0.369);
    const delHist = await request(app)
      .delete(`/api/carbon/history/${impCalc.body.savedId}`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(delHist.status, 200);
    assert.equal(delHist.body.deleted, true);

    // Achievements & score history
    const achRes = await request(app)
      .get('/api/planner/achievements')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(achRes.status, 200);
    assert.ok(achRes.body.greenScore >= 75);
    assert.ok(achRes.body.achievements.some((a) => a.slug === 'first-goal' && a.unlocked));

    // Admin publishes plantation drive & user joins it once
    const driveRes = await request(app)
      .post('/api/admin/drives')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Nordic Coastal Pine Restoration',
        description: 'Planting native pines along coastal parks.',
        organizer: 'Nordic Green Volunteers',
        country: 'Sweden',
        city: 'Gothenburg',
        lat: 57.7089,
        lng: 11.9746,
        eventDate: new Date(Date.now() + 86400000).toISOString(),
        targetTrees: 300
      });
    assert.equal(driveRes.status, 201);

    const joinDrive = await request(app)
      .post(`/api/community/drives/${driveRes.body.drive._id}/join`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(joinDrive.status, 200);
    assert.equal(joinDrive.body.pointsResult.awarded, true);

    // Admin creates & deletes a verified location, and resolves a content report
    const adminLoc = await request(app)
      .post('/api/admin/locations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Oslo Solar District',
        category: 'renewable_energy',
        country: 'Norway',
        city: 'Oslo',
        lat: 59.9139,
        lng: 10.7522
      });
    assert.equal(adminLoc.status, 201);

    const reportRes = await request(app)
      .post('/api/community/reports')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        targetType: 'green_location',
        targetId: adminLoc.body.location._id,
        reason: 'Testing report moderation workflow'
      });
    assert.equal(reportRes.status, 201);

    const resolveRes = await request(app)
      .patch(`/api/admin/reports/${reportRes.body.report._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'resolved', hideTarget: true, moderatorNote: 'Reviewed' });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.report.status, 'resolved');

    const delLoc = await request(app)
      .delete(`/api/admin/locations/${adminLoc.body.location._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delLoc.status, 200);
  });
});
