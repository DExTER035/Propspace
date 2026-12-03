import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) {
    throw new Error('.env.local not found');
  }
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      env[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
    }
  }
  return env;
}

async function main() {
  const env = loadEnvLocal();
  const url = env.VITE_SUPABASE_URL;
  const anonKey = env.VITE_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.error('❌ Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local');
    process.exit(1);
  }

  console.log('=== 1. Auth Settings Check ===');
  const settingsRes = await fetch(`${url}/auth/v1/settings`, {
    headers: { apikey: anonKey },
  });
  const settings = await settingsRes.json();
  console.log(`   • Email enabled: ${Boolean(settings.external?.email)}`);
  console.log(`   • Google OAuth enabled: ${Boolean(settings.external?.google)}`);
  console.log(`   • Auto-confirm (mailer_autoconfirm): ${Boolean(settings.mailer_autoconfirm)}`);

  const clientA = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const clientB = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const anonClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const ts = Date.now();
  const rohanEmail = `rohan.test.${ts}@gmail.com`;
  const shivamEmail = `shivam.test.${ts}@gmail.com`;
  const password = 'PropSpaceUser123!';

  console.log('\n=== 2. Two-User Registration ===');
  const { data: regA, error: errA } = await clientA.auth.signUp({
    email: rohanEmail,
    password,
    options: { data: { full_name: 'Rohan Test' } },
  });
  if (errA || !regA.user) {
    console.error(`❌ Rohan registration failed: ${errA?.message}`);
    process.exit(1);
  }
  console.log(`   ✓ Rohan registered. UUID: ${regA.user.id} | Session immediate: ${Boolean(regA.session)}`);

  const { data: regB, error: errB } = await clientB.auth.signUp({
    email: shivamEmail,
    password,
    options: { data: { full_name: 'Shivam Test' } },
  });
  if (errB || !regB.user) {
    console.error(`❌ Shivam registration failed: ${errB?.message}`);
    process.exit(1);
  }
  console.log(`   ✓ Shivam registered. UUID: ${regB.user.id} | Session immediate: ${Boolean(regB.session)}`);
  assert.notStrictEqual(regA.user.id, regB.user.id, 'UUIDs must be distinct');
  console.log('   ✓ Verified distinct Supabase Auth UUIDs for both users.');

  if (!regA.session || !regB.session) {
    console.error('\n❌ Email confirmation is still enabled (no session returned on signUp).');
    console.error('   Please disable "Confirm email" under Authentication -> Providers -> Email and retry.');
    process.exit(1);
  }

  console.log('\n=== 3. Automatic Profile Creation & UUID Linking ===');
  const { data: profA, error: profErrA } = await clientA
    .from('profiles')
    .select('*')
    .eq('id', regA.user.id)
    .single();

  if (profErrA || !profA) {
    console.error(`❌ Rohan profile fetch failed: ${profErrA?.message} (code: ${profErrA?.code})`);
    process.exit(1);
  }
  assert.strictEqual(profA.id, regA.user.id);
  assert.strictEqual(profA.account_type, 'SEEKER');
  assert.strictEqual(profA.verification_status, 'UNVERIFIED');
  console.log(`   ✓ Rohan profile auto-created: id=${profA.id}, role=${profA.account_type}, status=${profA.verification_status}`);

  const { data: profB, error: profErrB } = await clientB
    .from('profiles')
    .select('*')
    .eq('id', regB.user.id)
    .single();

  if (profErrB || !profB) {
    console.error(`❌ Shivam profile fetch failed: ${profErrB?.message} (code: ${profErrB?.code})`);
    process.exit(1);
  }
  assert.strictEqual(profB.id, regB.user.id);
  assert.strictEqual(profB.account_type, 'SEEKER');
  console.log(`   ✓ Shivam profile auto-created: id=${profB.id}, role=${profB.account_type}, status=${profB.verification_status}`);

  console.log('\n=== 4. Login, Session Persistence & Logout ===');
  await clientA.auth.signOut();
  const { data: afterOutA } = await clientA.auth.getSession();
  assert.strictEqual(afterOutA.session, null, 'Session must be null after signOut');
  console.log('   ✓ Logout cleared session.');

  const { data: loginA, error: loginErrA } = await clientA.auth.signInWithPassword({
    email: rohanEmail,
    password,
  });
  if (loginErrA || !loginA.session) {
    console.error(`❌ Rohan login failed: ${loginErrA?.message}`);
    process.exit(1);
  }
  console.log('   ✓ Email/password login succeeded.');

  // Simulate session persistence in a fresh client
  const restoredA = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  await restoredA.auth.setSession({
    access_token: loginA.session.access_token,
    refresh_token: loginA.session.refresh_token,
  });
  const { data: restoredData } = await restoredA.auth.getSession();
  assert.strictEqual(restoredData.session?.user?.id, regA.user.id);
  console.log('   ✓ Session persistence verified on restored client.');

  console.log('\n=== 5. Cross-User Data Isolation & RLS Enforcement ===');
  const { data: anonRead, error: anonReadErr } = await anonClient.from('profiles').select('id');
  console.log(
    `   • Anonymous read result: ${anonReadErr ? `Blocked (${anonReadErr.code}: ${anonReadErr.message})` : `${anonRead.length} rows`}`
  );
  if (!anonReadErr && anonRead.length > 0) {
    console.error('❌ SECURITY FAILURE: Anonymous client read profile rows!');
    process.exit(1);
  }

  // Shivam tries to read Rohan's profile
  const { data: crossRead, error: crossReadErr } = await clientB
    .from('profiles')
    .select('*')
    .eq('id', regA.user.id);
  if (crossReadErr) {
    console.error(`❌ Cross-read query errored unexpectedly: ${crossReadErr.message}`);
    process.exit(1);
  }
  assert.strictEqual(crossRead.length, 0, 'Shivam must NOT be able to read Rohan profile');
  console.log('   ✓ Cross-user SELECT blocked by RLS (Shivam sees 0 rows for Rohan).');

  // Shivam tries to update Rohan's profile
  const { data: crossUpdate } = await clientB
    .from('profiles')
    .update({ full_name: 'Hacked Name' })
    .eq('id', regA.user.id)
    .select();
  assert.strictEqual(crossUpdate?.length ?? 0, 0, 'Shivam must NOT be able to update Rohan profile');
  console.log('   ✓ Cross-user UPDATE blocked by RLS (0 rows affected).');

  console.log('\n=== 6. Role & Verification-Status Escalation Rejection ===');
  const { error: roleErr1 } = await restoredA
    .from('profiles')
    .update({ account_type: 'ADMIN' })
    .eq('id', regA.user.id);
  if (!roleErr1) {
    console.error('❌ SECURITY FAILURE: User promoted themselves to ADMIN!');
    process.exit(1);
  }
  console.log(`   ✓ Self-promotion to ADMIN rejected: "${roleErr1.message}"`);

  const { error: roleErr2 } = await restoredA
    .from('profiles')
    .update({ account_type: 'OWNER' })
    .eq('id', regA.user.id);
  if (!roleErr2) {
    console.error('❌ SECURITY FAILURE: User promoted themselves to OWNER!');
    process.exit(1);
  }
  console.log(`   ✓ Self-promotion to OWNER rejected: "${roleErr2.message}"`);

  const { error: verifyErr } = await restoredA
    .from('profiles')
    .update({ verification_status: 'VERIFIED' })
    .eq('id', regA.user.id);
  if (!verifyErr) {
    console.error('❌ SECURITY FAILURE: User updated their own verification_status!');
    process.exit(1);
  }
  console.log(`   ✓ Self-verification rejected: "${verifyErr.message}"`);

  // Permitted update check
  const { data: safeUpdate, error: safeErr } = await restoredA
    .from('profiles')
    .update({ full_name: 'Rohan Verified Name', phone: '+91 9876500001' })
    .eq('id', regA.user.id)
    .select('full_name, phone')
    .single();
  if (safeErr) {
    console.error(`❌ Permitted profile update failed: ${safeErr.message}`);
    process.exit(1);
  }
  assert.strictEqual(safeUpdate.full_name, 'Rohan Verified Name');
  console.log(`   ✓ Permitted profile update succeeded: full_name="${safeUpdate.full_name}", phone="${safeUpdate.phone}"`);

  console.log('\n=== ALL TWO-USER AUTH & SECURITY CHECKS PASSED! ===');
}

main().catch((err) => {
  console.error('❌ Unexpected error:', err);
  process.exit(1);
});
