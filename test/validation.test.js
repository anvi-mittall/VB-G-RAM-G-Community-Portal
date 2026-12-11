import test from 'node:test';
import assert from 'node:assert/strict';
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value||''));
const validDays = value => Number.isInteger(Number(value)) && Number(value)>=1 && Number(value)<=100;
test('email validation accepts a normal email',()=>assert.equal(validEmail('student@example.com'),true));
test('email validation rejects malformed email',()=>assert.equal(validEmail('student@'),false));
test('requested days are limited to 1 through 100',()=>{assert.equal(validDays('1'),true);assert.equal(validDays('100'),true);assert.equal(validDays('101'),false);assert.equal(validDays('0'),false);});

const validCoordinates=(lat,lng)=>Number.isFinite(Number(lat))&&Number.isFinite(Number(lng))&&Math.abs(Number(lat))<=90&&Math.abs(Number(lng))<=180;
const validRating=value=>Number.isInteger(Number(value))&&Number(value)>=1&&Number(value)<=5;
test('map coordinates accept valid latitude and longitude',()=>assert.equal(validCoordinates('28.6','77.2'),true));
test('map coordinates reject out-of-range values',()=>{assert.equal(validCoordinates('91','77'),false);assert.equal(validCoordinates('28','181'),false);});
test('feedback rating must be between one and five',()=>{assert.equal(validRating('5'),true);assert.equal(validRating('1'),true);assert.equal(validRating('0'),false);assert.equal(validRating('6'),false);});
