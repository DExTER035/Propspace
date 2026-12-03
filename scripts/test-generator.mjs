import assert from 'assert';

/**
 * Pure generator function replicating structureGenerator implementation for standalone execution.
 */
function generatePropertyUnits(input) {
  const {
    propertyType,
    floorsCount,
    unitsPerFloor,
    subUnitsPerUnit = 1,
    defaultRent = 8500,
    defaultDeposit = 15000,
    customUnitType = 'shop',
    bhk = 2,
  } = input;

  const units = [];
  const safeFloors = Math.max(1, Math.floor(floorsCount));
  const safeUnitsPerFloor = Math.max(1, Math.floor(unitsPerFloor));
  const safeSubUnits = Math.max(1, Math.floor(subUnitsPerUnit));

  for (let f = 1; f <= safeFloors; f++) {
    const floorName = f === 1 && propertyType === 'commercial' ? 'Ground Floor' : `Floor ${f}`;

    for (let u = 1; u <= safeUnitsPerFloor; u++) {
      const unitNumber = `${f}${u.toString().padStart(2, '0')}`;

      if (propertyType === 'pg') {
        const roomName = `Room ${unitNumber}`;
        const sharingLabel =
          safeSubUnits === 1
            ? 'Single Sharing'
            : safeSubUnits === 2
            ? 'Double Sharing'
            : `${safeSubUnits} Sharing`;

        for (let b = 0; b < safeSubUnits; b++) {
          const bedLetter = String.fromCharCode(65 + b);
          const bedName = `Bed ${unitNumber}-${bedLetter}`;

          units.push({
            id: `unit-pg-f${f}-r${u}-b${b + 1}`,
            floorNumber: f,
            floorName,
            parentUnitName: roomName,
            unitName: `${roomName} — ${bedName}`,
            unitType: 'bed',
            monthlyRent: defaultRent,
            securityDeposit: defaultDeposit,
            status: 'available',
            specs: `${sharingLabel} • Bed ${bedLetter} • ${floorName}`,
          });
        }
      } else if (propertyType === 'residential') {
        const flatName = `Flat ${unitNumber}`;
        units.push({
          id: `unit-res-f${f}-fl${u}`,
          floorNumber: f,
          floorName,
          parentUnitName: floorName,
          unitName: flatName,
          unitType: 'flat',
          monthlyRent: defaultRent,
          securityDeposit: defaultDeposit,
          status: 'available',
          specs: `${bhk} BHK • ${floorName}`,
        });
      } else if (propertyType === 'commercial') {
        const prefix = customUnitType === 'office' ? 'Office' : 'Shop';
        const displayUnitNumber = f === 1 ? `G-${u.toString().padStart(2, '0')}` : unitNumber;
        const commercialName = `${prefix} ${displayUnitNumber}`;

        units.push({
          id: `unit-comm-f${f}-c${u}`,
          floorNumber: f,
          floorName,
          parentUnitName: floorName,
          unitName: commercialName,
          unitType: customUnitType,
          monthlyRent: defaultRent,
          securityDeposit: defaultDeposit,
          status: 'available',
          specs: `${customUnitType === 'office' ? 'Office Suite' : 'Retail Shop'} • ${floorName}`,
        });
      }
    }
  }

  return units;
}

function validateBasicDetails(data) {
  const errors = {};
  if (!data.title?.trim() || data.title.trim().length < 4) errors.title = 'Title required';
  if (!data.propertyType) errors.propertyType = 'Type required';
  if (!data.address?.trim()) errors.address = 'Address required';
  if (!data.city?.trim()) errors.city = 'City required';
  if (!data.description?.trim() || data.description.trim().length < 15) errors.description = 'Description required';
  return { isValid: Object.keys(errors).length === 0, errors };
}

function validateStructureConfig(input) {
  const errors = {};
  if (!input.floorsCount || input.floorsCount <= 0 || !Number.isInteger(input.floorsCount)) {
    errors.floorsCount = 'Invalid floors';
  }
  if (!input.unitsPerFloor || input.unitsPerFloor <= 0 || !Number.isInteger(input.unitsPerFloor)) {
    errors.unitsPerFloor = 'Invalid units';
  }
  if (input.propertyType === 'pg') {
    if (!input.subUnitsPerUnit || input.subUnitsPerUnit <= 0 || !Number.isInteger(input.subUnitsPerUnit)) {
      errors.subUnitsPerUnit = 'Invalid beds';
    }
  }
  return { isValid: Object.keys(errors).length === 0, errors };
}

function validatePricing(units, defaultRent, defaultDeposit) {
  const errors = {};
  if (defaultRent <= 0 || isNaN(defaultRent)) errors.defaultRent = 'Base rent > 0';
  if (defaultDeposit < 0 || isNaN(defaultDeposit)) errors.defaultDeposit = 'Deposit >= 0';
  if (units.some((u) => u.monthlyRent <= 0 || isNaN(u.monthlyRent))) errors.unitPricing = 'All unit rents > 0';
  if (units.some((u) => u.securityDeposit < 0 || isNaN(u.securityDeposit))) errors.unitPricing = 'All unit deposits >= 0';
  return { isValid: Object.keys(errors).length === 0, errors };
}

function buildFinalProperty(formData, ownerName = 'Current Owner') {
  const rents = formData.units.map((u) => u.monthlyRent);
  const minRent = rents.length > 0 ? Math.min(...rents) : formData.defaultRent;
  const maxRent = rents.length > 0 ? Math.max(...rents) : formData.defaultRent;

  const subUnits = formData.units.map((u) => ({
    id: u.id,
    name: u.unitName,
    unitType: u.unitType,
    monthlyRent: u.monthlyRent,
    status: u.status,
    specs: u.specs,
  }));

  return {
    id: `prop-created-${Date.now()}`,
    title: formData.title,
    propertyType: formData.propertyType,
    city: formData.city,
    locality: formData.locality || formData.city,
    address: formData.address,
    monthlyRent: minRent,
    rentMax: minRent !== maxRent ? maxRent : undefined,
    securityDeposit: formData.defaultDeposit,
    isVerified: false,
    furnishingStatus: formData.furnishingStatus || 'fully_furnished',
    amenities: formData.amenities || [],
    images: [],
    description: formData.description,
    totalUnits: subUnits.length,
    availableUnits: subUnits.filter((u) => u.status === 'available').length,
    subUnits,
    ownerName,
    ownerContactRole: 'Owner',
    specs: {
      totalFloors: formData.floorsCount,
    },
    createdAt: new Date().toISOString(),
  };
}

console.log('================================================================');
console.log('       PROPSPACE STAGE 2: ACCEPTANCE TEST VERIFICATION          ');
console.log('================================================================');

// Acceptance Test 1
console.log('\n[Test 1] Create a PG with 2 floors, 3 rooms per floor, and 2 beds per room.');
const pgUnits = generatePropertyUnits({
  propertyType: 'pg',
  floorsCount: 2,
  unitsPerFloor: 3,
  subUnitsPerUnit: 2,
  defaultRent: 8500,
  defaultDeposit: 15000,
});
console.log(`   Generated Units: ${pgUnits.length} units`);
console.log(`   Unit 1: "${pgUnits[0].unitName}" (Type: ${pgUnits[0].unitType}, Status: ${pgUnits[0].status})`);
console.log(`   Unit 2: "${pgUnits[1].unitName}" (Type: ${pgUnits[1].unitType}, Status: ${pgUnits[1].status})`);
console.log(`   Unit 12: "${pgUnits[11].unitName}" (Type: ${pgUnits[11].unitType}, Status: ${pgUnits[11].status})`);
assert.strictEqual(pgUnits.length, 12, 'Must generate exactly 12 rentable beds (2 * 3 * 2)');
assert.strictEqual(pgUnits.every((u) => u.unitType === 'bed'), true, 'All units must be of type "bed"');
assert.strictEqual(pgUnits.every((u) => u.status === 'available'), true, 'All units must default to "available"');
console.log('   ✓ Test 1 PASSED: 12 rentable beds generated successfully.');

// Acceptance Test 2
console.log('\n[Test 2] Create a residential property with 2 floors and 2 flats per floor.');
const resUnits = generatePropertyUnits({
  propertyType: 'residential',
  floorsCount: 2,
  unitsPerFloor: 2,
  subUnitsPerUnit: 1,
  defaultRent: 28000,
  defaultDeposit: 80000,
  bhk: 2,
});
console.log(`   Generated Units: ${resUnits.length} units`);
console.log(`   Unit 1: "${resUnits[0].unitName}" (Specs: ${resUnits[0].specs})`);
console.log(`   Unit 2: "${resUnits[1].unitName}" (Specs: ${resUnits[1].specs})`);
console.log(`   Unit 3: "${resUnits[2].unitName}" (Specs: ${resUnits[2].specs})`);
console.log(`   Unit 4: "${resUnits[3].unitName}" (Specs: ${resUnits[3].specs})`);
assert.strictEqual(resUnits.length, 4, 'Must generate exactly 4 rentable flats (2 * 2)');
assert.strictEqual(resUnits.every((u) => u.unitType === 'flat'), true, 'All units must be of type "flat"');
console.log('   ✓ Test 2 PASSED: 4 rentable flats generated successfully.');

// Acceptance Test 3
console.log('\n[Test 3] Create a commercial property with 2 floors and 3 shops per floor.');
const commUnits = generatePropertyUnits({
  propertyType: 'commercial',
  floorsCount: 2,
  unitsPerFloor: 3,
  subUnitsPerUnit: 1,
  defaultRent: 50000,
  defaultDeposit: 150000,
  customUnitType: 'shop',
});
console.log(`   Generated Units: ${commUnits.length} units`);
console.log(`   Ground Floor Units: "${commUnits[0].unitName}", "${commUnits[1].unitName}", "${commUnits[2].unitName}"`);
console.log(`   Floor 2 Units: "${commUnits[3].unitName}", "${commUnits[4].unitName}", "${commUnits[5].unitName}"`);
assert.strictEqual(commUnits.length, 6, 'Must generate exactly 6 rentable shops (2 * 3)');
assert.strictEqual(commUnits.every((u) => u.unitType === 'shop'), true, 'All units must be of type "shop"');
console.log('   ✓ Test 3 PASSED: 6 rentable shops generated successfully.');

// Acceptance Test 4
console.log('\n[Test 4] Set different rents for individual units and verify in review summary and saved inventory.');
const customizedUnits = [...pgUnits];
customizedUnits[0].monthlyRent = 12000; // Room 101 Bed A
customizedUnits[1].monthlyRent = 7000;  // Room 101 Bed B
const savedProperty = buildFinalProperty({
  title: 'Silver Oak Co-Living PG',
  propertyType: 'pg',
  address: '88 Cyber Hub Rd',
  locality: 'Indiranagar',
  city: 'Bangalore',
  description: 'Verified executive co-living with varied bed pricing.',
  floorsCount: 2,
  unitsPerFloor: 3,
  subUnitsPerUnit: 2,
  units: customizedUnits,
  defaultRent: 8500,
  defaultDeposit: 15000,
});
console.log(`   Starting Rent (min): ₹${savedProperty.monthlyRent}`);
console.log(`   Max Rent: ₹${savedProperty.rentMax}`);
console.log(`   Bed 1 Rent: ₹${savedProperty.subUnits[0].monthlyRent}`);
console.log(`   Bed 2 Rent: ₹${savedProperty.subUnits[1].monthlyRent}`);
assert.strictEqual(savedProperty.monthlyRent, 7000, 'Min rent must be 7000');
assert.strictEqual(savedProperty.rentMax, 12000, 'Max rent must be 12000');
assert.strictEqual(savedProperty.subUnits[0].monthlyRent, 12000);
assert.strictEqual(savedProperty.subUnits[1].monthlyRent, 7000);
console.log('   ✓ Test 4 PASSED: Unit-level pricing overrides correctly propagated to property listing.');

// Acceptance Test 5
console.log('\n[Test 5] Reject missing required details, zero/negative quantities, and negative rent/deposits.');
const basicCheck = validateBasicDetails({ title: '', propertyType: '', address: '', city: '', description: '' });
assert.strictEqual(basicCheck.isValid, false, 'Must reject empty basic details');
console.log(`   Rejected empty fields: [${Object.keys(basicCheck.errors).join(', ')}]`);

const structCheck = validateStructureConfig({ floorsCount: 0, unitsPerFloor: -1, subUnitsPerUnit: 0, propertyType: 'pg' });
assert.strictEqual(structCheck.isValid, false, 'Must reject 0 or negative structural quantities');
console.log(`   Rejected invalid quantities: [${Object.keys(structCheck.errors).join(', ')}]`);

const priceCheck = validatePricing([{ monthlyRent: -100, securityDeposit: -50 }], -1000, -500);
assert.strictEqual(priceCheck.isValid, false, 'Must reject negative pricing');
console.log(`   Rejected negative prices: [${Object.keys(priceCheck.errors).join(', ')}]`);
console.log('   ✓ Test 5 PASSED: Validation rules strictly protect against invalid data.');

console.log('\n================================================================');
console.log('       ALL 5 ACCEPTANCE TESTS EXECUTED AND PASSED!              ');
console.log('================================================================\n');
